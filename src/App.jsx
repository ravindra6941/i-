import { useState, useCallback, useRef, useEffect } from 'react'
import FractalBackground from './FractalBackground'
import ParticleSystem from './ParticleSystem'
import NoteEntity from './NoteEntity'
import MirrorMandala from './MirrorMandala'
import { playBirth, playDelete, playConnection, playChorus, playDissolution } from './audio'
import './styles.css'

let nextId = 1

function createNote(x, y, text = '') {
  return {
    id: nextId++,
    x,
    y,
    vx: 0,
    vy: 0,
    text: text || '',
    createdAt: Date.now(),
  }
}

export default function App() {
  const [notes, setNotes] = useState([])
  const [particles, setParticles] = useState([])
  const [entityMode, setEntityMode] = useState(false)
  const [tunnelTarget, setTunnelTarget] = useState(null)
  const [showMirror, setShowMirror] = useState(false)
  const [dissolving, setDissolving] = useState(false)
  const [bloomed, setBloomed] = useState(false)
  const dragRef = useRef(null)

  // BLOOM on mount
  useEffect(() => {
    setTimeout(() => setBloomed(true), 100)
  }, [])

  // Gravitational orbit simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setNotes(prev => {
        if (prev.length < 2) return prev
        return prev.map(note => {
          let fx = 0, fy = 0
          prev.forEach(other => {
            if (other.id === note.id) return
            const dx = other.x - note.x
            const dy = other.y - note.y
            const dist = Math.sqrt(dx * dx + dy * dy)
            if (dist < 50 || dist > 600) return

            // Emotional gravity — related emotions attract
            const attraction = 0.02
            fx += (dx / dist) * attraction
            fy += (dy / dist) * attraction
          })

          // Gentle drift
          const newVx = (note.vx + fx) * 0.98
          const newVy = (note.vy + fy) * 0.98

          return {
            ...note,
            x: note.x + newVx,
            y: note.y + newVy,
            vx: newVx,
            vy: newVy,
          }
        })
      })
    }, 50)
    return () => clearInterval(interval)
  }, [])

  // Spawn note on canvas click
  const handleCanvasClick = useCallback((e) => {
    if (e.target.closest('[data-note]') || e.target.closest('button') || e.target.closest('[data-toolbar]')) return
    const note = createNote(e.clientX, e.clientY)
    setNotes(prev => [...prev, note])
    playBirth()

    // Birth particles
    const newParticles = []
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20
      const speed = 1 + Math.random() * 3
      newParticles.push({
        x: e.clientX,
        y: e.clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 3,
        life: 1,
        decay: 0.015 + Math.random() * 0.01,
        color: 'hsla(45, 90%, 70%, 1)',
        gravity: -0.02,
      })
    }
    setParticles(prev => [...prev, ...newParticles])
  }, [])

  const handleUpdateNote = useCallback((id, updates) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n))
  }, [])

  const handleDeleteNote = useCallback((id) => {
    const note = notes.find(n => n.id === id)
    if (note) {
      playDelete()
      // Death particles — tectonic
      const newParticles = []
      for (let i = 0; i < 30; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 0.5 + Math.random() * 2
        newParticles.push({
          x: note.x,
          y: note.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1,
          size: 1 + Math.random() * 4,
          life: 1,
          decay: 0.008 + Math.random() * 0.008,
          color: 'hsla(270, 60%, 50%, 1)',
          gravity: -0.03,
        })
      }
      setParticles(prev => [...prev, ...newParticles])
    }
    setNotes(prev => prev.filter(n => n.id !== id))
    if (tunnelTarget === id) setTunnelTarget(null)
  }, [notes, tunnelTarget])

  const handleFocus = useCallback((id) => {
    if (tunnelTarget === id) {
      setTunnelTarget(null)
    } else {
      setTunnelTarget(id)
      playConnection()
    }
  }, [tunnelTarget])

  const handleStartDrag = useCallback((id, startX, startY) => {
    const note = notes.find(n => n.id === id)
    if (!note) return

    const offsetX = startX - note.x
    const offsetY = startY - note.y

    const handleMove = (e) => {
      setNotes(prev => prev.map(n =>
        n.id === id ? { ...n, x: e.clientX - offsetX, y: e.clientY - offsetY, vx: 0, vy: 0 } : n
      ))
    }

    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }

    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)
  }, [notes])

  const handleDissolution = useCallback(() => {
    playDissolution()
    setDissolving(true)

    // Generate dissolution particles from all notes
    const newParticles = []
    notes.forEach(note => {
      for (let i = 0; i < 15; i++) {
        newParticles.push({
          x: note.x + (Math.random() - 0.5) * 100,
          y: note.y + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 2,
          vy: -1 - Math.random() * 3,
          size: 2 + Math.random() * 4,
          life: 1,
          decay: 0.004 + Math.random() * 0.004,
          color: `hsla(${Math.random() * 360}, 70%, 60%, 1)`,
          gravity: -0.01,
        })
      }
    })
    setParticles(prev => [...prev, ...newParticles])

    // Reform after 3 seconds. Does nothing. Feels like everything.
    setTimeout(() => setDissolving(false), 3000)
  }, [notes])

  const handleChorus = useCallback(() => {
    playChorus(notes)
  }, [notes])

  // Connection lines between emotionally related notes
  const connectionLines = []
  for (let i = 0; i < notes.length; i++) {
    for (let j = i + 1; j < notes.length; j++) {
      const a = notes[i], b = notes[j]
      const dist = Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
      if (dist < 400) {
        // Check for shared words
        const wordsA = new Set(a.text.toLowerCase().split(/\W+/))
        const wordsB = new Set(b.text.toLowerCase().split(/\W+/))
        let shared = 0
        wordsA.forEach(w => { if (w.length > 3 && wordsB.has(w)) shared++ })
        if (shared > 0 || dist < 200) {
          connectionLines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, strength: shared, dist })
        }
      }
    }
  }

  return (
    <div
      className={`vessel ${bloomed ? 'bloomed' : ''} ${dissolving ? 'dissolving' : ''} ${tunnelTarget ? 'tunnel-active' : ''}`}
      onClick={handleCanvasClick}
    >
      <FractalBackground />
      <ParticleSystem particles={particles} setParticles={setParticles} />

      {/* Connection lines */}
      <svg style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 5, pointerEvents: 'none' }}>
        {connectionLines.map((line, i) => (
          <line
            key={i}
            x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2}
            stroke={`hsla(${200 + line.strength * 30}, 60%, 50%, ${0.1 + line.strength * 0.05})`}
            strokeWidth={0.5 + line.strength * 0.5}
            strokeDasharray={line.strength > 0 ? 'none' : '4 4'}
          />
        ))}
      </svg>

      {/* Notes */}
      {notes.map(note => (
        <div key={note.id} data-note>
          <NoteEntity
            note={note}
            onUpdate={handleUpdateNote}
            onDelete={handleDeleteNote}
            onFocus={handleFocus}
            entityMode={entityMode}
            isTunnelTarget={tunnelTarget === note.id}
            onStartDrag={handleStartDrag}
          />
        </div>
      ))}

      {/* Tunnel vortex overlay */}
      {tunnelTarget && (
        <div className="tunnel-vortex" />
      )}

      {/* Mirror */}
      {showMirror && (
        <MirrorMandala notes={notes} onClose={() => setShowMirror(false)} />
      )}

      {/* Toolbar — the sacred instruments */}
      <div data-toolbar className="toolbar">
        <button
          className={`tool-btn ${entityMode ? 'active' : ''}`}
          onClick={() => setEntityMode(!entityMode)}
          title="Entity Mode — notes become beings"
        >
          <span className="tool-icon">◉</span>
          <span className="tool-label">Entity</span>
        </button>
        <button
          className="tool-btn"
          onClick={handleChorus}
          title="The Chorus — hear all your thoughts at once"
        >
          <span className="tool-icon">♫</span>
          <span className="tool-label">Chorus</span>
        </button>
        <button
          className="tool-btn"
          onClick={handleDissolution}
          title="Dissolution — does nothing, feels like everything"
        >
          <span className="tool-icon">◌</span>
          <span className="tool-label">Dissolve</span>
        </button>
        <button
          className="tool-btn"
          onClick={() => setShowMirror(true)}
          title="The Mirror — see your mind reflected"
        >
          <span className="tool-icon">◯</span>
          <span className="tool-label">Mirror</span>
        </button>
      </div>

      {/* Bloom instruction */}
      {notes.length === 0 && (
        <div className="bloom-hint">
          click anywhere to channel a thought into existence
        </div>
      )}
    </div>
  )
}
