import { Mesh } from './mesh.js'
import { TAU, add, cross, sub, norm, up, basis, mix } from './math.js'
import { gates, stamps, visualRadius } from './map.js'

const routes = [
  [-29, -92, 29, -92],
  [-30.2, -159, -30.2, -86],
  [30.25, -160, 30.25, -86],
  [-48, -80, 48, -80],
  [-42, -44, 42, -44],
  [49.5, -181, 49.5, -82],
  [-49, -183, -49, -82],
  [-11, -84, -11, -23],
  [10, -80, 10, -23],
  [-25, -32, 28, -32],
  [-9, -99, -9, -76],
  [-19, -86, 20, -86],
]
// Turn around smoothly on a narrow oval at each end of the route.
export function pedestrian(i, t) {
  const [x, y, u, v] = routes[i % routes.length],
    len = Math.hypot(u - x, v - y),
    speed = 1.15 + (i % 5) * 0.105
  const progress = ((speed * t) / len + 1.1943 * i + 0.24) % 2
  const s = progress < 1 ? 1 : -1,
    f = progress < 1 ? progress : 2 - progress
  const angle = Math.atan2(u - x, v - y)
  const yaw =
    angle +
    (s < 0 ? Math.PI : 0) +
    Math.PI * 0.5 * (Math.max(0, 1 - ((1 - f) * len) / 0.65) - Math.max(0, 1 - (f * len) / 0.65))
  const step = Math.sin((speed * t + i) * 4.57)
  return {
    x: mix(x, u, f) + Math.cos(angle) * s * 0.42 * Math.min(1, len * Math.min(f, 1 - f)),
    y: mix(y, v, f) - Math.sin(angle) * s * 0.42 * Math.min(1, len * Math.min(f, 1 - f)),
    yaw,
    step,
  }
}
function walker(g, i, t) {
  const { x, y, yaw, step } = pedestrian(i, t)
  const co = [0xa94532, 0x30465a, 0x344338, 0xe1c49a, 0x2d2931, 0x905a44, 0x966640][i % 7],
    dark = 0x282531
  const base = y < -89.5 && Math.abs(x) < 13 ? 0.47 : 0.068
  const a = Math.sin(yaw),
    b = Math.cos(yaw),
    bounce = 0.038 * (1 - step * step),
    h = 1 + (i % 4) * 0.023
  const p = (u, d, z) => [x + b * u + a * d, y - a * u + b * d, base + z * h]
  const rod = (u, v, w, c) => g.tube(u, v, w, w * 0.92, c, 0, 5)
  const head = p(0, 0.017, 1.55 + bounce)
  g.ball(head, [0.115, 0.115, 0.144], 0xc89369, 0, 6)
  g.ball(add(head, up, 0.067), [0.127, 0.13, 0.102], 0x33251f, 0, 6)
  g.tube(p(0, 0, 0.73 + bounce), p(0, 0, 1.35 + bounce), 0.206, 0.198, co, 0, 7)
  g.ball(p(0, 0, 1.32 + bounce), [0.21, 0.17, 0.13], co, 0, 6)
  if (i % 3) g.ball(p(0, -0.178, 1.13 + bounce), [0.162, 0.118, 0.218], dark, 0, 5)
  for (let s of [-1, 1]) {
    const stride = step * s,
      ankle = p(
        s * 0.11,
        0.284 * stride,
        0.077 + Math.max(0, -Math.cos((t * (1.15 + (i % 5) * 0.105) + i) * 4.57) * s) * 0.13,
      )
    const knee = p(s * 0.11, 0.095 + 0.124 * stride, 0.45 + bounce * 0.7)
    rod(p(s * 0.106, 0, 0.83 + bounce), knee, 0.094, dark)
    rod(knee, ankle, 0.07, dark)
    g.ball(add(ankle, [a * 0.05, b * 0.05, -0.014]), [0.09, 0.1, 0.059], 0xd4d0bb, 0, 4)
    const elbow = p(s * 0.235, -0.157 * stride, 1.04 + bounce)
    rod(p(s * 0.168, 0, 1.32 + bounce), elbow, 0.082, co)
    rod(elbow, p(0.19 * s, 0.093 - 0.239 * stride, 0.79 + bounce), 0.064, co)
  }
}
function bike(g, i, t) {
  const s = i % 2 ? 1 : -1,
    k = t * (3.42 + i * 0.19),
    x = s * (((k + 34.72 * i + 22) % 142) - 71),
    y = s > 0 ? -69 - i * 0.42 : -63.2 - i * 0.53
  const p = (a, b, c = 0) => [x + s * a, y + c, b + 0.075],
    dark = 0x262831
  const rod = (a, b, r, c = dark) => g.tube(a, b, r, r, c, 0, 4)
  const color = [0x476752, 0xcd7046, 0x363343, 0x64472a, 0xd9b66a][i]
  for (const j of [-1, 1]) {
    const wheel = (a) => p(j * 0.54 + Math.sin(a) * 0.31, 0.32 + Math.cos(a) * 0.31)
    for (let l = 0; l < 16; l++) rod(wheel((l * TAU) / 16), wheel(((l + 1) * TAU) / 16), 0.023)
    const axle = p(j * 0.54, 0.32)
    rod(axle, p(0, 0.32), 0.028)
    rod(axle, p(0.35 * j, 0.82), 0.024)
    const phase = k * 2.9
    const foot = p(0.096 + j * 0.147 * Math.sin(phase), 0.33 + j * 0.15 * Math.cos(phase), j * 0.131)
    const knee = p(0.106, 0.65 + j * 0.08 * Math.cos(phase), j * 0.113)
    rod(foot, knee, 0.065)
    rod(knee, p(-0.185, 0.89, j * 0.082), 0.091)
    rod(p(0.01, 1.34, j * 0.136), p(0.415, 1.01, j * 0.18), 0.069, color)
  }
  rod(p(-0.32, 0.78), p(0.36, 0.78), 0.028)
  rod(p(0.36, 0.76), p(0.4, 1.08), 0.026)
  rod(p(-0.18, 0.82), p(0.01, 1.33), 0.188, color)
  g.ball(p(0.02, 1.33), [0.173, 0.207, 0.143], color)
  g.ball(p(0.135, 1.548), [0.123, 0.113, 0.146], 0xae7e61)
  g.ball(p(0.119, 1.62), [0.146, 0.136, 0.098], dark)
}
export function ringNormal(i) {
  const prev = gates[i - 1]?.slice(1) ?? [49.45, -186, 2],
    next = gates[i + 1]?.slice(1) ?? gates[i].slice(1)
  return norm(sub(next, prev))
}
function ring(g, i, t, active) {
  const o = gates[i].slice(1),
    f = ringNormal(i),
    r = norm(cross(f, up)),
    u = cross(r, f)
  const pt = (a) => add(add(o, r, Math.cos(a) * visualRadius), u, Math.sin(a) * visualRadius)
  for (let j = 0; j < 52; j++) {
    if (!active && j % 3 === 0) continue
    const a = (j / 52) * TAU + t * 0.22,
      c = active ? (j % 13 < 3 ? 0xfff7cb : 0xff6b27) : 0xdac39a
    const w = active ? 0.125 : 0.056
    g.tube(pt(a), pt(a + TAU / 52 + 0.002), w, w, c, 25, 5)
  }
}
function drone(g, cam, time) {
  const { r, u, f } = basis(cam.yaw, cam.pitch, cam.roll)
  const p = (x, y, z) => add(add(add(cam.eye, r, x), u, z), f, y - 0.135)
  g.tube(p(0, -0.115, 0), p(0, 0.1, 0), 0.075, 0.076, 0x20232b, 0, 8)
  g.tube(p(0, -0.085, 0.061), p(0, 0.063, 0.061), 0.05, 0.05, 0xff6119, 25, 8)
  for (let s of [-1, 1])
    for (let k of [-1, 1]) {
      const a = 0.16 * s,
        b = 0.155 * k
      g.tube(p(0, 0, 0), p(a, b, 0), 0.022, 0.018, 0x373941)
      g.tube(p(a, b, -0.025), p(a, b, 0.05), 0.032, 0.032, 0xf25819, 25)
      const d = time * 65 * k * s
      g.tube(
        p(a + Math.sin(d) * 0.116, b + Math.cos(d) * 0.116, 0.05),
        p(a - Math.sin(d) * 0.116, b - Math.cos(d) * 0.116, 0.05),
        0.012,
        0.012,
        0x242327,
      )
    }
}
export function people(t, g = new Mesh(24000)) {
  g.count = 0
  for (let i = 0; i < 24; i++) walker(g, i, t)
  for (let i = 0; i < 5; i++) bike(g, i, t)
  return g.array()
}
export function actors(game, g = new Mesh(4200)) {
  g.count = 0
  const t = game.time
  if (game.mode === 'race') {
    ring(g, game.target, t, true)
    if (game.target + 1 < gates.length) ring(g, game.target + 1, t, false)
  }
  if (game.mode === 'walk') {
    stamps.forEach(([, x, y, z], i) => {
      if (game.found.includes(i)) return
      const c = z - 0.08 + 0.13 * Math.sin(2.8 * t)
      const pt = (j) => [
        x + 0.28 * Math.cos(t + (j * TAU) / 4),
        y + 0.28 * Math.sin(t + (j * TAU) / 4),
        c,
      ]
      for (let j = 0; j < 4; j++) {
        g.tri(pt(j), pt(j + 1), [x, y, c + 0.38], j % 2 ? 0xffb451 : 0xff7432, 25)
        g.tri(pt(j), pt(j + 1), [x, y, c - 0.38], j % 2 ? 0xd44e16 : 0xff7b20, 25)
      }
    })
  }
  if (game.chase && game.isAir) drone(g, game.pose(), t)
  return g.array()
}
