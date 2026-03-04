export function SignalBars() {
  return (
    <div className="flex items-end gap-[3px] h-5">
      {[1, 2, 3, 4].map(i => (
        <div
          key={i}
          className="w-[3px] rounded-full"
          style={{
            background: 'var(--accent)',
            height: `${4 + i * 3}px`,
            animation: `signal-bar-${i} ${1.5 + i * 0.3}s ease-in-out infinite`,
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </div>
  )
}
