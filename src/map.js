// Shared landmarks, pedestrian circulation and physical limits for both modes.
import { clamp, TAU, distance } from './math.js'
export const pond = [
  [-28, -132],
  [0, -166.4],
  [28, -132],
  [28, -89.5],
  [-28, -89.5],
]
export const stamps = [
  ['池南', 0, -170, 1.7],
  ['东林荫道', 49.45, -139, 1.7],
  ['旗台', -6, -100, 2.15],
  ['主楼台阶', 0, -7.8, 6.2],
  ['西岸', -30, -126, 1.7],
]
export const gates = [
  ['林间', 49.45, -160, 3.1],
  ['出林', 34, -147, 5.6],
  ['过水', 12, -131, 7],
  ['旗台', -7, -106, 6.5],
  ['广场', -6, -66, 5],
  ['爬升', 0, -27, 17],
  ['楼顶', 19, -12, 39],
  ['转向', 38, -43, 26],
  ['俯冲', 26, -83, 9],
  ['掠水', 13, -122, 4],
  ['归航', 0, -153, 5],
]
export const visualRadius = 3.4
export const trees = [],
  lanterns = [],
  blocks = [],
  poles = []
// Boxes are axis aligned. Round colliders share locations with the rendered props.
function box(x, y, w, d, h, b = 0) {
  blocks.push([x - w / 2, y - d / 2, x + w / 2, y + d / 2, h, b])
}
function pole(x, y, r, h) {
  poles.push([x, y, r, h])
}
box(0, 19.5, 112.4, 48, 32)
box(0, -5.4, 18.5, 2.4, 32, 26.7)
box(0, -5.22, 102, 1.48, 30.5, 26.7)
box(0, -4.86, 11, 1.5, 7)
box(0, -104.5, 11.7, 0.29, 1.67)
for (let s of [-1, 1]) {
  box(53.35 * s, -0.61, 5.6, 6.7, 36.5)
  box(s * 33, -8.8, 33, 6.8, 4.7)
  for (let j = 0; j < 16; j++) box(8.26 * s, -6.8 - 0.7 * j, 0.82, 0.74, 6.52 - 0.32 * j)
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 2; j++) {
      let x = s * (46.32 + j * 6.25),
        y = -179 + i * 8
      if (y === -67) continue
      trees.push([x, y])
      pole(x, y, 0.28, 7)
    }
  for (let i = 0; i < 4; i++) lanterns.push([13.9 * s, -86 + 21 * i, 0])
  for (let j = 0; j < 3; j++) lanterns.push([26.6 * s, -139.6 + 19 * j, 0])
  lanterns.push([11.06 * s, -105.2, 0.46])
  for (let x = 2.5; x < 49; x += 3.45) {
    box(x * s, -59.67, 1.72, 0.44, 0.59)
    pole(x * s + 1.55 * s, -59.67, 0.14, 0.81)
  }
}
for (let [x, y, z] of lanterns) {
  pole(x, y, 0.24, 7 + z)
  box(x, y, 2.04, 0.4, 4.55 + z, 2.5 + z)
  box(x, y, 1.84, 1.65, 7.4 + z, 5.5 + z)
}
for (let i = -1; i <= 1; i++) pole(i * 3.79, -102.2, 0.16, i ? 23.4 : 24.6)
box(2.1, -102.2, 4.25, 1, 24.5, 20.4)
export function terrace(x, y) {
  return (
    (Math.abs(x) < 13.6 && y >= -108.55 && y < -88.5) ||
    (Math.abs(x) < 20.1 && y >= -96.8 && y < -88.5)
  )
}
export function pool(x, y, margin = 0) {
  return (
    Math.abs(x) < 28 + margin &&
    y < -89.5 + margin &&
    y > -166.4 + (Math.abs(x) * 34.4) / 28 - 1.59 * margin &&
    !terrace(x, y)
  )
}
export function floor(x, y) {
  if (Math.abs(x) < 7.88 && y > -17.68 && y < -3) return clamp(0.19 + (y + 17.32) * 0.457, 0.12, 5.17)
  if (terrace(x, y)) return Math.abs(x) < 5.8 && Math.abs(y + 101.8) < 2.62 ? 0.86 : 0.46
  if (pool(x, y)) return 0.118
  return 0.062
}
export function valid([x, y, z], air = true) {
  const r = air ? 0.24 : 0.32,
    foot = z - (air ? r : 1.61),
    head = z + (air ? r : 0.14)
  if (Math.abs(x) > 57.6 || y < -196 || y > (air ? 45 : -4.7) || z > 92 || foot < floor(x, y) - 0.02)
    return false
  if (!air && pool(x, y, 0.55)) return false
  if (air && pool(x, y, 0.38) && !pool(x, y, -0.45) && foot < 0.54) return false
  if (air && terrace(x, y) && foot < 0.57 && (Math.abs(Math.abs(x) - 13.4) < 0.52 || y < -108))
    return false
  for (const [x0, y0, x1, y1, h, b] of blocks)
    if (x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r && foot < h && head > b) return false
  for (const [cx, cy, s, h] of poles)
    if (foot < h && (x - cx) ** 2 + (y - cy) ** 2 < (s + r) ** 2) return false
  return true
}
export function findLanding(x, y) {
  for (let ring = 0; ring < 42; ring++) {
    for (let i = 0; i <= ring * 6; i++) {
      const a = (i * TAU) / (ring * 6 + 1),
        px = x + ring * Math.sin(a),
        py = y + ring * Math.cos(a)
      const p = [px, py, floor(px, py) + 1.64]
      if (valid(p, false)) return p
    }
  }
  return [0, -170, 1.7]
}
export function region([x, y, z]) {
  if (z > 33) return '云端'
  if (y > -21) return '主楼'
  if (Math.abs(x) > 42) return '林荫道'
  if (terrace(x, y)) return '旗台'
  if (y > -89) return '中央广场'
  if (y < -166) return '池南'
  return pool(x, y) ? '镜池' : x < 0 ? '镜池西岸' : '镜池东岸'
}
export function nearGate(i, p) {
  const [label, x, y, z] = gates[i]
  return distance(p, [x, y, z]) <= visualRadius
}
