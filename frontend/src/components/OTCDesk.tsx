import { useState } from 'react'
import { ActivityFeed } from './ActivityFeed'
import { ProtocolStats } from './ProtocolStats'
import { MiniLineChart } from './MiniChart'

interface Order {
  id: number
  maker: string
  sellToken: string
  sellAmount: string
  buyToken: string
  buyAmount: string
  status: 'active' | 'filled' | 'cancelled'
  time: string
  rate: string
}

const MOCK_ORDERS: Order[] = [
  { id: 48, maker: 'bc1q...7f3a', sellToken: '$MOTO', sellAmount: '10,000', buyToken: '$WBTC', buyAmount: '0.150', status: 'active', time: '2m', rate: '66,667' },
  { id: 47, maker: 'bc1q...9d2e', sellToken: '$WBTC', sellAmount: '0.250', buyToken: '$MOTO', buyAmount: '18,500', status: 'active', time: '5m', rate: '74,000' },
  { id: 46, maker: 'bc1q...4k8m', sellToken: '$MOTO', sellAmount: '50,000', buyToken: '$WBTC', buyAmount: '0.720', status: 'active', time: '12m', rate: '69,444' },
  { id: 45, maker: 'bc1q...1p5n', sellToken: '$MOTO', sellAmount: '5,000', buyToken: '$OP20', buyAmount: '2,500', status: 'active', time: '18m', rate: '0.50' },
  { id: 44, maker: 'bc1q...8x2v', sellToken: '$WBTC', sellAmount: '0.100', buyToken: '$MOTO', buyAmount: '7,200', status: 'active', time: '24m', rate: '72,000' },
  { id: 43, maker: 'bc1q...3j7k', sellToken: '$MOTO', sellAmount: '25,000', buyToken: '$WBTC', buyAmount: '0.350', status: 'active', time: '31m', rate: '71,429' },
  { id: 42, maker: 'bc1q...6m1q', sellToken: '$MOTO', sellAmount: '100,000', buyToken: '$WBTC', buyAmount: '1.420', status: 'active', time: '38m', rate: '70,423' },
  { id: 41, maker: 'bc1q...0r4w', sellToken: '$WBTC', sellAmount: '0.500', buyToken: '$MOTO', buyAmount: '35,000', status: 'active', time: '45m', rate: '70,000' },
]

const RECENT_FILLS = [
  { id: 40, pair: 'MOTO/WBTC', amount: '15,000 $MOTO', price: '0.210 $WBTC', time: '1h ago', taker: 'bc1q...5t9y' },
  { id: 39, pair: 'WBTC/MOTO', amount: '0.180 $WBTC', price: '12,600 $MOTO', time: '2h ago', taker: 'bc1q...2a6s' },
  { id: 38, pair: 'MOTO/OP20', amount: '8,000 $MOTO', price: '4,000 $OP20', time: '3h ago', taker: 'bc1q...7u3p' },
  { id: 37, pair: 'MOTO/WBTC', amount: '32,000 $MOTO', price: '0.450 $WBTC', time: '4h ago', taker: 'bc1q...9k2m' },
  { id: 36, pair: 'WBTC/MOTO', amount: '0.300 $WBTC', price: '21,000 $MOTO', time: '5h ago', taker: 'bc1q...1x4v' },
]

const PRICE_DATA = [68, 70, 69, 72, 71, 73, 72, 74, 73, 75, 74, 76, 75, 74, 76, 78, 77, 79, 78, 80, 79, 81, 80, 82]

interface Props {
  wallet: string | null
}

export function OTCDesk({ wallet }: Props) {
  const [sellToken, setSellToken] = useState('$MOTO')
  const [sellAmount, setSellAmount] = useState('')
  const [buyToken, setBuyToken] = useState('$WBTC')
  const [buyAmount, setBuyAmount] = useState('')
  const [hoveredRow, setHoveredRow] = useState<number | null>(null)
  const [showFilled, setShowFilled] = useState(false)

  return (
    <div className="space-y-4">
      {/* ── Top Stats Row ──────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 stagger">
        {[
          { label: 'OPEN ORDERS', value: '8', sub: 'across 3 pairs', color: 'var(--accent)' },
          { label: '24H VOLUME', value: '$452.1K', sub: '+8.7% vs yesterday', color: 'var(--text-primary)' },
          { label: '24H FILLS', value: '47', sub: '94.2% fill rate', color: 'var(--gain)' },
          { label: 'AVG ORDER SIZE', value: '$12.4K', sub: '~0.175 $WBTC', color: 'var(--cyan)' },
        ].map(s => (
          <div key={s.label} className="glow-card p-3 animate-slide-up">
            <div className="text-[8px] uppercase tracking-widest mb-1" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
            <div className="font-mono text-lg font-bold tabular-nums" style={{ color: s.color }}>{s.value}</div>
            <div className="font-mono text-[8px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Main Grid: Order Book + Create + Sidebar ────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* ── Order Book (7 cols) ───────────────────────────── */}
        <div className="lg:col-span-7 glow-card animate-slide-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
          {/* Header with tabs */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: 'var(--accent)' }} />
              <span className="font-display text-[11px] font-bold uppercase tracking-widest">Order Book</span>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => setShowFilled(false)}
                className="text-[8px] font-bold uppercase tracking-widest px-2.5 py-1 transition-all"
                style={{
                  background: !showFilled ? 'var(--accent-dim)' : 'transparent',
                  color: !showFilled ? 'var(--accent)' : 'var(--text-secondary)',
                  border: !showFilled ? '1px solid var(--accent-border)' : '1px solid transparent',
                }}
              >
                Open ({MOCK_ORDERS.length})
              </button>
              <button
                onClick={() => setShowFilled(true)}
                className="text-[8px] font-bold uppercase tracking-widest px-2.5 py-1 transition-all"
                style={{
                  background: showFilled ? 'var(--accent-dim)' : 'transparent',
                  color: showFilled ? 'var(--accent)' : 'var(--text-secondary)',
                  border: showFilled ? '1px solid var(--accent-border)' : '1px solid transparent',
                }}
              >
                Recent Fills ({RECENT_FILLS.length})
              </button>
            </div>
          </div>

          {!showFilled ? (
            <>
              {/* Column Headers */}
              <div
                className="grid grid-cols-7 gap-1 px-4 py-2 text-[8px] uppercase tracking-widest border-b"
                style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)', background: 'rgba(0,0,0,0.3)' }}
              >
                <span>Order</span>
                <span>Maker</span>
                <span>Selling</span>
                <span>Qty</span>
                <span>Asking</span>
                <span>Rate</span>
                <span className="text-right">Action</span>
              </div>

              {/* Order Rows */}
              {MOCK_ORDERS.map((order, i) => (
                <div
                  key={order.id}
                  onMouseEnter={() => setHoveredRow(order.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                  className="grid grid-cols-7 gap-1 px-4 py-2.5 border-b transition-all duration-200 animate-slide-up"
                  style={{
                    borderColor: 'var(--border)',
                    background: hoveredRow === order.id ? 'rgba(249,115,22,0.04)' : 'transparent',
                    animationDelay: `${i * 50}ms`,
                    animationFillMode: 'both',
                  }}
                >
                  <span className="font-mono text-[11px] font-bold" style={{ color: 'var(--accent)' }}>
                    #{order.id.toString().padStart(3, '0')}
                  </span>
                  <span className="font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {order.maker}
                  </span>
                  <span className="text-[11px] font-semibold flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full" style={{ background: order.sellToken === '$MOTO' ? 'var(--accent)' : 'var(--cyan)' }} />
                    {order.sellToken}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums">{order.sellAmount}</span>
                  <span className="text-[11px]">
                    <span className="font-mono tabular-nums">{order.buyAmount}</span>
                    <span style={{ color: 'var(--text-secondary)' }}> {order.buyToken}</span>
                  </span>
                  <span className="font-mono text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {order.rate}
                  </span>
                  <div className="flex justify-end">
                    <button
                      disabled={!wallet}
                      className="btn-press text-[8px] font-bold uppercase tracking-widest px-2.5 py-1 transition-all disabled:opacity-20 group relative overflow-hidden"
                      style={{
                        background: wallet ? 'var(--accent)' : 'var(--bg-elevated)',
                        color: wallet ? '#000' : 'var(--text-secondary)',
                      }}
                    >
                      Fill
                    </button>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <>
              {/* Recent Fills Header */}
              <div
                className="grid grid-cols-5 gap-2 px-4 py-2 text-[8px] uppercase tracking-widest border-b"
                style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)', background: 'rgba(0,0,0,0.3)' }}
              >
                <span>Order</span>
                <span>Pair</span>
                <span>Amount</span>
                <span>Taker</span>
                <span className="text-right">Time</span>
              </div>

              {RECENT_FILLS.map((fill, i) => (
                <div
                  key={fill.id}
                  className="grid grid-cols-5 gap-2 px-4 py-2.5 border-b animate-slide-up"
                  style={{
                    borderColor: 'var(--border)',
                    animationDelay: `${i * 50}ms`,
                    animationFillMode: 'both',
                  }}
                >
                  <span className="font-mono text-[11px]" style={{ color: 'var(--gain)' }}>
                    #{fill.id.toString().padStart(3, '0')} ✓
                  </span>
                  <span className="font-mono text-[11px] font-bold">{fill.pair}</span>
                  <span className="font-mono text-[11px] tabular-nums">{fill.amount}</span>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--text-secondary)' }}>{fill.taker}</span>
                  <span className="font-mono text-[10px] text-right" style={{ color: 'var(--text-secondary)' }}>{fill.time}</span>
                </div>
              ))}
            </>
          )}

          {/* Bottom bar */}
          <div className="px-4 py-2 flex items-center justify-between" style={{ background: 'rgba(0,0,0,0.2)' }}>
            <span className="font-mono text-[8px]" style={{ color: 'var(--text-secondary)' }}>
              {'>'} SECURED BY OP_NET ATOMIC ESCROW
            </span>
            <span className="font-mono text-[8px]" style={{ color: 'var(--accent)', opacity: 0.4 }}>
              ████████░░
            </span>
          </div>
        </div>

        {/* ── Create Order Form (5 cols) ────────────────────── */}
        <div className="lg:col-span-5 space-y-4">
          {/* Create Order */}
          <div className="glow-card-accent animate-slide-right" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
            <div className="px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between">
                <span className="font-display text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
                  Create Trade
                </span>
                <span className="font-mono text-[7px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>P2P ESCROW</span>
              </div>
            </div>

            <div className="px-4 py-4 space-y-4">
              {/* Step 01 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-retro text-[6px] px-1.5 py-0.5" style={{ background: 'var(--accent)', color: '#000' }}>01</span>
                  <span className="text-[9px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-secondary)' }}>You Sell</span>
                </div>
                <div className="flex gap-2">
                  <select
                    value={sellToken}
                    onChange={e => setSellToken(e.target.value)}
                    aria-label="Token to sell"
                    className="font-mono text-xs px-3 py-2 border w-24 appearance-none cursor-pointer"
                    style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-bright)', color: 'var(--text-primary)' }}
                  >
                    <option>$MOTO</option>
                    <option>$WBTC</option>
                    <option>$OP20</option>
                  </select>
                  <input
                    type="text"
                    placeholder="0.00"
                    value={sellAmount}
                    onChange={e => setSellAmount(e.target.value)}
                    aria-label="Amount to sell"
                    className="font-mono text-sm px-3 py-2 border w-full outline-none transition-all focus:border-orange-500/40"
                    style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-bright)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              {/* Arrow */}
              <div className="flex items-center justify-center gap-3">
                <div className="flex-1 h-px" style={{ background: 'var(--border-bright)' }} />
                <div className="w-7 h-7 flex items-center justify-center border rotate-45" style={{ borderColor: 'var(--accent-border)', background: 'var(--bg-elevated)' }}>
                  <span className="-rotate-45 text-xs" style={{ color: 'var(--accent)' }}>&#8595;</span>
                </div>
                <div className="flex-1 h-px" style={{ background: 'var(--border-bright)' }} />
              </div>

              {/* Step 02 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-retro text-[6px] px-1.5 py-0.5" style={{ background: 'var(--accent)', color: '#000' }}>02</span>
                  <span className="text-[9px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-secondary)' }}>You Receive</span>
                </div>
                <div className="flex gap-2">
                  <select
                    value={buyToken}
                    onChange={e => setBuyToken(e.target.value)}
                    aria-label="Token to receive"
                    className="font-mono text-xs px-3 py-2 border w-24 appearance-none cursor-pointer"
                    style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-bright)', color: 'var(--text-primary)' }}
                  >
                    <option>$WBTC</option>
                    <option>$MOTO</option>
                    <option>$OP20</option>
                  </select>
                  <input
                    type="text"
                    placeholder="0.00"
                    value={buyAmount}
                    onChange={e => setBuyAmount(e.target.value)}
                    aria-label="Amount to receive"
                    className="font-mono text-sm px-3 py-2 border w-full outline-none transition-all focus:border-orange-500/40"
                    style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-bright)', color: 'var(--text-primary)' }}
                  />
                </div>
              </div>

              {/* Fee info */}
              <div className="p-2.5 space-y-1.5" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)' }}>
                {[
                  { l: 'Protocol Fee', v: '1.00%', c: 'var(--accent)' },
                  { l: 'Destination', v: 'Revenue Vault', c: 'var(--cyan)' },
                  { l: 'Settlement', v: 'Atomic', c: 'var(--gain)' },
                ].map(r => (
                  <div key={r.l} className="flex items-center justify-between">
                    <span className="text-[8px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>{r.l}</span>
                    <span className="font-mono text-[10px] font-bold" style={{ color: r.c }}>{r.v}</span>
                  </div>
                ))}
              </div>

              {/* Step 03 */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-retro text-[6px] px-1.5 py-0.5" style={{ background: 'var(--accent)', color: '#000' }}>03</span>
                  <span className="text-[9px] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-secondary)' }}>Execute</span>
                </div>
                <button
                  disabled={!wallet || !sellAmount || !buyAmount}
                  aria-label="Create OTC order"
                  className="btn-press w-full py-3 text-[9px] font-bold uppercase tracking-widest transition-all disabled:opacity-20 relative overflow-hidden group"
                  style={{ background: wallet ? 'var(--accent)' : 'var(--bg-elevated)', color: wallet ? '#000' : 'var(--text-secondary)' }}
                >
                  <span className="relative z-10">{wallet ? '>> CREATE OTC ORDER <<' : 'CONNECT WALLET FIRST'}</span>
                  {wallet && <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'var(--accent-bright)' }} />}
                </button>
              </div>
            </div>
          </div>

          {/* Price Chart */}
          <div className="glow-card p-4 animate-slide-right" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>$MOTO / $WBTC Rate</span>
              <span className="font-mono text-xs font-bold" style={{ color: 'var(--gain)' }}>70,423 ▲</span>
            </div>
            <MiniLineChart data={PRICE_DATA} color="var(--gain)" height={50} />
          </div>
        </div>
      </div>

      {/* ── Bottom Row: Activity Feed + Protocol Stats ──────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 animate-slide-up" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
          <ActivityFeed filter={['trade', 'order']} maxItems={6} title="Trade Activity" />
        </div>
        <div className="lg:col-span-4 animate-slide-right" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
          <ProtocolStats />
        </div>
      </div>
    </div>
  )
}
