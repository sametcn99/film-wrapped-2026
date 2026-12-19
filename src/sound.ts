// Locally synthesized score. A blocked resume can stay pending until a later user gesture.
export class Soundtrack {
  private ctx = new AudioContext()
  private bus = this.ctx.createGain()
  private beat = 0
  private timer?: number
  private wanted = false
  get playing() {
    return this.wanted && this.ctx.state === 'running' && !!this.timer
  }
  constructor(onChange: (playing: boolean) => void) {
    this.ctx.onstatechange = () => onChange(this.wanted && this.ctx.state === 'running')
    this.bus.gain.value = 0.24
    this.bus.connect(this.ctx.destination)
  }
  private note(midi: number, start: number, length: number, volume: number, type: OscillatorType) {
    const osc = this.ctx.createOscillator()
    const env = this.ctx.createGain()
    osc.type = type
    osc.frequency.value = 440 * 2 ** ((midi - 69) / 12)
    env.gain.setValueAtTime(0.0001, start)
    env.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.11, length * 0.18))
    env.gain.exponentialRampToValueAtTime(0.0001, start + length)
    osc.connect(env).connect(this.bus)
    osc.start(start)
    osc.stop(start + length + 0.02)
  }
  async enable() {
    this.wanted = true
    await this.ctx.resume()
    if (!this.wanted || this.ctx.state !== 'running' || this.timer) return
    let next = this.ctx.currentTime + 0.03
    const chords = [
      [38, 53, 57, 60, 64],
      [34, 53, 57, 60, 62],
      [41, 52, 57, 60, 67],
      [36, 52, 55, 62, 64],
    ]
    const melody = [-1, 2, 3, 4, 2, -1, 1, 3, -1, 1, 4, -1, 3, 2, 1, -1]
    const tick = () => {
      if (next < this.ctx.currentTime - 0.5) next = this.ctx.currentTime + 0.02
      while (next < this.ctx.currentTime + 0.18) {
        const i = this.beat++
        const chord = chords[Math.floor(i / 8) % 4]
        if (i % 8 === 0) chord.slice(1).forEach((m, j) => this.note(m, next + j * 0.026, 4, 0.09, 'sine'))
        if (i % 4 === 0) this.note(chord[0], next, 1.6, 0.22, 'sine')
        const key = melody[i % 16]
        if (key > 0) this.note(chord[key] + 12, next, 1.65, 0.045, 'triangle')
        next += 0.37
      }
    }
    tick()
    this.timer = window.setInterval(tick, 100)
  }
  mute() {
    this.wanted = false
    window.clearInterval(this.timer)
    this.timer = undefined
    void this.ctx.suspend()
  }
  destroy() {
    this.wanted = false
    this.ctx.onstatechange = null
    window.clearInterval(this.timer)
    void this.ctx.close()
  }
}
