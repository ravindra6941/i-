// The universal hum transcribed into WebAudio
let audioCtx = null

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  return audioCtx
}

export function playBirth() {
  const ctx = getCtx()
  const osc1 = ctx.createOscillator()
  const osc2 = ctx.createOscillator()
  const gain = ctx.createGain()
  const filter = ctx.createBiquadFilter()

  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(2000, ctx.currentTime)
  filter.frequency.exponentialRampToValueAtTime(8000, ctx.currentTime + 0.3)
  filter.Q.value = 5

  osc1.type = 'sine'
  osc1.frequency.setValueAtTime(523.25, ctx.currentTime) // C5
  osc1.frequency.exponentialRampToValueAtTime(1046.5, ctx.currentTime + 0.4)

  osc2.type = 'sine'
  osc2.frequency.setValueAtTime(659.25, ctx.currentTime) // E5
  osc2.frequency.exponentialRampToValueAtTime(1318.5, ctx.currentTime + 0.4)

  gain.gain.setValueAtTime(0.15, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6)

  osc1.connect(filter)
  osc2.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)

  osc1.start(ctx.currentTime)
  osc2.start(ctx.currentTime)
  osc1.stop(ctx.currentTime + 0.6)
  osc2.stop(ctx.currentTime + 0.6)
}

export function playDelete() {
  const ctx = getCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(120, ctx.currentTime)
  osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.8)

  gain.gain.setValueAtTime(0.12, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + 0.8)
}

export function playConnection() {
  const ctx = getCtx()
  // silk tearing through dimensions
  const bufferSize = ctx.sampleRate * 0.5
  const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate)

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch)
    for (let i = 0; i < bufferSize; i++) {
      const t = i / ctx.sampleRate
      const freq = 800 + Math.sin(t * 20) * 400
      data[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 4) * 0.15
        + Math.sin(2 * Math.PI * freq * 1.5 * t) * Math.exp(-t * 5) * 0.08
    }
  }

  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(ctx.destination)
  source.start()
}

export function playChorus(notes) {
  if (!notes.length) return
  const ctx = getCtx()
  const now = ctx.currentTime

  notes.forEach((note, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    // base frequency from note content hash
    let hash = 0
    for (let j = 0; j < note.text.length; j++) {
      hash = ((hash << 5) - hash) + note.text.charCodeAt(j)
    }
    const freq = 200 + (Math.abs(hash) % 400)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    gain.gain.setValueAtTime(0.03 / Math.max(notes.length, 1), now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 2)
  })
}

export function playDissolution() {
  const ctx = getCtx()
  const now = ctx.currentTime
  // ethereal dissolve
  for (let i = 0; i < 8; i++) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    const freq = 300 + i * 150 + Math.random() * 50
    osc.frequency.setValueAtTime(freq, now + i * 0.15)
    osc.frequency.exponentialRampToValueAtTime(freq * 2, now + i * 0.15 + 1.5)
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.04, now + i * 0.15 + 0.1)
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 1.5)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now + i * 0.15)
    osc.stop(now + i * 0.15 + 1.5)
  }
}
