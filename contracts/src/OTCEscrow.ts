/**
 * ============================================================================
 *  SignalFi — OTCEscrow.ts
 *  Trustless P2P OTC Trading for OP_20 Tokens on Bitcoin L1
 * ============================================================================
 *
 *  Flow:
 *    1. Maker calls createOrder() — deposits sellToken into escrow.
 *    2. Taker calls fillOrder()   — sends buyToken, receives sellToken.
 *    3. 1% protocol fee is deducted from the taker's payment and routed
 *       to the RevenueVault contract.
 *    4. Maker can cancelOrder() to reclaim unfilled tokens.
 *
 *  Storage Layout:
 *    - orderCount        (StoredU256)          — global order ID counter
 *    - orderSellToken    (StoredMapU256)       — orderId => sellToken address (as u256)
 *    - orderBuyToken     (StoredMapU256)       — orderId => buyToken address (as u256)
 *    - orderSellAmount   (StoredMapU256)       — orderId => sell amount
 *    - orderBuyAmount    (StoredMapU256)       — orderId => buy amount (price)
 *    - orderMaker        (StoredMapU256)       — orderId => maker address (as u256)
 *    - orderActive       (StoredMapU256)       — orderId => 1 (active) or 0 (inactive)
 *    - revenueVault      (StoredAddress)       — address of the RevenueVault
 * ============================================================================
 */

import { u256 } from '@btc-vision/as-bignum/assembly';

import {
    Address,
    ADDRESS_BYTE_LENGTH,
    Blockchain,
    BytesWriter,
    Calldata,
    CallResult,
    encodeSelector,
    NetEvent,
    OP_NET,
    Revert,
    Selector,
    StoredAddress,
    StoredMapU256,
    StoredU256,
    U256_BYTE_LENGTH,
} from '@btc-vision/btc-runtime/runtime';

// ─── Storage Pointer Allocation (module scope — deterministic) ───────────────
const orderCountPointer: u16 = Blockchain.nextPointer;
const orderSellTokenPointer: u16 = Blockchain.nextPointer;
const orderBuyTokenPointer: u16 = Blockchain.nextPointer;
const orderSellAmountPointer: u16 = Blockchain.nextPointer;
const orderBuyAmountPointer: u16 = Blockchain.nextPointer;
const orderMakerPointer: u16 = Blockchain.nextPointer;
const orderActivePointer: u16 = Blockchain.nextPointer;
const revenueVaultPointer: u16 = Blockchain.nextPointer;

// ─── Constants ───────────────────────────────────────────────────────────────
const FEE_BASIS_POINTS: u256 = u256.fromU64(100);  // 1% = 100 basis points
const BASIS_POINTS_DENOMINATOR: u256 = u256.fromU64(10000);
const U256_ONE: u256 = u256.One;
const U256_ZERO: u256 = u256.Zero;

// ─── Events ──────────────────────────────────────────────────────────────────

@final
class OrderCreatedEvent extends NetEvent {
    constructor(orderId: u256, maker: Address, sellToken: Address, buyToken: Address) {
        const data: BytesWriter = new BytesWriter(
            U256_BYTE_LENGTH + ADDRESS_BYTE_LENGTH * 3,
        );
        data.writeU256(orderId);
        data.writeAddress(maker);
        data.writeAddress(sellToken);
        data.writeAddress(buyToken);
        super('OrderCreated', data);
    }
}

@final
class OrderFilledEvent extends NetEvent {
    constructor(orderId: u256, taker: Address, feeAmount: u256) {
        const data: BytesWriter = new BytesWriter(
            U256_BYTE_LENGTH * 2 + ADDRESS_BYTE_LENGTH,
        );
        data.writeU256(orderId);
        data.writeAddress(taker);
        data.writeU256(feeAmount);
        super('OrderFilled', data);
    }
}

@final
class OrderCancelledEvent extends NetEvent {
    constructor(orderId: u256) {
        const data: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        data.writeU256(orderId);
        super('OrderCancelled', data);
    }
}

// ─── Helper: Convert Address (Uint8Array) to u256 for map storage ────────────
function addressToU256(addr: Address): u256 {
    // Address is 32 bytes, same as u256 — direct reinterpret
    const bytes = new Uint8Array(32);
    for (let i: i32 = 0; i < 32; i++) {
        bytes[i] = addr[i];
    }
    return u256.fromBytesBE(bytes);
}

function u256ToAddress(val: u256): Address {
    const bytes = val.toBytesBE();
    const addr = new Uint8Array(32);
    for (let i: i32 = 0; i < 32; i++) {
        addr[i] = bytes[i];
    }
    return addr;
}

// ─── Contract ────────────────────────────────────────────────────────────────

@final
export class OTCEscrow extends OP_NET {
    // ── Storage ──────────────────────────────────────────────────────────────
    private readonly orderCount: StoredU256 = new StoredU256(
        orderCountPointer,
        new Uint8Array(30),
    );

    private readonly orderSellToken: StoredMapU256 = new StoredMapU256(orderSellTokenPointer);
    private readonly orderBuyToken: StoredMapU256 = new StoredMapU256(orderBuyTokenPointer);
    private readonly orderSellAmount: StoredMapU256 = new StoredMapU256(orderSellAmountPointer);
    private readonly orderBuyAmount: StoredMapU256 = new StoredMapU256(orderBuyAmountPointer);
    private readonly orderMaker: StoredMapU256 = new StoredMapU256(orderMakerPointer);
    private readonly orderActive: StoredMapU256 = new StoredMapU256(orderActivePointer);

    private readonly revenueVault: StoredAddress = new StoredAddress(
        revenueVaultPointer,
        new Uint8Array(30),
    );

    // ── Deployment ───────────────────────────────────────────────────────────
    public override onDeployment(_calldata: Calldata): void {
        // Read the RevenueVault address from deployment calldata
        const vaultAddr: Address = _calldata.readAddress();
        this.revenueVault.value = vaultAddr;

        // Initialize order counter to 0
        this.orderCount.value = U256_ZERO;
    }

    // ── Method Dispatch ──────────────────────────────────────────────────────
    public override execute(method: Selector, calldata: Calldata): BytesWriter {
        switch (method) {
            case encodeSelector('createOrder(address,address,uint256,uint256)'):
                return this.createOrder(calldata);

            case encodeSelector('fillOrder(uint256)'):
                return this.fillOrder(calldata);

            case encodeSelector('cancelOrder(uint256)'):
                return this.cancelOrder(calldata);

            case encodeSelector('getOrder(uint256)'):
                return this.getOrder(calldata);

            case encodeSelector('getOrderCount()'):
                return this.getOrderCount();

            case encodeSelector('setRevenueVault(address)'):
                return this.setRevenueVault(calldata);

            default:
                return super.execute(method, calldata);
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  createOrder — Maker deposits sellToken into escrow
    // ═══════════════════════════════════════════════════════════════════════════
    private createOrder(calldata: Calldata): BytesWriter {
        const sellToken: Address = calldata.readAddress();
        const buyToken: Address = calldata.readAddress();
        const sellAmount: u256 = calldata.readU256();
        const buyAmount: u256 = calldata.readU256();

        // Validate inputs
        if (sellAmount == U256_ZERO) throw new Revert('Sell amount must be > 0');
        if (buyAmount == U256_ZERO) throw new Revert('Buy amount must be > 0');

        const maker: Address = Blockchain.tx.sender;

        // Increment order ID
        const orderId: u256 = this.orderCount.value;
        this.orderCount.value = u256.add(orderId, U256_ONE);

        // Store order data
        this.orderSellToken.set(orderId, addressToU256(sellToken));
        this.orderBuyToken.set(orderId, addressToU256(buyToken));
        this.orderSellAmount.set(orderId, sellAmount);
        this.orderBuyAmount.set(orderId, buyAmount);
        this.orderMaker.set(orderId, addressToU256(maker));
        this.orderActive.set(orderId, U256_ONE);

        // Transfer sellToken from maker to this contract (escrow)
        this._safeTransferFrom(sellToken, maker, this.address, sellAmount);

        // Emit event
        this.emitEvent(new OrderCreatedEvent(orderId, maker, sellToken, buyToken));

        // Return the new order ID
        const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        response.writeU256(orderId);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  fillOrder — Taker sends buyToken, receives sellToken. 1% fee to vault.
    // ═══════════════════════════════════════════════════════════════════════════
    private fillOrder(calldata: Calldata): BytesWriter {
        const orderId: u256 = calldata.readU256();

        // Validate order is active
        const active: u256 = this.orderActive.get(orderId);
        if (active != U256_ONE) throw new Revert('Order is not active');

        const taker: Address = Blockchain.tx.sender;
        const maker: Address = u256ToAddress(this.orderMaker.get(orderId));
        const sellToken: Address = u256ToAddress(this.orderSellToken.get(orderId));
        const buyToken: Address = u256ToAddress(this.orderBuyToken.get(orderId));
        const sellAmount: u256 = this.orderSellAmount.get(orderId);
        const buyAmount: u256 = this.orderBuyAmount.get(orderId);

        // Mark order as inactive (checks-effects-interactions)
        this.orderActive.set(orderId, U256_ZERO);

        // Calculate 1% protocol fee from the taker's payment
        const feeAmount: u256 = u256.div(u256.mul(buyAmount, FEE_BASIS_POINTS), BASIS_POINTS_DENOMINATOR);
        const makerReceives: u256 = u256.sub(buyAmount, feeAmount);

        // ── Interactions ─────────────────────────────────────────────────────

        // 1. Taker sends buyToken to maker (minus fee)
        this._safeTransferFrom(buyToken, taker, maker, makerReceives);

        // 2. Taker sends fee portion to RevenueVault
        if (feeAmount > U256_ZERO) {
            this._safeTransferFrom(buyToken, taker, this.revenueVault.value, feeAmount);
        }

        // 3. Escrow sends sellToken to taker
        this._safeTransfer(sellToken, taker, sellAmount);

        // Emit event
        this.emitEvent(new OrderFilledEvent(orderId, taker, feeAmount));

        const response: BytesWriter = new BytesWriter(1);
        response.writeBoolean(true);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  cancelOrder — Maker reclaims escrowed sellToken
    // ═══════════════════════════════════════════════════════════════════════════
    private cancelOrder(calldata: Calldata): BytesWriter {
        const orderId: u256 = calldata.readU256();

        // Validate
        const active: u256 = this.orderActive.get(orderId);
        if (active != U256_ONE) throw new Revert('Order is not active');

        const maker: Address = u256ToAddress(this.orderMaker.get(orderId));
        if (maker != Blockchain.tx.sender) throw new Revert('Only maker can cancel');

        const sellToken: Address = u256ToAddress(this.orderSellToken.get(orderId));
        const sellAmount: u256 = this.orderSellAmount.get(orderId);

        // Mark inactive first (CEI)
        this.orderActive.set(orderId, U256_ZERO);

        // Return escrowed tokens to maker
        this._safeTransfer(sellToken, maker, sellAmount);

        this.emitEvent(new OrderCancelledEvent(orderId));

        const response: BytesWriter = new BytesWriter(1);
        response.writeBoolean(true);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  getOrder — View function to read order details
    // ═══════════════════════════════════════════════════════════════════════════
    private getOrder(calldata: Calldata): BytesWriter {
        const orderId: u256 = calldata.readU256();

        const response: BytesWriter = new BytesWriter(
            ADDRESS_BYTE_LENGTH * 3 + U256_BYTE_LENGTH * 2 + 1,
        );
        response.writeAddress(u256ToAddress(this.orderMaker.get(orderId)));
        response.writeAddress(u256ToAddress(this.orderSellToken.get(orderId)));
        response.writeAddress(u256ToAddress(this.orderBuyToken.get(orderId)));
        response.writeU256(this.orderSellAmount.get(orderId));
        response.writeU256(this.orderBuyAmount.get(orderId));
        response.writeBoolean(this.orderActive.get(orderId) == U256_ONE);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  getOrderCount — Returns total number of orders ever created
    // ═══════════════════════════════════════════════════════════════════════════
    private getOrderCount(): BytesWriter {
        const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        response.writeU256(this.orderCount.value);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  setRevenueVault — Admin-only: update vault address
    // ═══════════════════════════════════════════════════════════════════════════
    private setRevenueVault(calldata: Calldata): BytesWriter {
        this.onlyDeployer(Blockchain.tx.sender);
        const newVault: Address = calldata.readAddress();
        this.revenueVault.value = newVault;

        const response: BytesWriter = new BytesWriter(1);
        response.writeBoolean(true);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  Internal: Safe OP_20 transferFrom via cross-contract call
    // ═══════════════════════════════════════════════════════════════════════════
    private _safeTransferFrom(
        token: Address,
        from: Address,
        to: Address,
        amount: u256,
    ): void {
        const cd: BytesWriter = new BytesWriter(4 + ADDRESS_BYTE_LENGTH * 2 + U256_BYTE_LENGTH);
        cd.writeSelector(encodeSelector('transferFrom(address,address,uint256)'));
        cd.writeAddress(from);
        cd.writeAddress(to);
        cd.writeU256(amount);

        const result: CallResult = Blockchain.call(token, cd, false);
        if (!result.success) {
            throw new Revert('transferFrom failed');
        }

        // Verify the token returned true
        const success: bool = result.data.readBoolean();
        if (!success) {
            throw new Revert('transferFrom returned false');
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  Internal: Safe OP_20 transfer (from this contract)
    // ═══════════════════════════════════════════════════════════════════════════
    private _safeTransfer(token: Address, to: Address, amount: u256): void {
        const cd: BytesWriter = new BytesWriter(4 + ADDRESS_BYTE_LENGTH + U256_BYTE_LENGTH);
        cd.writeSelector(encodeSelector('transfer(address,uint256)'));
        cd.writeAddress(to);
        cd.writeU256(amount);

        const result: CallResult = Blockchain.call(token, cd, false);
        if (!result.success) {
            throw new Revert('transfer failed');
        }

        const success: bool = result.data.readBoolean();
        if (!success) {
            throw new Revert('transfer returned false');
        }
    }
}
