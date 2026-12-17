// No autoplay. Ambient wind, motor speed and footsteps derive from the simulation.
export function sound() {
  let ctx,
    bus,
    rotor,
    rotorGain,
    wind,
    on = false
  function start() {
    ctx = new AudioContext()
    bus = ctx.createGain()
    bus.gain.value = 0
    bus.connect(ctx.destination)
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
      data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 620
    wind = ctx.createGain()
    wind.gain.value = 0.05
    src.connect(filter).connect(wind).connect(bus)
    src.start()
    rotor = ctx.createOscillator()
    rotor.type = 'triangle'
    rotorGain = ctx.createGain()
    rotorGain.gain.value = 0
    rotor.connect(rotorGain).connect(bus)
    rotor.start()
  }
  function tone(f, end, d, volume, offset) {
    const t = ctx.currentTime + offset,
      a = ctx.createOscillator(),
      g = ctx.createGain()
    a.frequency.setValueAtTime(f, t)
    a.frequency.exponentialRampToValueAtTime(end, t + d)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(volume, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    a.connect(g).connect(bus)
    a.start(t)
    a.stop(t + d + 0.02)
  }
  return {
    toggle() {
      if (!ctx) start()
      ctx.resume()
      on = !on
      bus.gain.setTargetAtTime(on ? 0.68 : 0, ctx.currentTime, 0.08)
      return on
    },
    update(game) {
      if (!ctx || !on) return
      const t = ctx.currentTime
      const v = game.mode === 'replay' ? 14 + 5 * Math.sin(game.clock * 1.8) : Math.hypot(...game.v)
      rotorGain.gain.setTargetAtTime(game.isAir && game.active ? 0.041 : 0, t, 0.07)
      rotor.frequency.setTargetAtTime(84 + v * 5 + (game.stunt ? 60 : 0), t, 0.07)
      wind.gain.setTargetAtTime(game.paused ? 0 : 0.056 + v * 0.006, t, 0.09)
    },
    event(kind) {
      if (!on) return
      if (kind === 'foot') tone(130, 51, 0.12, 0.15, 0)
      if (kind === 'hit') tone(143, 45, 0.17, 0.2, 0)
      if (kind === 'stamp' || kind === 'gate' || kind === 'finish') {
        const notes = kind === 'finish' ? [440, 554, 659, 880] : [660, 880]
        notes.forEach((n, i) => tone(n, n, 0.35, 0.125, 0.09 * i))
      }
    },
  }
}
