interface Props {
  data: number[]
  color?: string
  height?: number
  label?: string
  showArea?: boolean
}

export function MiniLineChart({ data, color = 'var(--accent)', height = 60, label, showArea = true }: Props) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const w = 200
  const h = height
  const padding = 4

  const points = data.map((v, i) => ({
    x: padding + (i / (data.length - 1)) * (w - padding * 2),
    y: padding + (1 - (v - min) / range) * (h - padding * 2),
  }))

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${h} L ${points[0].x} ${h} Z`

  return (
    <div>
      {label && (
        <div className="text-[9px] uppercase tracking-widest mb-1" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </div>
      )}
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="none">
        {/* Grid lines */}
        {[0.25, 0.5, 0.75].map(r => (
          <line key={r} x1={0} y1={h * r} x2={w} y2={h * r} stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
        ))}

        {/* Area fill */}
        {showArea && (
          <path d={areaPath} fill={`${color}10`} />
        )}

        {/* Line */}
        <path d={linePath} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* End dot */}
        <circle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r="2.5" fill={color} />
        <circle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r="5" fill={color} opacity="0.2">
          <animate attributeName="r" values="3;7;3" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.3;0;0.3" dur="2s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  )
}

export function MiniBarChart({ data, color = 'var(--accent)', height = 48 }: { data: number[]; color?: string; height?: number }) {
  const max = Math.max(...data)

  return (
    <div className="flex items-end gap-[2px]" style={{ height }}>
      {data.map((v, i) => (
        <div
          key={i}
          className="flex-1 transition-all duration-500 animate-slide-up"
          style={{
            height: `${(v / max) * 100}%`,
            background: `linear-gradient(to top, ${color}, ${color}40)`,
            animationDelay: `${i * 40}ms`,
            animationFillMode: 'both',
            minWidth: '3px',
          }}
        />
      ))}
    </div>
  )
}
