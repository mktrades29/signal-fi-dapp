import { Logo } from '../Logo'
import { SignalRadar } from './SignalRadar'
import { SignalBars } from './SignalBars'

interface Props {
  onEnter: () => void
  wallet: string | null
  onConnect: () => void
}

export function HeroSection({ onEnter, wallet, onConnect }: Props) {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center px-6 z-10">
      {/* Retro corner decorations */}
      <div className="absolute top-6 left-6 w-16 h-16 border-l border-t opacity-20" style={{ borderColor: 'var(--accent)' }} />
      <div className="absolute top-6 right-6 w-16 h-16 border-r border-t opacity-20" style={{ borderColor: 'var(--accent)' }} />
      <div className="absolute bottom-6 left-6 w-16 h-16 border-l border-b opacity-20" style={{ borderColor: 'var(--accent)' }} />
      <div className="absolute bottom-6 right-6 w-16 h-16 border-r border-b opacity-20" style={{ borderColor: 'var(--accent)' }} />

      {/* Signal Bars top-right */}
      <div className="absolute top-8 right-24">
        <SignalBars />
      </div>

      {/* Status line top */}
      <div className="absolute top-8 left-24 flex items-center gap-3 animate-fade" style={{ animationDelay: '1s', animationFillMode: 'both' }}>
        <div className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: 'var(--gain)' }} />
        <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>
          SYS.ONLINE — OP_NET MAINNET
        </span>
      </div>

      {/* Radar */}
      <div className="mb-8 animate-fade" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
        <SignalRadar />
      </div>

      {/* Logo */}
      <div className="mb-4 animate-fade" style={{ animationDelay: '0.4s', animationFillMode: 'both' }}>
        <div className="w-72 md:w-96">
          <Logo />
        </div>
      </div>

      {/* Subtitle */}
      <div className="text-center mb-6 animate-fade" style={{ animationDelay: '0.6s', animationFillMode: 'both' }}>
        <p className="font-mono text-xs tracking-widest" style={{ color: 'var(--text-secondary)' }}>
          $MOTO POWERED DEFI HUB ON BITCOIN L1
        </p>
      </div>

      {/* Retro ASCII divider */}
      <div className="font-mono text-[10px] mb-8 animate-fade" style={{ color: 'var(--accent-border)', animationDelay: '0.8s', animationFillMode: 'both' }}>
        {'═══════════════════════════════════════════'}
      </div>

      {/* Tagline */}
      <div className="max-w-lg text-center mb-10 animate-fade" style={{ animationDelay: '1s', animationFillMode: 'both' }}>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Trustless OTC trading. Revenue-generating vault. Auto-compounding staking.
          <br />
          <span style={{ color: 'var(--text-primary)' }}>Three primitives. One self-sustaining protocol.</span>
        </p>
      </div>

      {/* CTA Buttons */}
      <div className="flex items-center gap-4 animate-fade" style={{ animationDelay: '1.2s', animationFillMode: 'both' }}>
        <button
          onClick={onEnter}
          aria-label="Launch the SignalFi application"
          className="btn-press group relative px-8 py-3 text-xs font-bold uppercase tracking-widest overflow-hidden"
          style={{ background: 'var(--accent)', color: '#000' }}
        >
          <span className="relative z-10">Launch App</span>
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-bright))' }}
          />
        </button>

        {!wallet && (
          <button
            onClick={onConnect}
            aria-label="Connect wallet"
            className="btn-press px-8 py-3 text-xs font-bold uppercase tracking-widest border transition-all hover:border-orange-500/50"
            style={{ background: 'transparent', color: 'var(--accent)', borderColor: 'var(--accent-border)' }}
          >
            Connect Wallet
          </button>
        )}
      </div>

      {/* Bottom stats ticker */}
      <div className="absolute bottom-8 left-0 right-0 overflow-hidden animate-fade" style={{ animationDelay: '1.6s', animationFillMode: 'both' }}>
        <div className="ticker-track flex items-center gap-12 whitespace-nowrap" style={{ width: 'max-content' }}>
          {[...Array(2)].map((_, dup) => (
            <div key={dup} className="flex items-center gap-12">
              {[
                { label: 'TVL', value: '$1,247,830' },
                { label: 'OTC VOLUME', value: '$452,100' },
                { label: 'STAKING APY', value: '14.2%' },
                { label: 'TOTAL TRADES', value: '1,847' },
                { label: 'ACTIVE STAKERS', value: '312' },
                { label: 'FEES COLLECTED', value: '$4,521' },
                { label: 'COMPOUNDED', value: '$23,456' },
                { label: 'PROTOCOL', value: 'OP_NET' },
              ].map(m => (
                <div key={`${dup}-${m.label}`} className="flex items-center gap-2">
                  <span className="text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-secondary)' }}>
                    {m.label}
                  </span>
                  <span className="font-mono text-[11px] font-bold" style={{ color: 'var(--accent)' }}>
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
