import { useEffect, useRef } from 'react'

// Floating particle dots that rise slowly
function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    const particles: { x: number; y: number; vy: number; vx: number; size: number; alpha: number; color: string }[] = []

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // Seed particles
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vy: -(0.1 + Math.random() * 0.3),
        vx: (Math.random() - 0.5) * 0.2,
        size: 1 + Math.random() * 1.5,
        alpha: 0.1 + Math.random() * 0.3,
        color: Math.random() > 0.7 ? '#f97316' : '#06b6d4',
      })
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const p of particles) {
        p.y += p.vy
        p.x += p.vx
        if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width }

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = p.alpha
        ctx.fill()
      }
      ctx.globalAlpha = 1
      animId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ opacity: 0.6 }}
    />
  )
}

export function Background() {
  return (
    <>
      {/* Animated grid */}
      <div className="grid-bg" />
      {/* Floating particles */}
      <Particles />
      {/* CRT scanlines */}
      <div className="crt-overlay" />
      {/* Top radial glow */}
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] z-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.06) 0%, transparent 70%)',
        }}
      />
    </>
  )
}
