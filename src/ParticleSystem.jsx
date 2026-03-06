import { useRef, useEffect } from 'react'

// Particle layer — sparks, ghosts, memory bleed residue
export default function ParticleSystem({ particles, setParticles }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animId

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const alive = []
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        p.life -= p.decay
        p.vy += (p.gravity || 0)

        if (p.life > 0) {
          alive.push(p)
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
          ctx.fillStyle = p.color.replace('1)', `${p.life})`)
          ctx.fill()

          // glow
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size * p.life * 3, 0, Math.PI * 2)
          ctx.fillStyle = p.color.replace('1)', `${p.life * 0.15})`)
          ctx.fill()
        }
      }

      if (alive.length !== particles.length) {
        setParticles(alive)
      }

      animId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [particles, setParticles])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 3,
        pointerEvents: 'none',
      }}
    />
  )
}
