import { useEffect, useState } from 'react'

interface Signal {
  angle: number
  distance: number
  label: string
  strength: number
  active: boolean
}

const SIGNALS: Signal[] = [
  { angle: 30, distance: 0.7, label: '$MOTO', strength: 92, active: true },
  { angle: 85, distance: 0.5, label: '$WBTC', strength: 78, active: true },
  { angle: 150, distance: 0.85, label: '$OP20', strength: 45, active: false },
  { angle: 210, distance: 0.4, label: 'VAULT', strength: 88, active: true },
  { angle: 270, distance: 0.6, label: 'STAKE', strength: 95, active: true },
  { angle: 330, distance: 0.75, label: 'TRADE', strength: 67, active: false },
]

export function SignalRadar() {
  const [sweepAngle, setSweepAngle] = useState(0)
  const [activeSignals, setActiveSignals] = useState<Set<number>>(new Set())

  useEffect(() => {
    const interval = setInterval(() => {
      setSweepAngle(prev => (prev + 2) % 360)
    }, 30)
    return () => clearInterval(interval)
  }, [])

  // Check if sweep passes over a signal
  useEffect(() => {
    SIGNALS.forEach((s, i) => {
      const diff = Math.abs(sweepAngle - s.angle)
      if (diff < 5 || diff > 355) {
        setActiveSignals(prev => new Set(prev).add(i))
        setTimeout(() => {
          setActiveSignals(prev => {
            const next = new Set(prev)
            next.delete(i)
            return next
          })
        }, 1500)
      }
    })
  }, [sweepAngle])

  const size = 220
  const center = size / 2
  const radius = size / 2 - 15

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Rings */}
        {[0.25, 0.5, 0.75, 1].map(r => (
          <circle
            key={r}
            cx={center} cy={center} r={radius * r}
            fill="none"
            stroke="rgba(249,115,22,0.08)"
            strokeWidth="0.5"
          />
        ))}

        {/* Cross lines */}
        <line x1={center} y1={15} x2={center} y2={size - 15} stroke="rgba(249,115,22,0.06)" strokeWidth="0.5" />
        <line x1={15} y1={center} x2={size - 15} y2={center} stroke="rgba(249,115,22,0.06)" strokeWidth="0.5" />

        {/* Sweep line */}
        <line
          x1={center}
          y1={center}
          x2={center + radius * Math.cos((sweepAngle - 90) * Math.PI / 180)}
          y2={center + radius * Math.sin((sweepAngle - 90) * Math.PI / 180)}
          stroke="rgba(249,115,22,0.6)"
          strokeWidth="1"
        />

        {/* Sweep trail (conic gradient approximation with arc) */}
        <path
          d={`M ${center} ${center} L ${center + radius * Math.cos((sweepAngle - 90) * Math.PI / 180)} ${center + radius * Math.sin((sweepAngle - 90) * Math.PI / 180)} A ${radius} ${radius} 0 0 0 ${center + radius * Math.cos((sweepAngle - 120) * Math.PI / 180)} ${center + radius * Math.sin((sweepAngle - 120) * Math.PI / 180)} Z`}
          fill="rgba(249,115,22,0.04)"
        />

        {/* Signal dots */}
        {SIGNALS.map((s, i) => {
          const x = center + radius * s.distance * Math.cos((s.angle - 90) * Math.PI / 180)
          const y = center + radius * s.distance * Math.sin((s.angle - 90) * Math.PI / 180)
          const isActive = activeSignals.has(i)

          return (
            <g key={i}>
              {/* Ping ring on active */}
              {isActive && (
                <circle
                  cx={x} cy={y} r={12}
                  fill="none"
                  stroke={s.active ? '#f97316' : '#06b6d4'}
                  strokeWidth="1"
                  opacity="0.4"
                >
                  <animate attributeName="r" from="4" to="18" dur="1s" fill="freeze" />
                  <animate attributeName="opacity" from="0.6" to="0" dur="1s" fill="freeze" />
                </circle>
              )}
              {/* Dot */}
              <circle
                cx={x} cy={y}
                r={isActive ? 4 : 2.5}
                fill={s.active ? '#f97316' : '#06b6d4'}
                opacity={isActive ? 1 : 0.5}
              >
                {isActive && (
                  <animate attributeName="r" values="2.5;4;2.5" dur="0.5s" />
                )}
              </circle>
              {/* Label */}
              <text
                x={x} y={y - 8}
                textAnchor="middle"
                fill={isActive ? '#f97316' : 'rgba(255,255,255,0.3)'}
                fontSize="7"
                fontFamily="'JetBrains Mono', monospace"
                fontWeight="500"
              >
                {s.label}
              </text>
            </g>
          )
        })}

        {/* Center dot */}
        <circle cx={center} cy={center} r="3" fill="var(--accent)" opacity="0.8" />
        <circle cx={center} cy={center} r="6" fill="none" stroke="var(--accent)" strokeWidth="0.5" opacity="0.4" />
      </svg>
    </div>
  )
}
