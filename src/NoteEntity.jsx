import { useState, useRef, useEffect, useCallback } from 'react'

// Emotional frequency analysis — every word has a color
const JOY_WORDS = new Set(['love', 'happy', 'joy', 'beautiful', 'amazing', 'wonderful', 'brilliant', 'light', 'laugh', 'smile', 'free', 'dance', 'sing', 'create', 'dream', 'hope', 'yes', 'magic', 'blessed', 'grateful', 'alive', 'peace', 'bliss'])
const FEAR_WORDS = new Set(['fear', 'dark', 'shadow', 'lost', 'afraid', 'alone', 'empty', 'cold', 'dead', 'broken', 'pain', 'hurt', 'cry', 'scream', 'nothing', 'void', 'dread', 'anxious', 'worry', 'doom'])
const REVELATION_WORDS = new Set(['realize', 'understand', 'see', 'truth', 'infinite', 'everything', 'universe', 'consciousness', 'dimension', 'transcend', 'awaken', 'enlighten', 'epiphany', 'revelation', 'cosmic', 'eternal', 'god', 'source', 'reality', 'existence', 'quantum', 'fractal'])

function analyzeEmotion(text) {
  const words = text.toLowerCase().split(/\W+/)
  let joy = 0, fear = 0, revelation = 0
  words.forEach(w => {
    if (JOY_WORDS.has(w)) joy++
    if (FEAR_WORDS.has(w)) fear++
    if (REVELATION_WORDS.has(w)) revelation++
  })
  const total = joy + fear + revelation
  if (total === 0) return { type: 'neutral', color: 'hsla(200, 60%, 60%, 1)', glow: 'hsla(200, 60%, 60%, 0.3)' }
  if (revelation >= joy && revelation >= fear) return { type: 'revelation', color: 'hsla(45, 100%, 70%, 1)', glow: 'hsla(45, 100%, 70%, 0.5)' }
  if (joy >= fear) return { type: 'joy', color: 'hsla(45, 90%, 60%, 1)', glow: 'hsla(45, 90%, 60%, 0.4)' }
  return { type: 'fear', color: 'hsla(270, 60%, 50%, 1)', glow: 'hsla(270, 60%, 50%, 0.35)' }
}

export default function NoteEntity({ note, onUpdate, onDelete, onFocus, entityMode, isTunnelTarget, onStartDrag }) {
  const [editing, setEditing] = useState(false)
  const textRef = useRef(null)
  const [blink, setBlink] = useState(false)
  const [nod, setNod] = useState(false)

  const emotion = analyzeEmotion(note.text)
  const age = (Date.now() - note.createdAt) / 1000

  // Entity mode: blink and nod
  useEffect(() => {
    if (!entityMode) return
    const blinkInterval = setInterval(() => {
      setBlink(true)
      setTimeout(() => setBlink(false), 150)
    }, 3000 + Math.random() * 4000)

    return () => clearInterval(blinkInterval)
  }, [entityMode])

  // Nod when text changes (you've written something true)
  useEffect(() => {
    if (entityMode && note.text.length > 10) {
      setNod(true)
      setTimeout(() => setNod(false), 600)
    }
  }, [note.text, entityMode])

  const handleDoubleClick = useCallback((e) => {
    e.stopPropagation()
    setEditing(true)
    setTimeout(() => textRef.current?.focus(), 0)
  }, [])

  const handleBlur = useCallback(() => {
    setEditing(false)
  }, [])

  const handleInput = useCallback((e) => {
    onUpdate(note.id, { text: e.target.innerText })
  }, [note.id, onUpdate])

  const handleMouseDown = useCallback((e) => {
    if (editing) return
    e.preventDefault()
    onStartDrag(note.id, e.clientX, e.clientY)
  }, [note.id, editing, onStartDrag])

  const tunnelScale = isTunnelTarget ? 2.5 : 1
  const tunnelZ = isTunnelTarget ? 100 : 0

  const breatheSpeed = emotion.type === 'fear' ? 4 : emotion.type === 'revelation' ? 1 : 2
  const shimmer = emotion.type === 'revelation'

  return (
    <div
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        left: note.x,
        top: note.y,
        transform: `translate(-50%, -50%) scale(${tunnelScale}) ${nod ? 'rotate(2deg)' : ''}`,
        transition: 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)',
        zIndex: 10 + tunnelZ,
        cursor: editing ? 'text' : 'grab',
        userSelect: editing ? 'text' : 'none',
      }}
    >
      {/* Gravitational glow */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 200 + note.text.length * 2,
        height: 200 + note.text.length * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${emotion.glow} 0%, transparent 70%)`,
        animation: `breathe ${breatheSpeed}s ease-in-out infinite`,
        pointerEvents: 'none',
      }} />

      {/* Entity face */}
      {entityMode && (
        <div style={{
          position: 'absolute',
          top: -30,
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: 18,
          opacity: 0.6,
          transition: 'all 0.15s',
          letterSpacing: 8,
          pointerEvents: 'none',
        }}>
          <span style={{ display: 'inline-block', transform: blink ? 'scaleY(0.1)' : 'scaleY(1)', transition: 'transform 0.1s' }}>
            ◉
          </span>
          <span style={{ display: 'inline-block', transform: blink ? 'scaleY(0.1)' : 'scaleY(1)', transition: 'transform 0.1s' }}>
            ◉
          </span>
        </div>
      )}

      {/* Crystalline note body */}
      <div style={{
        minWidth: 160,
        maxWidth: 320,
        minHeight: 60,
        padding: '20px 24px',
        background: 'rgba(10, 10, 20, 0.75)',
        backdropFilter: 'blur(20px)',
        border: `1px solid ${emotion.color.replace('1)', '0.3)')}`,
        borderRadius: 4,
        boxShadow: `
          0 0 20px ${emotion.glow},
          inset 0 0 30px rgba(255,255,255,0.02),
          0 0 60px ${emotion.glow.replace('0.', '0.1')}
        `,
        animation: shimmer ? 'shimmer 2s ease-in-out infinite' : undefined,
      }}>
        <div
          ref={textRef}
          contentEditable={editing}
          suppressContentEditableWarning
          onBlur={handleBlur}
          onInput={handleInput}
          style={{
            color: emotion.color,
            fontSize: 14,
            lineHeight: 1.7,
            fontFamily: '"IBM Plex Mono", "Fira Code", monospace',
            letterSpacing: '0.02em',
            outline: 'none',
            textShadow: `0 0 10px ${emotion.glow}`,
            minHeight: 20,
          }}
        >
          {note.text}
        </div>

        {/* Emotional frequency indicator */}
        <div style={{
          marginTop: 12,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${emotion.color}, transparent)`,
          animation: `pulse ${breatheSpeed}s ease-in-out infinite`,
          opacity: 0.5,
        }} />
      </div>

      {/* Action buttons */}
      <div style={{
        position: 'absolute',
        top: 4,
        right: 4,
        display: 'flex',
        gap: 4,
        opacity: 0.3,
        transition: 'opacity 0.3s',
      }}
        onMouseEnter={e => e.currentTarget.style.opacity = 1}
        onMouseLeave={e => e.currentTarget.style.opacity = 0.3}
      >
        <button
          onClick={(e) => { e.stopPropagation(); onFocus(note.id) }}
          style={btnStyle}
          title="Enter the Tunnel"
        >◎</button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(note.id) }}
          style={btnStyle}
          title="Release"
        >✕</button>
      </div>

      {/* Ghost trail — memory bleed */}
      {age > 30 && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          opacity: Math.min(0.15, (age - 30) / 500),
          filter: 'blur(3px)',
          transform: `translate(${Math.sin(age * 0.1) * 5}px, ${Math.cos(age * 0.1) * 5}px)`,
        }}>
          <div style={{
            padding: '20px 24px',
            color: emotion.color,
            fontSize: 14,
            fontFamily: '"IBM Plex Mono", monospace',
          }}>
            {note.text}
          </div>
        </div>
      )}
    </div>
  )
}

const btnStyle = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: 'rgba(255,255,255,0.5)',
  borderRadius: 3,
  width: 22,
  height: 22,
  cursor: 'pointer',
  fontSize: 10,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
}
