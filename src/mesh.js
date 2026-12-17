import { TAU, add, scale, norm, cross, sub, up, rng } from './math.js'
// Packed triangles: position, normal, albedo, material, two local coordinates.
export const X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = up
export function rgb(hex, k = 1) {
  return [hex >> 16, (hex >> 8) & 255, hex & 255].map((x) => (x * k) / 255)
}
const color = (v) => (typeof v === 'number' ? rgb(v) : v)
export class Mesh {
  constructor(size = 1024) {
    this.data = new Float32Array(size * 12)
    this.count = 0
    this.r = rng(17892)
  }
  vert(p, n, c, m, u = 0, v = 0) {
    const i = this.count++ * 12
    if (i >= this.data.length) {
      const b = new Float32Array(this.data.length * 2)
      b.set(this.data)
      this.data = b
    }
    const a = this.data
    a.set(p, i)
    a.set(n, i + 3)
    a.set(c, i + 6)
    a[i + 9] = m
    a[i + 10] = u
    a[i + 11] = v
  }
  tri(a, b, c, t, m = 0) {
    const n = norm(cross(sub(b, a), sub(c, a))),
      co = color(t)
    this.vert(a, n, co, m)
    this.vert(b, n, co, m, 1)
    this.vert(c, n, co, m, 0, 1)
  }
  quad(a, b, c, d, t, m = 0, u = 0, v = 0, w = 1, h = 1) {
    const n = norm(cross(sub(b, a), sub(c, a))),
      co = color(t)
    this.vert(a, n, co, m, u, v)
    this.vert(b, n, co, m, w, v)
    this.vert(c, n, co, m, w, h)
    this.vert(c, n, co, m, w, h)
    this.vert(d, n, co, m, u, h)
    this.vert(a, n, co, m, u, v)
  }
  face(o, x, y, t, m = 0) {
    this.quad(o, add(o, x), add(add(o, x), y), add(o, y), t, m)
  }
  box(x, y, z, w, d, h, t, m = 0) {
    const a = [x - w / 2, y - d / 2, z],
      b = [w, 0, 0],
      c = [0, d, 0],
      e = [0, 0, h]
    this.face(a, b, e, t, m)
    this.face(add(a, c), e, b, t, m)
    this.face(a, e, c, t, m)
    this.face(add(a, b), c, e, t, m)
    this.face(add(a, e), b, c, t, m)
    this.face(a, c, b, t, m)
  }
  post(a, b, w, h, t, m = 0) {
    const v = scale(norm(cross(Z, sub(b, a))), w * 0.5)
    const f = add(a, v, -1),
      g = add(b, v, -1),
      u = add(b, v),
      l = add(a, v),
      z = [0, 0, h]
    this.quad(add(f, z), add(g, z), add(u, z), add(l, z), t, m)
    for (const [p, q] of [
      [f, g],
      [g, u],
      [u, l],
      [l, f],
    ])
      this.face(p, sub(q, p), z, t, m)
  }
  tube(a, b, r, s, t, m = 0, k = 7) {
    const dir = norm(sub(b, a)),
      u = norm(cross(dir, Math.abs(dir[2]) > 0.92 ? Y : Z)),
      v = cross(dir, u)
    let last = u
    for (let i = 1; i <= k; i++) {
      const ang = (i * TAU) / k,
        next = add(scale(u, Math.cos(ang)), v, Math.sin(ang))
      this.quad(add(a, last, r), add(a, next, r), add(b, next, s), add(b, last, s), t, m)
      last = next
    }
  }
  // Two offset latitude rings, with optional jitter for foliage.
  ball(o, sz, t, m = 0, k = 7, j = 0) {
    const rings = [[], []],
      a = add(o, Z, sz[2]),
      b = add(o, Z, -sz[2])
    for (let z = 0; z < 2; z++)
      for (let i = 0; i < k; i++) {
        const angle = ((i + z * 0.48) * TAU) / k,
          w = 0.88 + (j ? this.r(-j, j) : 0)
        rings[z].push(
          add(o, [
            sz[0] * Math.cos(angle) * w,
            sz[1] * Math.sin(angle) * w,
            sz[2] * ((z - 0.5) * 0.88 + (j ? this.r(-j, j) : 0)),
          ]),
        )
      }
    for (let i = 0; i < k; i++) {
      const n = (i + 1) % k,
        l = rings[0],
        h = rings[1]
      this.tri(a, h[i], h[n], t, m)
      this.tri(l[i], l[n], h[i], t, m)
      this.tri(l[n], h[n], h[i], t, m)
      this.tri(b, l[n], l[i], t, m)
    }
  }
  array() {
    return this.data.subarray(0, this.count * 12)
  }
}
