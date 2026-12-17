import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { flight } from '../src/flight.js'
import { basis, sub, add, distance, dot } from '../src/math.js'
import { actors, ringNormal, people } from '../src/actors.js'
import { campus } from '../src/campus.js'
import { stamps, gates, valid, pool, findLanding } from '../src/map.js'

function advance(g, sec, input = {}) {
  for (let i = 0; i < Math.round(sec * 60); i++) g.advance(1 / 60, input)
}
test('Walking collects the south bank only once and stops before water', () => {
  const g = new Game()
  g.start('walk')
  advance(g, 4, { y: 1, fast: true })
  assert.deepEqual(g.found, [0])
  assert.ok(g.eye[1] < -166.9)
  g.leap()
  advance(g, 1, { y: 1 })
  assert.ok(valid(g.eye, false))
  assert.equal(g.jump, 0)
  assert.ok(stamps.every(([name, ...p]) => valid(p, false)))
})
test('Stairs are traversable in both directions', () => {
  const g = new Game()
  g.start('walk')
  g.eye = [0, -22, 1.702]
  advance(g, 6.4, { y: 1 })
  assert.ok(g.eye[2] > 6.5)
  assert.ok(g.found.includes(3))
  advance(g, 7, { y: -1 })
  assert.ok(g.eye[2] < 2)
})
test('All spawn candidates over the pond and roof return to dry terrain', () => {
  const g = new Game()
  for (let x = -57; x <= 57; x += 7)
    for (let y = -196; y < 45; y += 8) {
      const p = findLanding(x, y)
      assert.ok(valid(p, false))
      assert.ok(!pool(p[0], p[1]))
    }
  g.start('fly')
  g.switch()
  assert.ok(valid(g.eye, false))
  const eye = g.eye
  g.switch()
  assert.equal(g.mode, 'fly')
  assert.equal(g.eye[0], eye[0])
})
test('All 1920 film samples have clearance and an orthonormal camera even at the poles', () => {
  for (let i = 0; i < 1920; i++) {
    const p = flight((i + 0.5) / 60)
    assert.ok(valid(p.eye), 'unsafe pose ' + i)
    const { f, r, u } = basis(p.yaw, p.pitch, p.roll)
    assert.ok(Math.abs(dot(f, u)) < 1e-7 && Math.abs(dot(r, r) - 1) < 1e-7)
  }
})
test('Replaying, pausing and taking over upside down preserve location and heading', () => {
  const g = new Game()
  g.start('replay')
  advance(g, 11.5)
  const view = g.camera()
  assert.ok(view.u[2] < 0)
  g.paused = true
  advance(g, 1)
  assert.equal(g.clock.toFixed(2), '11.50')
  g.paused = false
  g.switch()
  assert.equal(g.mode, 'fly')
  assert.ok(distance(g.eye, view.eye) < 0.01)
  assert.ok(dot(view.f, g.camera().f) > 0.99)
  g.start('replay')
  advance(g, 32.1)
  assert.equal(g.mode, 'fly')
})
test('Roll and flip complete, and do not alter yaw permanently', () => {
  const g = new Game()
  g.start('fly')
  g.flip('roll')
  advance(g, 0.58)
  assert.ok(g.camera().u[2] < -0.97)
  advance(g, 0.65)
  assert.equal(g.stunt, null)
  const origin = g.eye.slice()
  g.flip('loop')
  const half = g.stunt.duration / 2
  advance(g, half)
  assert.ok(g.camera().f[1] < -0.97)
  assert.ok(g.eye[2] > origin[2] + 15.9)
  advance(g, half + 0.15)
  assert.equal(g.stunt, null)
  assert.ok(distance(origin, g.eye) < 0.01)
})
test('Gates use plane crossings. A near miss does not count. Flight controls can finish the course', () => {
  const g = new Game()
  g.start('race')
  const f = ringNormal(0),
    center = gates[0].slice(1)
  g.eye = add(add(center, f, -1), [0, 0, 4.1])
  g.yaw = Math.atan2(f[0], f[1])
  advance(g, 0.3, { y: 1 })
  assert.equal(g.target, 0)
  g.start('race')
  for (let i = 0; i < 60 * 32 && g.active; i++) {
    const [x, y, z] = sub(gates[g.target].slice(1), g.eye)
    g.yaw = Math.atan2(x, y)
    g.pitch = Math.atan2(z, Math.hypot(x, y))
    g.advance(1 / 60, { y: 1, fast: true })
  }
  assert.equal(g.mode, 'finish')
  assert.ok(g.best > 0)
  assert.equal(g.target, 11)
  g.start('race')
  assert.equal(g.clock, 0)
  assert.ok(g.best > 0)
})
test('Meshes are finite and within the mobile geometry budget', () => {
  const world = campus()
  assert.ok(people(19).every(Number.isFinite))
  assert.ok(world.every(Number.isFinite))
  assert.ok(world.length / 36 < 200000)
  const g = new Game()
  for (const mode of ['walk', 'fly', 'race', 'replay']) {
    g.start(mode)
    g.chase = true
    const batch = actors(g)
    assert.ok(batch.length % 36 === 0 && batch.every(Number.isFinite))
  }
})

test('Loops shrink with clearance, cannot cross the ceiling, and pause safely', () => {
  const events = []
  const g = new Game((name) => events.push(name))
  g.start('fly')
  g.eye = [1, -55, 87]
  g.flip('loop')
  assert.equal(g.stunt, null)
  assert.equal(events.at(-1), 'blocked')
  g.eye = [1, -55, 82]
  g.flip('loop')
  assert.equal(g.stunt.radius, 4)
  advance(g, 0.3)
  const p = g.eye
  g.paused = true
  advance(g, 0.4, { y: 1 })
  assert.equal(g.eye, p)
  g.paused = false
  advance(g, 3)
  assert.ok(valid(g.eye))
})
test('Timer carries fractional seconds into the next minute', async () => {
  const { timer } = await import('../src/hud.js')
  assert.equal(timer(59.999), '1:00.00')
})
test('High quality preserves the physical viewport, even when the adaptive factor is low', async () => {
  const { bufferSize } = await import('../src/resolution.js')
  assert.deepEqual(bufferSize(354, 792, 3.5, 'high', 0.52), [1239, 2772])
  assert.deepEqual(bufferSize(1920, 1080, 1, 'high'), [1920, 1080])
  assert.deepEqual(bufferSize(1000, 500, 2, 'auto', 0.2), [1440, 720])
  assert.ok(bufferSize(354, 792, 3.5, 'low')[0] < 600)
  assert.ok(bufferSize(7680, 4320, 2, 'high')[0] <= 3900)
})
