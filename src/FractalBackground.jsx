import { useRef, useEffect } from 'react'

// The living dimension — infinite recursive geometry pulsing breathing morphing
export default function FractalBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animId
    let t = 0

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    function drawSacredGeometry(cx, cy, radius, depth, time) {
      if (depth <= 0 || radius < 2) return

      const n = 6 // hexagonal sacred geometry
      const breathe = Math.sin(time * 0.5 + depth * 0.3) * 0.15 + 1
      const r = radius * breathe

      ctx.beginPath()
      for (let i = 0; i <= n; i++) {
        const angle = (Math.PI * 2 * i) / n + time * 0.1 * (depth % 2 === 0 ? 1 : -1)
        const x = cx + Math.cos(angle) * r
        const y = cy + Math.sin(angle) * r
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }

      const alpha = (depth / 6) * 0.12
      const hue = (time * 15 + depth * 40) % 360
      ctx.strokeStyle = `hsla(${hue}, 70%, 50%, ${alpha})`
      ctx.lineWidth = 0.5
      ctx.stroke()

      // inner flower of life pattern
      for (let i = 0; i < n; i++) {
        const angle = (Math.PI * 2 * i) / n + time * 0.1 * (depth % 2 === 0 ? 1 : -1)
        const x = cx + Math.cos(angle) * r * 0.5
        const y = cy + Math.sin(angle) * r * 0.5
        drawSacredGeometry(x, y, r * 0.38, depth - 1, time + i * 0.1)
      }
    }

    function drawVoidGrid(time) {
      const spacing = 80
      const cols = Math.ceil(canvas.width / spacing) + 2
      const rows = Math.ceil(canvas.height / spacing) + 2

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = i * spacing + Math.sin(time * 0.3 + j * 0.5) * 10
          const y = j * spacing + Math.cos(time * 0.3 + i * 0.5) * 10
          const dist = Math.sqrt((x - canvas.width / 2) ** 2 + (y - canvas.height / 2) ** 2)
          const pulse = Math.sin(time * 0.8 - dist * 0.005) * 0.5 + 0.5
          const size = 1 + pulse * 2

          ctx.beginPath()
          ctx.arc(x, y, size, 0, Math.PI * 2)
          ctx.fillStyle = `hsla(${(time * 20 + dist * 0.2) % 360}, 60%, 50%, ${0.08 + pulse * 0.06})`
          ctx.fill()
        }
      }
    }

    function draw() {
      t += 0.008

      // void black that is somehow also all colors
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      drawVoidGrid(t)

      // central sacred geometry mandala
      drawSacredGeometry(
        canvas.width / 2,
        canvas.height / 2,
        Math.min(canvas.width, canvas.height) * 0.4,
        5,
        t
      )

      // secondary geometry nodes
      const nodes = 3
      for (let i = 0; i < nodes; i++) {
        const angle = (Math.PI * 2 * i) / nodes + t * 0.05
        const dist = Math.min(canvas.width, canvas.height) * 0.25
        const x = canvas.width / 2 + Math.cos(angle) * dist
        const y = canvas.height / 2 + Math.sin(angle) * dist
        drawSacredGeometry(x, y, dist * 0.5, 3, t + i)
      }

      animId = requestAnimationFrame(draw)
    }

    // initial clear
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    draw()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
      }}
    />
  )
}
