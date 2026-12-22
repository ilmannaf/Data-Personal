type ChimeKind = 'open' | 'close' | 'back' | 'near'

const PAD_VOICES: { frequency: number; type: OscillatorType; level: number; detune?: number }[] = [
  { frequency: 146.83, type: 'sine', level: 0.5 },
  { frequency: 220, type: 'sine', level: 0.34 },
  { frequency: 293.66, type: 'triangle', level: 0.16 },
  { frequency: 369.99, type: 'sine', level: 0.12, detune: 5 },
]

const PLUCK_NOTES = [293.66, 329.63, 369.99, 440, 493.88, 587.33]

class IslandAudio {
  private context: AudioContext | null = null
  private master: GainNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private pluckTimer: number | null = null
  private lastStep = 0
  private enabled = false
  private background = false

  get isEnabled() {
    return this.enabled
  }

  setBackground(background: boolean) {
    if (this.background === background) return
    this.background = background
    if (!this.context || !this.master) return
    const now = this.context.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setTargetAtTime(this.enabled && !background ? 0.55 : 0, now, 0.25)
    if (this.enabled && !background) this.startPlucks()
    else this.stopPlucks()
  }

  async setEnabled(next: boolean) {
    if (next) {
      this.ensure()
      if (!this.context || !this.master) return
      this.enabled = true
      try {
        await this.context.resume()
      } catch {
        // Audio may stay suspended until the next gesture; the toggle still reflects intent.
      }
      const now = this.context.currentTime
      this.master.gain.cancelScheduledValues(now)
      this.master.gain.setTargetAtTime(this.background ? 0 : 0.55, now, 0.35)
      if (!this.background) {
        this.startPlucks()
        this.pluck(PLUCK_NOTES[2], 0.03)
      }
    } else {
      this.enabled = false
      this.stopPlucks()
      if (this.context && this.master) {
        const now = this.context.currentTime
        this.master.gain.cancelScheduledValues(now)
        this.master.gain.setTargetAtTime(0, now, 0.16)
      }
    }
  }

  play(kind: ChimeKind) {
    if (!this.enabled || !this.context || !this.master) return
    const now = this.context.currentTime
    if (kind === 'open') {
      this.blip(523.25, now, 0.075, 0.55)
      this.blip(659.25, now + 0.09, 0.06, 0.6)
    } else if (kind === 'close') {
      this.blip(440, now, 0.055, 0.4)
      this.blip(329.63, now + 0.075, 0.05, 0.45)
    } else if (kind === 'back') {
      this.blip(493.88, now, 0.05, 0.35)
    } else {
      this.blip(783.99, now, 0.04, 0.5)
    }
  }

  footstep() {
    if (!this.enabled || !this.context || !this.master || !this.noiseBuffer) return
    const now = this.context.currentTime
    if (now - this.lastStep < 0.27) return
    this.lastStep = now
    const source = this.context.createBufferSource()
    source.buffer = this.noiseBuffer
    const filter = this.context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 380
    const gain = this.context.createGain()
    gain.gain.setValueAtTime(0.035, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(this.master)
    source.start(now)
    source.stop(now + 0.1)
  }

  async dispose() {
    this.stopPlucks()
    if (this.context) {
      try {
        await this.context.close()
      } catch {
        // Context already closed.
      }
    }
    this.context = null
    this.master = null
    this.noiseBuffer = null
    this.enabled = false
    this.background = false
  }

  private ensure() {
    if (this.context) return
    const AudioContextClass =
      window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return

    const context = new AudioContextClass()
    const master = context.createGain()
    master.gain.value = 0
    master.connect(context.destination)

    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 640
    filter.Q.value = 0.5
    const padGain = context.createGain()
    padGain.gain.value = 0.16
    filter.connect(padGain)
    padGain.connect(master)

    for (const voice of PAD_VOICES) {
      const oscillator = context.createOscillator()
      oscillator.type = voice.type
      oscillator.frequency.value = voice.frequency
      if (voice.detune) oscillator.detune.value = voice.detune
      const voiceGain = context.createGain()
      voiceGain.gain.value = voice.level
      oscillator.connect(voiceGain)
      voiceGain.connect(filter)
      oscillator.start()
    }

    const lfo = context.createOscillator()
    lfo.frequency.value = 0.07
    const lfoDepth = context.createGain()
    lfoDepth.gain.value = 190
    lfo.connect(lfoDepth)
    lfoDepth.connect(filter.frequency)
    lfo.start()

    const noiseLength = Math.floor(context.sampleRate * 0.3)
    const noiseBuffer = context.createBuffer(1, noiseLength, context.sampleRate)
    const noiseData = noiseBuffer.getChannelData(0)
    for (let index = 0; index < noiseLength; index += 1) {
      noiseData[index] = (Math.random() * 2 - 1) * (1 - index / noiseLength)
    }

    this.context = context
    this.master = master
    this.noiseBuffer = noiseBuffer
  }

  private startPlucks() {
    if (this.pluckTimer !== null) return
    this.pluckTimer = window.setInterval(() => {
      if (!this.enabled || Math.random() < 0.3) return
      const note = PLUCK_NOTES[Math.floor(Math.random() * PLUCK_NOTES.length)]
      this.pluck(note, 0.028)
    }, 3400)
  }

  private stopPlucks() {
    if (this.pluckTimer !== null) {
      window.clearInterval(this.pluckTimer)
      this.pluckTimer = null
    }
  }

  private pluck(frequency: number, level: number) {
    if (!this.context || !this.master) return
    const now = this.context.currentTime
    const oscillator = this.context.createOscillator()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    const gain = this.context.createGain()
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(level, now + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8)
    oscillator.connect(gain)
    gain.connect(this.master)
    oscillator.start(now)
    oscillator.stop(now + 1.9)
  }

  private blip(frequency: number, at: number, level: number, duration: number) {
    if (!this.context || !this.master) return
    const oscillator = this.context.createOscillator()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    const overtone = this.context.createOscillator()
    overtone.type = 'triangle'
    overtone.frequency.value = frequency * 2
    const overtoneGain = this.context.createGain()
    overtoneGain.gain.value = 0.18
    const gain = this.context.createGain()
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(level, at + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    oscillator.connect(gain)
    overtone.connect(overtoneGain)
    overtoneGain.connect(gain)
    gain.connect(this.master)
    oscillator.start(at)
    oscillator.stop(at + duration + 0.05)
    overtone.start(at)
    overtone.stop(at + duration + 0.05)
  }
}

export const islandAudio = new IslandAudio()
