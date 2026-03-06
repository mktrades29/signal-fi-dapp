import { Logo } from '../Logo'
import { SignalBars } from './SignalBars'

interface NavbarProps {
  wallet: string | null
  onConnect: () => void
  onDisconnect: () => void
  activeTab: 'otc' | 'staking'
  onTabChange: (tab: 'otc' | 'staking') => void
}

export function Navbar({ wallet, onConnect, onDisconnect, activeTab, onTabChange }: NavbarProps) {
  const truncate = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`

  return (
    <nav
      aria-label="Main navigation"
      className="w-full border-b flex items-center justify-between px-6 h-14 relative z-10"
      style={{
        background: 'rgba(5, 7, 8, 0.9)',
        borderColor: 'var(--border)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Left: Logo + Tabs */}
      <div className="flex items-center gap-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-32">
            <Logo />
          </div>
          <SignalBars />
        </div>

        {/* Separator */}
        <div className="w-px h-6" style={{ background: 'var(--border-bright)' }} />

        {/* Tabs */}
        <div className="flex gap-1" role="tablist" aria-label="Protocol sections">
          {(['otc', 'staking'] as const).map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => onTabChange(tab)}
              className="btn-press px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-all duration-200 relative"
              style={{
                background: activeTab === tab ? 'var(--accent-dim)' : 'transparent',
                color: activeTab === tab ? 'var(--accent)' : 'var(--text-secondary)',
                border: activeTab === tab ? '1px solid var(--accent-border)' : '1px solid transparent',
              }}
            >
              {activeTab === tab && (
                <div
                  className="absolute bottom-0 left-2 right-2 h-px"
                  style={{ background: 'var(--accent)' }}
                />
              )}
              {tab === 'otc' ? 'OTC DESK' : 'STAKING VAULT'}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Network + Wallet */}
      <div className="flex items-center gap-4">
        {/* Network indicator */}
        <div className="flex items-center gap-2 px-3 py-1" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
          <div className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: 'var(--gain)' }} />
          <span className="font-mono text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>
            OP_NET
          </span>
        </div>

        {/* Wallet */}
        {wallet ? (
          <button
            onClick={onDisconnect}
            aria-label="Disconnect wallet"
            className="btn-press font-mono text-[11px] px-4 py-1.5 border transition-all group relative overflow-hidden"
            style={{
              background: 'var(--bg-elevated)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent)',
            }}
          >
            <span className="relative z-10 group-hover:opacity-0 transition-opacity">{truncate(wallet)}</span>
            <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[9px] uppercase tracking-widest" style={{ color: 'var(--loss)' }}>
              Disconnect
            </span>
          </button>
        ) : (
          <button
            onClick={onConnect}
            aria-label="Connect wallet"
            className="btn-press text-[10px] font-bold uppercase tracking-widest px-5 py-2 transition-all relative overflow-hidden group"
            style={{ background: 'var(--accent)', color: '#000' }}
          >
            <span className="relative z-10">Connect</span>
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-bright))' }}
            />
          </button>
        )}
      </div>

      {/* Bottom glow line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, var(--accent-border), transparent)' }}
      />
    </nav>
  )
}
