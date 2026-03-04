import { MiniBarChart } from './MiniChart'

const VOLUME_DATA = [12, 18, 25, 22, 35, 28, 42, 38, 55, 48, 62, 58, 72, 68, 85, 78, 90, 95, 88, 92]

export function ProtocolStats() {
  return (
    <div className="glow-card-accent">
      <div className="px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between">
          <span className="font-display text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            Protocol Health
          </span>
          <span className="font-retro text-[6px]" style={{ color: 'var(--accent)', opacity: 0.5 }}>LIVE</span>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Volume chart */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>
              7D Volume
            </span>
            <span className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>$452.1K</span>
          </div>
          <MiniBarChart data={VOLUME_DATA} color="var(--accent)" height={40} />
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'FEE REV.', value: '$4,521', color: 'var(--accent)' },
            { label: 'VAULT BAL.', value: '$847', color: 'var(--cyan)' },
            { label: 'FILL RATE', value: '94.2%', color: 'var(--gain)' },
            { label: 'AVG SIZE', value: '$12.4K', color: 'var(--text-primary)' },
          ].map(s => (
            <div key={s.label} className="p-2" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)' }}>
              <div className="text-[8px] uppercase tracking-widest mb-0.5" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
              <div className="font-mono text-sm font-bold tabular-nums" style={{ color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Health bar */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[8px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>Protocol Score</span>
            <span className="font-mono text-[10px] font-bold" style={{ color: 'var(--gain)' }}>96/100</span>
          </div>
          <div className="w-full h-1.5" style={{ background: 'var(--bg-elevated)' }}>
            <div
              className="h-full transition-all duration-1000"
              style={{
                width: '96%',
                background: 'linear-gradient(90deg, var(--accent), var(--gain))',
              }}
            />
          </div>
        </div>

        {/* Contract addresses */}
        <div className="space-y-1.5 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="text-[8px] uppercase tracking-widest mb-2" style={{ color: 'var(--text-secondary)' }}>Contracts</div>
          {[
            { name: 'OTC Escrow', addr: '0x7a3f...e821' },
            { name: 'Revenue Vault', addr: '0x4b2c...9f34' },
            { name: 'Staking', addr: '0x9d1e...3a67' },
          ].map(c => (
            <div key={c.name} className="flex items-center justify-between">
              <span className="text-[9px]" style={{ color: 'var(--text-secondary)' }}>{c.name}</span>
              <span className="font-mono text-[9px]" style={{ color: 'var(--accent)', opacity: 0.7 }}>{c.addr}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
