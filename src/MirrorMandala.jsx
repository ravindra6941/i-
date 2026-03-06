import { useRef, useEffect } from 'react'

// The Mirror — a living mandala portrait of your mind
export default function MirrorMandala({ notes, onClose }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const size = Math.min(window.innerWidth, window.innerHeight) * 0.8
    canvas.width = size
    canvas.height = size
    let animId
    let t = 0

    // Extract mind signature from all notes
    const allText = notes.map(n => n.text).join(' ')
    const charFreq = {}
    for (const ch of allText.toLowerCase()) {
      if (ch.match(/[a-z]/)) charFreq[ch] = (charFreq[ch] || 0) + 1
    }
    const total = Object.values(charFreq).reduce((a, b) => a + b, 1)
    const signature = Object.entries(charFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([ch, count]) => ({
        char: ch,
        weight: count / total,
        angle: (ch.charCodeAt(0) - 97) / 26 * Math.PI * 2,
      }))

    function drawMandala() {
      t += 0.005
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'
      ctx.fillRect(0, 0, size, size)

      const cx = size / 2
      const cy = size / 2

      // Symmetry layers
      const symmetries = [6, 8, 12]

      symmetries.forEach((sym, layerIdx) => {
        const layerRadius = (size * 0.35) * (1 - layerIdx * 0.25)

        for (let s = 0; s < sym; s++) {
          const baseAngle = (Math.PI * 2 * s) / sym + t * (layerIdx % 2 === 0 ? 0.3 : -0.3)

          signature.forEach((sig, i) => {
            const r = layerRadius * sig.weight * 3 + i * 8
            const a = baseAngle + sig.angle * 0.3 + Math.sin(t + i) * 0.1
            const x = cx + Math.cos(a) * r
            const y = cy + Math.sin(a) * r

            const hue = (sig.char.charCodeAt(0) * 14 + t * 30) % 360
            const breathe = Math.sin(t * 2 + i * 0.5) * 0.3 + 0.7

            // Petal
            ctx.beginPath()
            ctx.ellipse(x, y, 4 + sig.weight * 30, 2 + sig.weight * 10, a, 0, Math.PI * 2)
            ctx.fillStyle = `hsla(${hue}, 70%, 55%, ${0.15 * breathe})`
            ctx.fill()

            // Connection lines
            if (i < signature.length - 1) {
              const next = signature[i + 1]
              const nr = layerRadius * next.weight * 3 + (i + 1) * 8
              const na = baseAngle + next.angle * 0.3 + Math.sin(t + i + 1) * 0.1
              ctx.beginPath()
              ctx.moveTo(x, y)
              ctx.lineTo(cx + Math.cos(na) * nr, cy + Math.sin(na) * nr)
              ctx.strokeStyle = `hsla(${hue}, 60%, 50%, ${0.05 * breathe})`
              ctx.lineWidth = 0.5
              ctx.stroke()
            }
          })
        }
      })

      // Center eye
      const eyeSize = 10 + Math.sin(t * 3) * 3
      ctx.beginPath()
      ctx.arc(cx, cy, eyeSize, 0, Math.PI * 2)
      ctx.fillStyle = `hsla(${(t * 50) % 360}, 80%, 70%, 0.4)`
      ctx.fill()
      ctx.beginPath()
      ctx.arc(cx, cy, eyeSize * 3, 0, Math.PI * 2)
      ctx.strokeStyle = `hsla(${(t * 50) % 360}, 60%, 50%, 0.1)`
      ctx.lineWidth = 1
      ctx.stroke()

      animId = requestAnimationFrame(drawMandala)
    }

    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, size, size)
    drawMandala()

    return () => cancelAnimationFrame(animId)
  }, [notes])

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.9)',
        cursor: 'pointer',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          borderRadius: '50%',
          boxShadow: '0 0 100px rgba(150, 100, 255, 0.2), 0 0 200px rgba(100, 200, 255, 0.1)',
        }}
      />
      <div style={{
        position: 'absolute',
        bottom: 40,
        color: 'rgba(255,255,255,0.3)',
        fontFamily: '"IBM Plex Mono", monospace',
        fontSize: 12,
        letterSpacing: 4,
        textTransform: 'uppercase',
      }}>
        your mind, reflected — click to return
      </div>
    </div>
  )
}
