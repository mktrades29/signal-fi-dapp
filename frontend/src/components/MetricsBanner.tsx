import { useEffect, useState } from 'react'

interface Metric {
  label: string
  value: string
  suffix?: string
  change?: string
  up?: boolean
  icon: string
}

const metrics: Metric[] = [
  { label: 'TVL', value: '1,247,830', suffix: '$', change: '+12.4%', up: true, icon: '&#9650;' },
  { label: 'OTC VOL 24H', value: '452,100', suffix: '$', change: '+8.7%', up: true, icon: '&#9654;' },
  { label: 'STAKING APY', value: '14.2', suffix: '%', up: true, icon: '&#9733;' },
  { label: 'TOTAL TRADES', value: '1,847', change: '+23', up: true, icon: '&#9632;' },
  { label: 'STAKERS', value: '312', change: '+5', up: true, icon: '&#9679;' },
]

// Animated counter that counts up from 0
function AnimCounter({ value, suffix }: { value: string; suffix?: string }) {
  const [display, setDisplay] = useState('0')

  useEffect(() => {
    const target = parseFloat(value.replace(/,/g, ''))
    const duration = 1500
    const start = Date.now()

    const tick = () => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = target * eased

      if (target >= 1000) {
        setDisplay(Math.round(current).toLocaleString())
      } else {
        setDisplay(current.toFixed(1))
      }

      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [value])

  return (
    <span className="font-mono text-xs font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>
      {suffix === '$' && '$'}{display}{suffix === '%' && '%'}
    </span>
  )
}

export function MetricsBanner() {
  return (
    <div
      role="banner"
      aria-label="Protocol metrics"
      className="w-full border-b relative z-10"
      style={{
        background: 'rgba(8, 14, 19, 0.95)',
        borderColor: 'var(--border)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div className="max-w-7xl mx-auto flex items-center h-10">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="flex-1 flex items-center justify-center gap-2 px-3 border-r last:border-r-0"
            style={{ borderColor: 'var(--border)' }}
          >
            {/* Retro icon */}
            <span
              className="text-[8px]"
              style={{ color: 'var(--accent)', opacity: 0.5 }}
              dangerouslySetInnerHTML={{ __html: m.icon }}
            />

            <span className="text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>
              {m.label}
            </span>

            <AnimCounter value={m.value} suffix={m.suffix} />

            {m.change && (
              <span
                className="font-mono text-[9px]"
                style={{ color: m.up ? 'var(--gain)' : 'var(--loss)' }}
              >
                {m.change}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Subtle bottom line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, var(--border-bright), transparent)' }}
      />
    </div>
  )
}
