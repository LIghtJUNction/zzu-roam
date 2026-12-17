// Coordinates are [east, north, elevation] in model metres. Yaw is clockwise from north.
export const PI = Math.PI,
  TAU = 2 * PI,
  rad = PI / 180,
  up = [0, 0, 1]
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const mix = (x, y, t) => x + (y - x) * t
export const ease = (t) => {
  t = clamp(t, 0, 1)
  return t * t * (3 - 2 * t)
}
export const add = (p, v, s = 1) => [p[0] + v[0] * s, p[1] + v[1] * s, p[2] + v[2] * s]
export const sub = (a, b) => add(a, b, -1)
export const scale = (v, k) => [v[0] * k, v[1] * k, v[2] * k]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const norm = (v) => scale(v, 1 / (Math.hypot(...v) || 1))
export const distance = (a, b) => Math.hypot(...sub(a, b))
export const turn = (t) => Math.atan2(Math.sin(t), Math.cos(t))
export function basis(yaw, pitch, roll = 0) {
  const f = [Math.sin(yaw) * Math.cos(pitch), Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch)]
  const east = [Math.cos(yaw), -Math.sin(yaw), 0]
  const u = add(scale(cross(east, f), Math.cos(roll)), east, Math.sin(roll))
  return { f, u, r: cross(f, u) }
}
export function project(p, { eye, f, r, u }, kx, ky) {
  const d = sub(p, eye),
    z = dot(d, f)
  return [dot(d, r) / (kx * z), dot(d, u) / (ky * z), z]
}
export function rng(seed) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return mix(a, b, seed / 4294967296)
  }
}
