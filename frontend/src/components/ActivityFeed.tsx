import { useEffect, useState } from 'react'

interface Activity {
  id: number
  type: 'trade' | 'stake' | 'unstake' | 'compound' | 'order'
  user: string
  detail: string
  amount: string
  time: string
  token: string
}

const ACTIVITIES: Activity[] = [
  { id: 1, type: 'trade', user: 'bc1q...7f3a', detail: 'Filled OTC #047', amount: '10,000', time: '12s ago', token: '$MOTO' },
  { id: 2, type: 'compound', user: 'bc1q...2k8x', detail: 'Auto-compounded', amount: '847.32', time: '45s ago', token: '$MOTO' },
  { id: 3, type: 'stake', user: 'bc1q...9d2e', detail: 'Staked', amount: '25,000', time: '1m ago', token: '$MOTO' },
  { id: 4, type: 'order', user: 'bc1q...4k8m', detail: 'Created OTC #048', amount: '50,000', time: '2m ago', token: '$MOTO' },
  { id: 5, type: 'trade', user: 'bc1q...1p5n', detail: 'Filled OTC #046', amount: '0.250', time: '3m ago', token: '$WBTC' },
  { id: 6, type: 'stake', user: 'bc1q...8x2v', detail: 'Staked', amount: '8,400', time: '4m ago', token: '$MOTO' },
  { id: 7, type: 'unstake', user: 'bc1q...3j7k', detail: 'Unstaked', amount: '3,200', time: '5m ago', token: '$MOTO' },
  { id: 8, type: 'compound', user: 'bc1q...6m1q', detail: 'Auto-compounded', amount: '1,205.88', time: '6m ago', token: '$MOTO' },
  { id: 9, type: 'trade', user: 'bc1q...0r4w', detail: 'Filled OTC #045', amount: '0.120', time: '8m ago', token: '$WBTC' },
  { id: 10, type: 'order', user: 'bc1q...5t9y', detail: 'Created OTC #047', amount: '15,000', time: '10m ago', token: '$MOTO' },
  { id: 11, type: 'stake', user: 'bc1q...7u3p', detail: 'Staked', amount: '100,000', time: '12m ago', token: '$MOTO' },
  { id: 12, type: 'trade', user: 'bc1q...2a6s', detail: 'Filled OTC #044', amount: '32,000', time: '15m ago', token: '$MOTO' },
]

const TYPE_CONFIG = {
  trade: { color: 'var(--accent)', icon: '⟐', label: 'FILL' },
  stake: { color: 'var(--gain)', icon: '▲', label: 'STAKE' },
  unstake: { color: 'var(--loss)', icon: '▼', label: 'EXIT' },
  compound: { color: 'var(--cyan)', icon: '↻', label: 'COMP' },
  order: { color: 'var(--accent-bright)', icon: '+', label: 'NEW' },
}

interface Props {
  filter?: Activity['type'][]
  maxItems?: number
  title?: string
}

export function ActivityFeed({ filter, maxItems = 8, title = 'Live Activity' }: Props) {
  const [flash, setFlash] = useState<number | null>(null)
  const filtered = filter ? ACTIVITIES.filter(a => filter.includes(a.type)) : ACTIVITIES
  const items = filtered.slice(0, maxItems)

  // Simulate new activity flash
  useEffect(() => {
    const interval = setInterval(() => {
      setFlash(items[0]?.id ?? null)
      setTimeout(() => setFlash(null), 600)
    }, 8000)
    return () => clearInterval(interval)
  }, [items])

  return (
    <div className="glow-card">
      <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: 'var(--gain)' }} />
          <span className="font-display text-[11px] font-bold uppercase tracking-widest">{title}</span>
        </div>
        <span className="font-mono text-[9px]" style={{ color: 'var(--text-secondary)' }}>REAL-TIME</span>
      </div>

      <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
        {items.map((a) => {
          const cfg = TYPE_CONFIG[a.type]
          return (
            <div
              key={a.id}
              className="flex items-center gap-3 px-4 py-2 transition-all duration-300"
              style={{
                borderColor: 'var(--border)',
                background: flash === a.id ? 'rgba(249,115,22,0.05)' : 'transparent',
              }}
            >
              {/* Type badge */}
              <span
                className="font-mono text-[8px] font-bold px-1.5 py-0.5 flex-shrink-0 w-10 text-center"
                style={{ background: `${cfg.color}20`, color: cfg.color, border: `1px solid ${cfg.color}30` }}
              >
                {cfg.label}
              </span>

              {/* Detail */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px]" style={{ color: 'var(--text-primary)' }}>{a.detail}</span>
                </div>
                <span className="font-mono text-[9px]" style={{ color: 'var(--text-secondary)' }}>{a.user}</span>
              </div>

              {/* Amount */}
              <div className="text-right flex-shrink-0">
                <div className="font-mono text-[11px] font-bold tabular-nums" style={{ color: cfg.color }}>
                  {a.amount}
                </div>
                <div className="font-mono text-[8px]" style={{ color: 'var(--text-secondary)' }}>{a.token}</div>
              </div>

              {/* Time */}
              <span className="font-mono text-[8px] flex-shrink-0 w-12 text-right" style={{ color: 'var(--text-secondary)' }}>
                {a.time}
              </span>
            </div>
          )
        })}
      </div>

      {/* Bottom */}
      <div className="px-4 py-2 flex items-center justify-between" style={{ background: 'rgba(0,0,0,0.2)' }}>
        <span className="font-mono text-[8px]" style={{ color: 'var(--text-secondary)' }}>
          {'>'} STREAMING ON-CHAIN EVENTS
        </span>
        <div className="flex items-center gap-1">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="w-1 h-1 rounded-full"
              style={{
                background: 'var(--accent)',
                animation: `pulse-signal 1.5s ease-in-out infinite`,
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
