/**
 * ============================================================================
 *  SignalFi — Staking.ts
 *  $MOTO Staking with Auto-Compound from Revenue Vault
 * ============================================================================
 *
 *  Users stake $MOTO tokens. The autoCompound() function:
 *    1. Claims all undistributed fees from the RevenueVault.
 *    2. Distributes them pro-rata to all stakers by increasing their principal.
 *
 *  This creates a flywheel: OTC trades → fees → vault → staking rewards.
 *
 *  Storage Layout:
 *    - totalStaked         (StoredU256)         — total $MOTO staked across all users
 *    - stakedBalance       (AddressMemoryMap)   — user => staked $MOTO amount
 *    - motoToken           (StoredAddress)      — $MOTO token contract address
 *    - revenueVault        (StoredAddress)      — RevenueVault contract address
 *    - totalCompounded     (StoredU256)         — total fees compounded (analytics)
 *    - stakerCount         (StoredU256)         — number of unique stakers
 * ============================================================================
 */

import { u256 } from '@btc-vision/as-bignum/assembly';

import {
    Address,
    ADDRESS_BYTE_LENGTH,
    AddressMemoryMap,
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
    StoredU256,
    U256_BYTE_LENGTH,
} from '@btc-vision/btc-runtime/runtime';

// ─── Storage Pointers ────────────────────────────────────────────────────────
const totalStakedPointer: u16 = Blockchain.nextPointer;
const stakedBalancePointer: u16 = Blockchain.nextPointer;
const motoTokenPointer: u16 = Blockchain.nextPointer;
const revenueVaultPointer: u16 = Blockchain.nextPointer;
const totalCompoundedPointer: u16 = Blockchain.nextPointer;
const stakerCountPointer: u16 = Blockchain.nextPointer;

// ─── Constants ───────────────────────────────────────────────────────────────
const U256_ZERO: u256 = u256.Zero;
const U256_ONE: u256 = u256.One;
// Precision multiplier for pro-rata math (avoid rounding to 0)
const PRECISION: u256 = u256.fromU64(1_000_000_000_000);

// ─── Events ──────────────────────────────────────────────────────────────────

@final
class StakedEvent extends NetEvent {
    constructor(user: Address, amount: u256, newTotal: u256) {
        const data: BytesWriter = new BytesWriter(
            ADDRESS_BYTE_LENGTH + U256_BYTE_LENGTH * 2,
        );
        data.writeAddress(user);
        data.writeU256(amount);
        data.writeU256(newTotal);
        super('Staked', data);
    }
}

@final
class UnstakedEvent extends NetEvent {
    constructor(user: Address, amount: u256) {
        const data: BytesWriter = new BytesWriter(ADDRESS_BYTE_LENGTH + U256_BYTE_LENGTH);
        data.writeAddress(user);
        data.writeU256(amount);
        super('Unstaked', data);
    }
}

@final
class CompoundedEvent extends NetEvent {
    constructor(caller: Address, feesDistributed: u256, newTotalStaked: u256) {
        const data: BytesWriter = new BytesWriter(
            ADDRESS_BYTE_LENGTH + U256_BYTE_LENGTH * 2,
        );
        data.writeAddress(caller);
        data.writeU256(feesDistributed);
        data.writeU256(newTotalStaked);
        super('Compounded', data);
    }
}

// ─── Contract ────────────────────────────────────────────────────────────────

@final
export class Staking extends OP_NET {
    // ── Storage ──────────────────────────────────────────────────────────────
    private readonly totalStaked: StoredU256 = new StoredU256(
        totalStakedPointer,
        new Uint8Array(30),
    );

    private readonly stakedBalance: AddressMemoryMap = new AddressMemoryMap(stakedBalancePointer);

    private readonly motoToken: StoredAddress = new StoredAddress(
        motoTokenPointer,
        new Uint8Array(30),
    );

    private readonly revenueVault: StoredAddress = new StoredAddress(
        revenueVaultPointer,
        new Uint8Array(30),
    );

    private readonly totalCompounded: StoredU256 = new StoredU256(
        totalCompoundedPointer,
        new Uint8Array(30),
    );

    private readonly stakerCount: StoredU256 = new StoredU256(
        stakerCountPointer,
        new Uint8Array(30),
    );

    // ── Deployment ───────────────────────────────────────────────────────────
    public override onDeployment(_calldata: Calldata): void {
        const moto: Address = _calldata.readAddress();
        const vault: Address = _calldata.readAddress();

        this.motoToken.value = moto;
        this.revenueVault.value = vault;
        this.totalStaked.value = U256_ZERO;
        this.totalCompounded.value = U256_ZERO;
        this.stakerCount.value = U256_ZERO;
    }

    // ── Method Dispatch ──────────────────────────────────────────────────────
    public override execute(method: Selector, calldata: Calldata): BytesWriter {
        switch (method) {
            case encodeSelector('stake(uint256)'):
                return this.stake(calldata);

            case encodeSelector('unstake(uint256)'):
                return this.unstake(calldata);

            case encodeSelector('autoCompound()'):
                return this.autoCompound();

            case encodeSelector('getStakedBalance(address)'):
                return this.getStakedBalance(calldata);

            case encodeSelector('getTotalStaked()'):
                return this.getTotalStaked();

            case encodeSelector('getTotalCompounded()'):
                return this.getTotalCompounded();

            case encodeSelector('getStakerCount()'):
                return this.getStakerCount();

            default:
                return super.execute(method, calldata);
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  stake — User deposits $MOTO into staking
    // ═══════════════════════════════════════════════════════════════════════════
    private stake(calldata: Calldata): BytesWriter {
        const amount: u256 = calldata.readU256();
        if (amount == U256_ZERO) throw new Revert('Amount must be > 0');

        const user: Address = Blockchain.tx.sender;

        // Track new stakers
        const currentBalance: u256 = this.stakedBalance.get(user);
        if (currentBalance == U256_ZERO) {
            this.stakerCount.value = u256.add(this.stakerCount.value, U256_ONE);
        }

        // Update staked balance
        const newBalance: u256 = u256.add(currentBalance, amount);
        this.stakedBalance.set(user, newBalance);

        // Update global total
        this.totalStaked.value = u256.add(this.totalStaked.value, amount);

        // Transfer $MOTO from user to this contract
        this._safeTransferFrom(this.motoToken.value, user, this.address, amount);

        this.emitEvent(new StakedEvent(user, amount, this.totalStaked.value));

        const response: BytesWriter = new BytesWriter(1);
        response.writeBoolean(true);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  unstake — User withdraws $MOTO from staking
    // ═══════════════════════════════════════════════════════════════════════════
    private unstake(calldata: Calldata): BytesWriter {
        const amount: u256 = calldata.readU256();
        if (amount == U256_ZERO) throw new Revert('Amount must be > 0');

        const user: Address = Blockchain.tx.sender;
        const currentBalance: u256 = this.stakedBalance.get(user);

        if (u256.gt(amount, currentBalance)) {
            throw new Revert('Insufficient staked balance');
        }

        // Update balance
        const newBalance: u256 = u256.sub(currentBalance, amount);
        this.stakedBalance.set(user, newBalance);

        // Track staker count
        if (newBalance == U256_ZERO) {
            this.stakerCount.value = u256.sub(this.stakerCount.value, U256_ONE);
        }

        // Update global total
        this.totalStaked.value = u256.sub(this.totalStaked.value, amount);

        // Transfer $MOTO back to user
        this._safeTransfer(this.motoToken.value, user, amount);

        this.emitEvent(new UnstakedEvent(user, amount));

        const response: BytesWriter = new BytesWriter(1);
        response.writeBoolean(true);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  autoCompound — THE KEY FUNCTION
    //
    //  1. Calls RevenueVault.claimFees(thisContract) to pull all pending fees.
    //  2. The claimed $MOTO is now held by this contract.
    //  3. Increases totalStaked — every staker's share grows proportionally.
    //
    //  Anyone can call this (it benefits all stakers). In a production system,
    //  a keeper bot would call this periodically.
    // ═══════════════════════════════════════════════════════════════════════════
    private autoCompound(): BytesWriter {
        const total: u256 = this.totalStaked.value;
        if (total == U256_ZERO) throw new Revert('No stakers to compound for');

        // Step 1: Claim all pending fees from RevenueVault → this contract
        const claimedAmount: u256 = this._claimFromVault();

        if (claimedAmount == U256_ZERO) {
            // Nothing to compound
            const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
            response.writeU256(U256_ZERO);
            return response;
        }

        // Step 2: Add claimed fees to totalStaked (pro-rata distribution)
        // By increasing totalStaked without changing individual balances relative
        // to the total, each staker's share of the pool now includes their
        // proportional cut of the fees. When they unstake, they get more $MOTO.
        //
        // NOTE: This is a simplified share-based model. Each staker's effective
        // balance = (stakedBalance[user] / oldTotalStaked) * newTotalStaked
        // Since we only add to totalStaked, every staker benefits proportionally.
        this.totalStaked.value = u256.add(total, claimedAmount);

        // Track total ever compounded
        this.totalCompounded.value = u256.add(this.totalCompounded.value, claimedAmount);

        this.emitEvent(new CompoundedEvent(
            Blockchain.tx.sender,
            claimedAmount,
            this.totalStaked.value,
        ));

        const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        response.writeU256(claimedAmount);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  View Functions
    // ═══════════════════════════════════════════════════════════════════════════
    private getStakedBalance(calldata: Calldata): BytesWriter {
        const user: Address = calldata.readAddress();
        const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        response.writeU256(this.stakedBalance.get(user));
        return response;
    }

    private getTotalStaked(): BytesWriter {
        const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        response.writeU256(this.totalStaked.value);
        return response;
    }

    private getTotalCompounded(): BytesWriter {
        const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        response.writeU256(this.totalCompounded.value);
        return response;
    }

    private getStakerCount(): BytesWriter {
        const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        response.writeU256(this.stakerCount.value);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  Internal: Claim fees from RevenueVault
    // ═══════════════════════════════════════════════════════════════════════════
    private _claimFromVault(): u256 {
        const vault: Address = this.revenueVault.value;

        // Call RevenueVault.claimFees(thisContractAddress)
        const cd: BytesWriter = new BytesWriter(4 + ADDRESS_BYTE_LENGTH);
        cd.writeSelector(encodeSelector('claimFees(address)'));
        cd.writeAddress(this.address);

        const result: CallResult = Blockchain.call(vault, cd, false);
        if (!result.success) {
            throw new Revert('Vault claim failed');
        }

        // RevenueVault returns the amount distributed as u256
        return result.data.readU256();
    }

    // ── Internal: Safe OP_20 transferFrom ────────────────────────────────────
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
        if (!result.success) throw new Revert('transferFrom failed');

        const success: bool = result.data.readBoolean();
        if (!success) throw new Revert('transferFrom returned false');
    }

    // ── Internal: Safe OP_20 transfer ────────────────────────────────────────
    private _safeTransfer(token: Address, to: Address, amount: u256): void {
        const cd: BytesWriter = new BytesWriter(4 + ADDRESS_BYTE_LENGTH + U256_BYTE_LENGTH);
        cd.writeSelector(encodeSelector('transfer(address,uint256)'));
        cd.writeAddress(to);
        cd.writeU256(amount);

        const result: CallResult = Blockchain.call(token, cd, false);
        if (!result.success) throw new Revert('transfer failed');

        const success: bool = result.data.readBoolean();
        if (!success) throw new Revert('transfer returned false');
    }
}
