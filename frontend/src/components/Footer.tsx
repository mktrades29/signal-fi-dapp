import { useEffect, useState } from 'react'

export function Footer() {
  const [blockNum, setBlockNum] = useState(847231)

  // Simulate block incrementing
  useEffect(() => {
    const interval = setInterval(() => {
      setBlockNum(prev => prev + 1)
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  return (
    <footer
      className="w-full border-t relative z-10"
      style={{
        background: 'rgba(5, 7, 8, 0.95)',
        borderColor: 'var(--border)',
        backdropFilter: 'blur(8px)',
      }}
    >
      {/* Top glow line */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, var(--border-bright), transparent)' }}
      />

      <div className="max-w-7xl mx-auto px-6 h-10 flex items-center justify-between">
        <div className="flex items-center gap-6">
          {/* Network Status */}
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: 'var(--gain)' }} />
            <span className="font-mono text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>
              OP_NET Connected
            </span>
          </span>

          {/* Block */}
          <span className="font-mono text-[9px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            BLK <span className="number-flash" style={{ color: 'var(--accent)' }}>#{blockNum.toLocaleString()}</span>
          </span>

          {/* ASCII decoration */}
          <span className="font-mono text-[8px] hidden md:inline" style={{ color: 'var(--border-bright)' }}>
            {'[ ═══════════ ]'}
          </span>
        </div>

        <div className="flex items-center gap-6">
          {/* Protocol info */}
          <span className="font-mono text-[9px] uppercase tracking-widest hidden md:inline" style={{ color: 'var(--text-secondary)' }}>
            Powered by <span className="font-bold" style={{ color: 'var(--accent)' }}>$MOTO</span>
          </span>

          {/* Version */}
          <span className="font-mono text-[8px] px-2 py-0.5" style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
            SIGNALFI v0.1.0
          </span>
        </div>
      </div>
    </footer>
  )
}
