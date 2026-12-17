import { TAU, PI, clamp, add, sub, scale, dot, distance, turn, basis, mix, ease } from './math.js'
import { gates, stamps, visualRadius, valid, findLanding, floor } from './map.js'
import { ringNormal } from './actors.js'
import { flight, duration } from './flight.js'

// A vertical loop is evaluated in world space. Heading is locked until release.
// Slow down at the crest, with smooth entry from a hover or a moving approach.
function angleFor(s) {
  const t = clamp(s.t / s.duration, 0, 1)
  if (s.type === 'roll') return TAU * ease(t)
  const theta = TAU * mix(ease(t), t, s.entry)
  return theta + 0.27 * Math.sin(theta)
}
function loopPosition(s, a) {
  const pos = add(s.origin, s.forward, s.radius * Math.sin(a))
  pos[2] += s.radius * (1 - Math.cos(a))
  return pos
}

export class Game {
  constructor(events = () => {}, save = {}) {
    this.emit = events
    this.time = 0
    this.clock = 0
    this.dusk = 0
    this.sunset = false
    this.mode = 'home'
    this.found = (save.found || []).filter(
      (x, i, a) => Number.isInteger(x) && stamps[x] && a.indexOf(x) === i,
    )
    this.best = Number.isFinite(save.best) && save.best > 0 ? save.best : 0
    this.chase = false
    this.paused = false
    this.reset()
  }
  get isAir() {
    return ['fly', 'race', 'replay'].includes(this.mode)
  }
  get active() {
    return this.mode !== 'home' && this.mode !== 'finish' && !this.paused
  }
  reset() {
    this.eye = [0, -169.8, 1.702]
    this.yaw = 0
    this.pitch = 0.085
    this.roll = 0
    this.v = [0, 0, 0]
    this.lens = 66
    this.target = 0
    this.clock = 0
    this.running = false
    this.stunt = null
    this.stride = 0
    this.bob = 0
    this.jump = 0
    this.paused = false
    this.nextHit = 0
    this.chase = false
  }
  start(mode, keep = false) {
    const was = this.pose(),
      old = this.mode
    this.reset()
    this.mode = mode
    if (mode === 'walk') {
      if (keep) this.eye = findLanding(was.eye[0], was.eye[1])
      else this.eye = [0, -177, 1.702]
    } else if (mode === 'fly') {
      this.eye = keep ? add(was.eye, [0, 0, old === 'walk' ? 1.1 : 0]) : [5, -151, 8.2]
      if (!valid(this.eye)) this.eye = [5, -151, 8.2]
      this.pitch = -0.046
    } else if (mode === 'race') {
      this.eye = [49.45, -184.3, 2.9]
      this.pitch = 0.004
      this.lens = 73
    } else if (mode === 'replay') Object.assign(this, flight(0))
    if (keep) {
      const { f } = basis(was.yaw, was.pitch, was.roll)
      this.yaw = Math.atan2(f[0], f[1])
      this.pitch = clamp(Math.asin(f[2]), -1.3, 1.3)
    }
    this.emit('mode', mode)
  }
  switch() {
    this.start(this.mode === 'walk' || this.mode === 'replay' ? 'fly' : 'walk', true)
  }
  flip(type) {
    if (!this.isAir || this.mode === 'replay' || this.stunt || !this.active) return
    if (type === 'loop') {
      const forward = basis(this.yaw, 0).f
      const entry = clamp(dot(this.v, forward) / 18, 0, 1)
      for (const radius of [8, 6, 4]) {
        const s = {
          type,
          t: 0,
          origin: this.eye.slice(),
          forward,
          radius,
          entry,
          duration: 2.05 + 0.147 * radius,
        }
        let clear = true
        for (let j = 1; j <= 480; j++) {
          if (!valid(loopPosition(s, (TAU * j) / 480))) {
            clear = false
            break
          }
        }
        if (clear) {
          this.stunt = s
          break
        }
      }
      if (!this.stunt) {
        this.emit('blocked')
        return
      }
    } else this.stunt = { type, t: 0, duration: 1.16 }
    this.emit('stunt', type)
  }
  look(x, y) {
    if (!this.active || this.mode === 'replay' || this.stunt?.type === 'loop') return
    this.yaw = turn(this.yaw + x)
    this.pitch = clamp(this.pitch + y, -1.5, 1.5)
  }
  leap() {
    if (this.active && this.mode === 'walk' && this.jump === 0) this.jump = 4.35
  }
  pose() {
    if (this.mode === 'home') {
      const t = this.time * 0.125,
        x = 16 + Math.sin(t) * 12,
        y = -148 + Math.cos(t) * 6,
        z = 9.5 + Math.cos(t * 0.81) * 3.8
      return { eye: [x, y, z], yaw: Math.atan2(-x, -y) - 0.097, pitch: -0.017, roll: 0, lens: 51 }
    }
    const { stunt: s } = this
    const a = s ? angleFor(s) : 0
    return {
      eye: add(this.eye, [0, 0, this.bob]),
      yaw: this.yaw,
      pitch: this.pitch + (s?.type === 'loop' ? a : 0),
      roll: this.roll + (s?.type === 'roll' ? a : 0),
      lens: this.lens,
    }
  }
  camera() {
    const p = this.pose(),
      b = basis(p.yaw, p.pitch, p.roll)
    if (!this.isAir || !this.chase) return { ...p, ...b }
    const offset =
      this.stunt?.type === 'loop'
        ? 1.15 * Math.sin((PI * this.stunt.t) / this.stunt.duration) ** 2
        : 0
    const v = basis(this.yaw + offset, clamp(Math.asin(b.f[2]) * 0.45, -0.68, 0.68))
    const c = add(scale(v.f, -2.47), v.u, 0.55)
    let eye = p.eye
    for (let i = 1; i <= 18; i++) {
      const next = add(p.eye, c, i / 18)
      if (!valid(next, true)) break
      eye = next
    }
    if (distance(eye, p.eye) < 0.63) return { ...p, ...b }
    return { ...p, eye, ...basis(this.yaw + offset, Math.asin(v.f[2]) - 0.181), lens: 48 }
  }
  waypoint() {
    if (this.mode === 'walk') {
      const candidates = stamps
        .map(([name, ...p], i) => ({ name, p, i, d: distance(this.eye, p) }))
        .filter((x) => !this.found.includes(x.i))
      return candidates.sort((a, b) => a.d - b.d)[0]
    }
    if (this.mode === 'race') {
      const [name, ...p] = gates[this.target]
      return { name, p, i: this.target, d: distance(this.eye, p) }
    }
  }
  advance(dt, key) {
    if (this.paused || this.mode === 'finish') return
    this.time += dt
    this.dusk = mix(this.dusk, this.sunset ? 1 : 0, 1 - Math.exp(-dt * 2.6))
    if (this.mode === 'home') return
    if (this.mode === 'replay') {
      this.clock = Math.min(this.clock + dt, duration)
      Object.assign(this, flight(this.clock))
      if (this.clock >= duration) {
        this.start('fly', true)
        this.emit('endReplay')
      }
      return
    }
    // Swept movement in steps smaller than the narrowest pole or barrier.
    const n = Math.max(1, Math.ceil(dt * 150))
    for (let k = 0; k < n && this.active; k++) this.step(dt / n, key)
  }
  step(dt, input) {
    const { x = 0, y = 0, z = 0, turnX = 0, turnY = 0, fast = false } = input
    this.look(turnX * dt * 1.85, turnY * dt * 1.44)
    const air = this.isAir
    if (this.stunt?.type === 'loop') {
      const s = this.stunt,
        before = this.eye
      s.t += dt
      const p = loopPosition(s, angleFor(s))
      if (!valid(p)) {
        this.stunt = null
        this.v = [0, 0, 0]
        this.emit('blocked')
        return
      }
      this.eye = p
      this.v = scale(sub(p, before), 1 / dt)
      this.roll *= Math.exp(-dt * 8)
      this.pitch *= Math.exp(-dt * 5)
      if (s.t >= s.duration) {
        this.stunt = null
        this.eye = s.origin.slice()
        this.v = scale(s.forward, (s.entry * 1.27 * TAU * s.radius) / s.duration)
      }
      if (this.mode === 'race') this.checkGate(before, dt, true)
      return
    }
    const speed = air ? (fast ? 24 : 11.2) : fast ? 6.3 : 2.76
    const { f, r } = basis(this.yaw, air ? this.pitch : 0)
    const wish = add(scale(f, y), r, x)
    wish[2] += air ? z : 0
    const mag = Math.hypot(...wish),
      s = speed / Math.max(1, mag)
    const easeV = 1 - Math.exp(-dt * (air ? 5.8 : 13))
    for (let i = 0; i < 3; i++) this.v[i] = mix(this.v[i], wish[i] * s, easeV)
    this.roll = mix(this.roll, air ? 0.132 * x + 0.079 * turnX : 0, easeV)
    this.lens = mix(this.lens, air ? 64 + Math.hypot(...this.v) * 0.6 : fast ? 70 : 64, easeV)
    if (this.stunt && (this.stunt.t += dt) >= this.stunt.duration) this.stunt = null
    const before = this.eye
    if (!air) {
      if (this.jump !== 0) {
        this.v[2] = this.jump
        this.jump -= dt * 10.1
      }
      const pace = Math.hypot(this.v[0], this.v[1])
      const last = this.stride
      this.stride += dt * pace * (fast ? 2.93 : 3.54)
      if (!this.jump && Math.floor(last / PI) !== Math.floor(this.stride / PI)) this.emit('foot')
      this.bob = 0.032 * Math.sin(2 * this.stride) * Math.min(1, pace / 2)
    }
    for (let i of [0, 1, 2]) {
      const trial = this.eye.slice()
      trial[i] += this.v[i] * dt
      const ground = floor(trial[0], trial[1])
      if (!air) {
        if (trial[2] <= ground + 1.64 && this.jump <= 0) {
          this.jump = 0
          trial[2] = ground + 1.64
          this.v[2] = 0
        }
        if (ground - floor(this.eye[0], this.eye[1]) > 0.5 && trial[2] < ground + 1.6) continue
        if (!this.jump) trial[2] = ground + 1.64
      }
      if (valid(trial, air)) this.eye = trial
      else {
        if (air && Math.abs(this.v[i]) > 3.5 && this.time > this.nextHit) {
          this.emit('hit')
          this.nextHit = this.time + 0.62
        }
        this.v[i] = 0
      }
    }
    if (this.mode === 'walk') {
      for (let i = 0; i < stamps.length; i++) {
        if (!this.found.includes(i) && distance(this.eye, stamps[i].slice(1)) < 2.6) {
          this.found.push(i)
          this.emit('stamp', stamps[i][0])
        }
      }
    }
    if (this.mode === 'race') this.checkGate(before, dt, mag > 0.06)
  }
  checkGate(before, dt, moving) {
    if (moving) this.running = true
    if (this.running) this.clock += dt
    const normal = ringNormal(this.target),
      center = gates[this.target].slice(1)
    const a = dot(sub(before, center), normal),
      b = dot(sub(this.eye, center), normal)
    if (
      a !== b &&
      a * b <= 0 &&
      distance(add(before, sub(this.eye, before), a / (a - b)), center) < visualRadius
    ) {
      this.emit('gate', ++this.target)
      if (this.target === gates.length) {
        const record = !this.best || this.clock < this.best
        if (record) this.best = this.clock
        this.mode = 'finish'
        this.emit('finish', record)
      }
    }
  }
}
