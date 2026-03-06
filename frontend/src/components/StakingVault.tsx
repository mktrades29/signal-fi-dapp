import { useState, useEffect } from 'react'
import { ActivityFeed } from './ActivityFeed'
import { MiniLineChart, MiniBarChart } from './MiniChart'

interface Props {
  wallet: string | null
}

function AnimValue({ value, prefix = '', suffix = '' }: { value: string; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState('0')
  useEffect(() => {
    const target = parseFloat(value.replace(/,/g, ''))
    const duration = 1200
    const start = Date.now()
    const tick = () => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = target * eased
      setDisplay(target >= 100 ? Math.round(current).toLocaleString() : current.toFixed(2))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [value])
  return <>{prefix}{display}{suffix}</>
}

const APY_HISTORY = [8.2, 9.1, 10.5, 11.2, 10.8, 12.1, 13.0, 12.5, 13.8, 14.2, 13.9, 14.5, 14.2]
const TVL_HISTORY = [450, 520, 610, 680, 750, 820, 890, 960, 1020, 1100, 1150, 1200, 1248]
const COMPOUND_HISTORY = [120, 180, 250, 310, 280, 350, 420, 380, 450, 520, 490, 560, 610, 580, 650, 720]

const LEADERBOARD = [
  { rank: 1, addr: 'bc1q...7u3p', staked: '185,000', share: '14.82%', yields: '26,270' },
  { rank: 2, addr: 'bc1q...9d2e', staked: '120,000', share: '9.62%', yields: '17,040' },
  { rank: 3, addr: 'bc1q...4k8m', staked: '95,000', share: '7.61%', yields: '13,490' },
  { rank: 4, addr: 'bc1q...1p5n', staked: '72,000', share: '5.77%', yields: '10,224' },
  { rank: 5, addr: 'bc1q...8x2v', staked: '55,000', share: '4.41%', yields: '7,810' },
  { rank: 6, addr: 'bc1q...3j7k', staked: '48,000', share: '3.85%', yields: '6,816' },
  { rank: 7, addr: 'bc1q...6m1q', staked: '42,000', share: '3.37%', yields: '5,964' },
  { rank: 8, addr: 'bc1q...0r4w', staked: '35,000', share: '2.81%', yields: '4,970' },
]

const COMPOUND_LOG = [
  { epoch: 156, amount: '1,205.88', by: 'bc1q...2k8x', time: '45s ago', newTotal: '1,248,036' },
  { epoch: 155, amount: '982.45', by: 'bc1q...7f3a', time: '6h ago', newTotal: '1,246,830' },
  { epoch: 154, amount: '1,450.22', by: 'bc1q...4k8m', time: '12h ago', newTotal: '1,245,848' },
  { epoch: 153, amount: '876.10', by: 'bc1q...9d2e', time: '18h ago', newTotal: '1,244,398' },
  { epoch: 152, amount: '1,102.33', by: 'bc1q...1p5n', time: '1d ago', newTotal: '1,243,522' },
]

export function StakingVault({ wallet }: Props) {
  const [stakeAmount, setStakeAmount] = useState('')
  const [isCompounding, setIsCompounding] = useState(false)
  const [compoundSuccess, setCompoundSuccess] = useState(false)
  const [activeSubTab, setActiveSubTab] = useState<'leaderboard' | 'history'>('leaderboard')

  const handleCompound = () => {
    setIsCompounding(true)
    setTimeout(() => {
      setIsCompounding(false)
      setCompoundSuccess(true)
      setTimeout(() => setCompoundSuccess(false), 3000)
    }, 2000)
  }

  return (
    <div className="space-y-4">
      {/* ── Top Stats ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 stagger">
        {[
          { label: 'YOUR STAKED', value: '12,500', suffix: ' $MOTO', color: 'var(--accent)', accent: true },
          { label: 'PENDING YIELD', value: '847.32', suffix: ' $MOTO', color: 'var(--gain)', accent: false },
          { label: 'TOTAL LOCKED', value: '1,247,830', prefix: '$', color: 'var(--text-primary)', accent: false },
          { label: 'TOTAL COMPOUNDED', value: '23,456', prefix: '$', color: 'var(--cyan)', accent: false },
          { label: 'YOUR RANK', value: '#14', suffix: ' of 312', color: 'var(--accent)', accent: false },
        ].map(s => (
          <div key={s.label} className={`${s.accent ? 'glow-card-accent' : 'glow-card'} p-3 animate-slide-up`}>
            <div className="text-[8px] uppercase tracking-widest mb-1" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
            <div className="font-mono text-lg font-bold tabular-nums" style={{ color: s.color, textShadow: s.accent ? '0 0 20px rgba(249,115,22,0.3)' : 'none' }}>
              <AnimValue value={s.value} prefix={s.prefix} suffix={s.suffix} />
            </div>
          </div>
        ))}
      </div>

      {/* ── APY Banner with Charts ─────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="glow-card-accent p-4 animate-slide-up" style={{ animationDelay: '100ms', animationFillMode: 'both' }}>
          <div className="text-[8px] uppercase tracking-widest mb-1" style={{ color: 'var(--text-secondary)' }}>Current APY</div>
          <div className="font-mono text-5xl font-bold text-glow-green mb-2" style={{ color: 'var(--gain)' }}>
            <AnimValue value="14.2" suffix="%" />
          </div>
          <div className="font-mono text-[8px]" style={{ color: 'var(--text-secondary)' }}>
            EPOCH #47 {'·'} 312 STAKERS {'·'} 156 COMPOUNDS
          </div>
          <div className="mt-3">
            <MiniLineChart data={APY_HISTORY} color="var(--gain)" height={40} label="APY 30D TREND" />
          </div>
        </div>

        <div className="glow-card p-4 animate-slide-up" style={{ animationDelay: '150ms', animationFillMode: 'both' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[8px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>TVL Growth</span>
            <span className="font-mono text-xs font-bold" style={{ color: 'var(--gain)' }}>+177%</span>
          </div>
          <div className="font-mono text-2xl font-bold mb-3">$1.25M</div>
          <MiniLineChart data={TVL_HISTORY} color="var(--accent)" height={50} />
        </div>

        <div className="glow-card p-4 animate-slide-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[8px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>Compound Volume</span>
            <span className="font-mono text-xs font-bold" style={{ color: 'var(--cyan)' }}>$23.5K</span>
          </div>
          <div className="font-mono text-2xl font-bold mb-3" style={{ color: 'var(--cyan)' }}>156 epochs</div>
          <MiniBarChart data={COMPOUND_HISTORY} color="var(--cyan)" height={50} />
        </div>
      </div>

      {/* ── Main Cards Row ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* ── STAKE / UNSTAKE (4 cols) ─────────────────────── */}
        <div className="lg:col-span-4 space-y-4">
          <div className="glow-card animate-slide-up" style={{ animationDelay: '250ms', animationFillMode: 'both' }}>
            <div className="px-4 py-2.5 border-b flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
              <div className="w-2 h-2 rounded-full" style={{ background: 'var(--accent)' }} />
              <span className="font-display text-[11px] font-bold uppercase tracking-widest">Stake $MOTO</span>
            </div>

            <div className="px-4 py-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[8px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>Amount</span>
                  <button className="font-mono text-[8px] uppercase tracking-widest" style={{ color: 'var(--accent)' }}>Max</button>
                </div>
                <div className="flex items-center border transition-all focus-within:border-orange-500/30" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-bright)' }}>
                  <input
                    type="text"
                    placeholder="0.00"
                    value={stakeAmount}
                    onChange={e => setStakeAmount(e.target.value)}
                    aria-label="Amount of $MOTO to stake"
                    className="font-mono text-base px-3 py-2.5 bg-transparent w-full outline-none"
                    style={{ color: 'var(--text-primary)' }}
                  />
                  <span className="pr-3 font-mono text-[10px] font-bold" style={{ color: 'var(--accent)' }}>$MOTO</span>
                </div>
              </div>

              {/* Info rows */}
              <div className="p-2.5 space-y-1.5" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)' }}>
                {[
                  { l: 'Pool Share', v: '1.00%', c: 'var(--text-primary)' },
                  { l: 'Lock Period', v: 'Flexible', c: 'var(--gain)' },
                  { l: 'Est. Daily', v: `${stakeAmount ? (parseFloat(stakeAmount.replace(/,/g, '') || '0') * 0.142 / 365).toFixed(2) : '0.00'} $MOTO`, c: 'var(--text-primary)' },
                  { l: 'Est. Monthly', v: `${stakeAmount ? (parseFloat(stakeAmount.replace(/,/g, '') || '0') * 0.142 / 12).toFixed(2) : '0.00'} $MOTO`, c: 'var(--text-primary)' },
                ].map(r => (
                  <div key={r.l} className="flex items-center justify-between">
                    <span className="text-[8px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>{r.l}</span>
                    <span className="font-mono text-[10px]" style={{ color: r.c }}>{r.v}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  disabled={!wallet || !stakeAmount}
                  aria-label="Stake $MOTO tokens"
                  className="btn-press py-3 text-[9px] font-bold uppercase tracking-widest transition-all disabled:opacity-20 group relative overflow-hidden"
                  style={{ background: 'var(--accent)', color: '#000' }}
                >
                  <span className="relative z-10">Stake</span>
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'var(--accent-bright)' }} />
                </button>
                <button
                  disabled={!wallet}
                  aria-label="Unstake $MOTO tokens"
                  className="btn-press py-3 text-[9px] font-bold uppercase tracking-widest transition-all disabled:opacity-20 border"
                  style={{ background: 'transparent', color: 'var(--text-secondary)', borderColor: 'var(--border-bright)' }}
                >
                  Unstake
                </button>
              </div>
            </div>
          </div>

          {/* Auto-Compound Box */}
          <div className="glow-card-accent animate-slide-up" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
            <div className="px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span style={{ color: 'var(--accent)' }}>&#8635;</span>
                  <span className="font-display text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>Auto-Compound</span>
                </div>
                <span className="font-retro text-[5px]" style={{ color: 'var(--accent)', opacity: 0.5 }}>FLYWHEEL</span>
              </div>
            </div>

            <div className="px-4 py-4 space-y-4">
              {/* Flywheel */}
              <div className="p-3" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)' }}>
                {[
                  { s: '01', l: 'OTC trades → 1% fees', c: 'var(--accent)' },
                  { s: '02', l: 'Vault accumulates fees', c: 'var(--cyan)' },
                  { s: '03', l: 'Compound → your stake', c: 'var(--gain)' },
                ].map(item => (
                  <div key={item.s} className="flex items-center gap-2 mb-1.5 last:mb-0">
                    <span className="font-retro text-[5px] px-1.5 py-0.5" style={{ background: item.c, color: '#000' }}>{item.s}</span>
                    <span className="text-[10px]">{item.l}</span>
                  </div>
                ))}
                <div className="font-mono text-[7px] mt-2 text-center" style={{ color: 'var(--accent)', opacity: 0.4 }}>
                  {'╔═ TRADE ═> VAULT ═> STAKE ═> REPEAT ═╗'}
                </div>
              </div>

              {/* Pending */}
              <div className="p-3 text-center" style={{ background: 'var(--gain-dim)', border: '1px solid rgba(34,197,94,0.2)' }}>
                <div className="text-[8px] uppercase tracking-widest mb-0.5" style={{ color: 'var(--text-secondary)' }}>Available</div>
                <div className="font-mono text-2xl font-bold text-glow-green" style={{ color: 'var(--gain)' }}>
                  +<AnimValue value="847.32" /> <span className="text-sm">$MOTO</span>
                </div>
              </div>

              {/* Button */}
              <button
                disabled={!wallet}
                onClick={handleCompound}
                aria-label="Trigger auto-compound to distribute vault fees to stakers"
                className="btn-press w-full py-3.5 text-[9px] font-bold uppercase tracking-widest transition-all disabled:opacity-20 relative overflow-hidden group"
                style={{
                  background: compoundSuccess ? 'var(--gain)' : isCompounding ? 'var(--bg-elevated)' : 'var(--accent)',
                  color: '#000',
                  border: isCompounding ? '1px solid var(--accent-border)' : 'none',
                }}
              >
                {compoundSuccess ? '✓ COMPOUNDED' : isCompounding ? (
                  <span className="flex items-center justify-center gap-2" style={{ color: 'var(--accent)' }}>
                    <span className="inline-block w-3 h-3 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--accent-border)', borderTopColor: 'var(--accent)' }} />
                    COMPOUNDING...
                  </span>
                ) : (
                  <span className="relative z-10">{'>> AUTO-COMPOUND <<'}</span>
                )}
              </button>

              <p className="font-mono text-[7px] text-center" style={{ color: 'var(--text-secondary)' }}>
                PERMISSIONLESS {'·'} PRO-RATA {'·'} ANYONE CAN TRIGGER
              </p>
            </div>
          </div>
        </div>

        {/* ── Leaderboard / Compound History (4 cols) ───────── */}
        <div className="lg:col-span-4 glow-card animate-slide-up" style={{ animationDelay: '350ms', animationFillMode: 'both' }}>
          {/* Sub-tabs */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex gap-1">
              <button
                onClick={() => setActiveSubTab('leaderboard')}
                className="text-[8px] font-bold uppercase tracking-widest px-2 py-1 transition-all"
                style={{
                  background: activeSubTab === 'leaderboard' ? 'var(--accent-dim)' : 'transparent',
                  color: activeSubTab === 'leaderboard' ? 'var(--accent)' : 'var(--text-secondary)',
                  border: activeSubTab === 'leaderboard' ? '1px solid var(--accent-border)' : '1px solid transparent',
                }}
              >
                Leaderboard
              </button>
              <button
                onClick={() => setActiveSubTab('history')}
                className="text-[8px] font-bold uppercase tracking-widest px-2 py-1 transition-all"
                style={{
                  background: activeSubTab === 'history' ? 'var(--accent-dim)' : 'transparent',
                  color: activeSubTab === 'history' ? 'var(--accent)' : 'var(--text-secondary)',
                  border: activeSubTab === 'history' ? '1px solid var(--accent-border)' : '1px solid transparent',
                }}
              >
                Compound Log
              </button>
            </div>
          </div>

          {activeSubTab === 'leaderboard' ? (
            <>
              <div className="grid grid-cols-5 gap-1 px-4 py-2 text-[7px] uppercase tracking-widest border-b" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)', background: 'rgba(0,0,0,0.3)' }}>
                <span>#</span>
                <span>Staker</span>
                <span>Staked</span>
                <span>Share</span>
                <span>Earned</span>
              </div>
              {LEADERBOARD.map((entry, i) => (
                <div
                  key={entry.rank}
                  className="grid grid-cols-5 gap-1 px-4 py-2 border-b transition-all hover:bg-white/[0.02] animate-slide-up"
                  style={{ borderColor: 'var(--border)', animationDelay: `${i * 40}ms`, animationFillMode: 'both' }}
                >
                  <span className="font-mono text-[10px] font-bold" style={{ color: entry.rank <= 3 ? 'var(--accent)' : 'var(--text-secondary)' }}>
                    {entry.rank <= 3 ? ['🥇', '🥈', '🥉'][entry.rank - 1] : `#${entry.rank}`}
                  </span>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--text-secondary)' }}>{entry.addr}</span>
                  <span className="font-mono text-[10px] tabular-nums">{entry.staked}</span>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--accent)' }}>{entry.share}</span>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--gain)' }}>{entry.yields}</span>
                </div>
              ))}
              <div className="px-4 py-2" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <span className="font-mono text-[8px]" style={{ color: 'var(--text-secondary)' }}>{'>'} {wallet ? 'YOU: RANK #14 — 1.00% SHARE' : 'CONNECT WALLET TO SEE YOUR RANK'}</span>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-5 gap-1 px-4 py-2 text-[7px] uppercase tracking-widest border-b" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)', background: 'rgba(0,0,0,0.3)' }}>
                <span>Epoch</span>
                <span>Amount</span>
                <span>By</span>
                <span>New TVL</span>
                <span>Time</span>
              </div>
              {COMPOUND_LOG.map((log, i) => (
                <div
                  key={log.epoch}
                  className="grid grid-cols-5 gap-1 px-4 py-2.5 border-b animate-slide-up"
                  style={{ borderColor: 'var(--border)', animationDelay: `${i * 40}ms`, animationFillMode: 'both' }}
                >
                  <span className="font-mono text-[10px]" style={{ color: 'var(--cyan)' }}>#{log.epoch}</span>
                  <span className="font-mono text-[10px] font-bold tabular-nums" style={{ color: 'var(--gain)' }}>+{log.amount}</span>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--text-secondary)' }}>{log.by}</span>
                  <span className="font-mono text-[10px] tabular-nums">{log.newTotal}</span>
                  <span className="font-mono text-[9px]" style={{ color: 'var(--text-secondary)' }}>{log.time}</span>
                </div>
              ))}
              <div className="px-4 py-2" style={{ background: 'rgba(0,0,0,0.2)' }}>
                <span className="font-mono text-[8px]" style={{ color: 'var(--text-secondary)' }}>{'>'} 156 TOTAL COMPOUNDS EXECUTED</span>
              </div>
            </>
          )}
        </div>

        {/* ── Activity Feed (4 cols) ───────────────────────── */}
        <div className="lg:col-span-4 animate-slide-right" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
          <ActivityFeed filter={['stake', 'unstake', 'compound']} maxItems={8} title="Staking Activity" />
        </div>
      </div>

      {/* ── Vault Info Banner ──────────────────────────────── */}
      <div className="glow-card p-4 animate-slide-up" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-[9px] uppercase tracking-widest mb-2 font-bold" style={{ color: 'var(--accent)' }}>How It Works</div>
            <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Every OTC trade on SignalFi generates a 1% protocol fee. These fees flow into the Revenue Vault. When anyone triggers
              <span style={{ color: 'var(--accent)' }}> autoCompound()</span>, all accumulated fees are distributed pro-rata to stakers.
            </p>
          </div>
          <div>
            <div className="text-[9px] uppercase tracking-widest mb-2 font-bold" style={{ color: 'var(--accent)' }}>Why Stake $MOTO</div>
            <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Your staked $MOTO grows every time compound is triggered. More OTC volume means more fees, means higher APY.
              The protocol is <span style={{ color: 'var(--gain)' }}>self-sustaining</span> — a true DeFi flywheel on Bitcoin L1.
            </p>
          </div>
          <div>
            <div className="text-[9px] uppercase tracking-widest mb-2 font-bold" style={{ color: 'var(--accent)' }}>Security</div>
            <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              All contracts are deployed on <span style={{ color: 'var(--cyan)' }}>OP_NET Bitcoin L1</span>. Non-custodial, trustless, and atomic.
              Withdraw your staked $MOTO at any time — no lock period, no penalties.
            </p>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t font-mono text-[8px] text-center" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
          SIGNALFI PROTOCOL {'·'} 3 CONTRACTS {'·'} BITCOIN L1 {'·'} POWERED BY $MOTO {'·'} FULLY NON-CUSTODIAL
        </div>
      </div>
    </div>
  )
}
