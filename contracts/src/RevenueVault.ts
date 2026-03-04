/**
 * ============================================================================
 *  SignalFi — RevenueVault.ts
 *  Fee Collection Vault for the SignalFi Protocol
 * ============================================================================
 *
 *  This contract receives 1% protocol fees from OTCEscrow trades.
 *  The Staking contract is authorized to claim accumulated fees on behalf
 *  of stakers during autoCompound().
 *
 *  Storage Layout:
 *    - totalFees          (StoredU256)     — total fees ever received (for analytics)
 *    - feeToken           (StoredAddress)  — the OP_20 token used for fees ($MOTO)
 *    - stakingContract    (StoredAddress)  — authorized staking contract
 *    - claimedFees        (StoredU256)     — total fees already distributed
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
    StoredU256,
    U256_BYTE_LENGTH,
} from '@btc-vision/btc-runtime/runtime';

// ─── Storage Pointers ────────────────────────────────────────────────────────
const totalFeesPointer: u16 = Blockchain.nextPointer;
const feeTokenPointer: u16 = Blockchain.nextPointer;
const stakingContractPointer: u16 = Blockchain.nextPointer;
const claimedFeesPointer: u16 = Blockchain.nextPointer;

// ─── Constants ───────────────────────────────────────────────────────────────
const U256_ZERO: u256 = u256.Zero;

// ─── Events ──────────────────────────────────────────────────────────────────

@final
class FeesReceivedEvent extends NetEvent {
    constructor(amount: u256, newTotal: u256) {
        const data: BytesWriter = new BytesWriter(U256_BYTE_LENGTH * 2);
        data.writeU256(amount);
        data.writeU256(newTotal);
        super('FeesReceived', data);
    }
}

@final
class FeesDistributedEvent extends NetEvent {
    constructor(to: Address, amount: u256) {
        const data: BytesWriter = new BytesWriter(ADDRESS_BYTE_LENGTH + U256_BYTE_LENGTH);
        data.writeAddress(to);
        data.writeU256(amount);
        super('FeesDistributed', data);
    }
}

// ─── Contract ────────────────────────────────────────────────────────────────

@final
export class RevenueVault extends OP_NET {
    // ── Storage ──────────────────────────────────────────────────────────────
    private readonly totalFees: StoredU256 = new StoredU256(
        totalFeesPointer,
        new Uint8Array(30),
    );

    private readonly feeToken: StoredAddress = new StoredAddress(
        feeTokenPointer,
        new Uint8Array(30),
    );

    private readonly stakingContract: StoredAddress = new StoredAddress(
        stakingContractPointer,
        new Uint8Array(30),
    );

    private readonly claimedFees: StoredU256 = new StoredU256(
        claimedFeesPointer,
        new Uint8Array(30),
    );

    // ── Deployment ───────────────────────────────────────────────────────────
    public override onDeployment(_calldata: Calldata): void {
        // Read fee token address ($MOTO) and staking contract address
        const token: Address = _calldata.readAddress();
        this.feeToken.value = token;

        this.totalFees.value = U256_ZERO;
        this.claimedFees.value = U256_ZERO;
    }

    // ── Method Dispatch ──────────────────────────────────────────────────────
    public override execute(method: Selector, calldata: Calldata): BytesWriter {
        switch (method) {
            case encodeSelector('notifyFees(uint256)'):
                return this.notifyFees(calldata);

            case encodeSelector('claimFees(address)'):
                return this.claimFees(calldata);

            case encodeSelector('getDistributable()'):
                return this.getDistributable();

            case encodeSelector('getTotalFees()'):
                return this.getTotalFees();

            case encodeSelector('setStakingContract(address)'):
                return this.setStakingContract(calldata);

            default:
                return super.execute(method, calldata);
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  notifyFees — Called after fees are transferred to this vault.
    //  Updates the internal accounting of total fees received.
    // ═══════════════════════════════════════════════════════════════════════════
    private notifyFees(calldata: Calldata): BytesWriter {
        const amount: u256 = calldata.readU256();
        if (amount == U256_ZERO) throw new Revert('Amount must be > 0');

        const newTotal: u256 = u256.add(this.totalFees.value, amount);
        this.totalFees.value = newTotal;

        this.emitEvent(new FeesReceivedEvent(amount, newTotal));

        const response: BytesWriter = new BytesWriter(1);
        response.writeBoolean(true);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  claimFees — Only callable by the staking contract.
    //  Transfers all undistributed fees to the specified recipient.
    // ═══════════════════════════════════════════════════════════════════════════
    private claimFees(calldata: Calldata): BytesWriter {
        // Only the staking contract can claim
        const caller: Address = Blockchain.tx.sender;
        const authorized: Address = this.stakingContract.value;

        // Compare addresses
        let isAuthorized: bool = true;
        for (let i: i32 = 0; i < 32; i++) {
            if (caller[i] != authorized[i]) {
                isAuthorized = false;
                break;
            }
        }
        if (!isAuthorized) throw new Revert('Only staking contract can claim');

        const recipient: Address = calldata.readAddress();

        // Calculate distributable amount
        const distributable: u256 = u256.sub(this.totalFees.value, this.claimedFees.value);
        if (distributable == U256_ZERO) {
            // Nothing to distribute — return 0
            const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
            response.writeU256(U256_ZERO);
            return response;
        }

        // Update claimed before transfer (CEI)
        this.claimedFees.value = u256.add(this.claimedFees.value, distributable);

        // Transfer fee tokens to the recipient (staking contract)
        this._safeTransfer(this.feeToken.value, recipient, distributable);

        this.emitEvent(new FeesDistributedEvent(recipient, distributable));

        const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        response.writeU256(distributable);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  getDistributable — View: returns unclaimed fees
    // ═══════════════════════════════════════════════════════════════════════════
    private getDistributable(): BytesWriter {
        const distributable: u256 = u256.sub(this.totalFees.value, this.claimedFees.value);
        const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        response.writeU256(distributable);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  getTotalFees — View: returns total fees ever received
    // ═══════════════════════════════════════════════════════════════════════════
    private getTotalFees(): BytesWriter {
        const response: BytesWriter = new BytesWriter(U256_BYTE_LENGTH);
        response.writeU256(this.totalFees.value);
        return response;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  setStakingContract — Admin-only: set authorized staking contract
    // ═══════════════════════════════════════════════════════════════════════════
    private setStakingContract(calldata: Calldata): BytesWriter {
        this.onlyDeployer(Blockchain.tx.sender);
        const addr: Address = calldata.readAddress();
        this.stakingContract.value = addr;

        const response: BytesWriter = new BytesWriter(1);
        response.writeBoolean(true);
        return response;
    }

    // ── Internal: Safe OP_20 transfer ────────────────────────────────────────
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
