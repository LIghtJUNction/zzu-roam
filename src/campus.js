// The three nested portals, alternating loggias, towers, and 32 stairs
// share their dimensions with the winter fly-through model.
import { Mesh, rgb } from './mesh.js'
import { pond, trees, lanterns } from './map.js'
import { rng, TAU, add, norm, scale, sub, up } from './math.js'
const shell = 0xd7c9b7,
  rose = 0xc58f7d,
  trim = 0xe3dacf,
  metal = 0x536064,
  stone = 0xb8afa4
const GLASS = 4,
  PAVING = 1,
  FLAG = 11,
  LEAF = 15
function hall(g) {
  const box = g.box.bind(g),
    r = g.r
  function glass(x, y, z, w, h, n, k) {
    box(x, y, z, w, 0.09, h, 0x5e7880, GLASS)
    for (let j = 0; j <= n; j++) box(x - w / 2 + (w * j) / n, y - 0.09, z, 0.1, 0.13, h, trim)
    for (let i = 0; i <= k; i++) box(x, y - 0.1, z + (h * i) / k, w, 0.15, 0.107, trim)
    for (let i = 0; i < n; i++)
      if (r() > 0.45)
        box(
          x - w / 2 + (w * (i + 0.5)) / n,
          y - 0.062,
          z,
          w / n - 0.1,
          0.02,
          h * r(0.12, 0.85),
          0x8b918e,
        )
  }
  box(0, 21, 0, 110, 44, 28.2, shell, 13)
  box(0, 21.2, 27.8, 111, 43.7, 1.4, shell, 13)
  box(0, 22, 29, 104, 40, 1.7, 0x89989b, 12)
  for (const s of [-1, 1]) {
    const C = s * 31.5
    box(C, -1.18, 0, 36, 0.48, 23.55, 0x6a615d)
    for (const x of [13.1, 50]) box(x * s, -1.82, 0, 3.5, 3.15, 27.3, shell, 13)
    for (const a of [16.3, 46.35]) {
      box(s * a, -1.86, 0, 3.3, 1.1, 23.6, shell, 13)
      for (let j = 0; j < 4; j++)
        glass(s * a, -2.51, j ? 5.35 + j * 3.53 : 0.65, 2.04, j ? 2.48 : 6.8, 3, j ? 2 : 5)
    }
    for (let j = 0; j < 5; j++) {
      let x = C + (j - 2) * 6.92
      box(x, -2.72, 0, 0.94, 3.08, 20.64, rose, 13)
      box(x, -3.2, 0.05, 1.05, 2.18, 0.52, stone)
      if (j === 4) continue
      x += 3.46
      glass(x, -1.69, 0.47, 5.97, 6.88, 5, 4)
      for (let k = 0; k < 3; k++) {
        let z = 8.79 + k * 3.59
        glass(x, -2.66, z, 6.08, 2.72, 6, 2)
        box(x, -2.82, z, 6.21, 0.39, 0.095, 0xe7dfd3)
        box(x, -2.83, z + 2.68, 6.21, 0.36, 0.085, 0x83736c)
        for (let i = -2; i <= 2; i++) box(x + i, -2.82, z, 0.037, 0.105, 2.68, 0x736659)
        for (let l of [-1, 1]) {
          box(x + l * 2.43, -2.94, z + 0.24, 0.72, 0.48, 0.55, shell)
          box(x + l * 2.43, -3.21, z + 0.34, 0.49, 0.08, 0.31, metal)
        }
      }
    }
    for (let k = 0; k < 4; k++) {
      box(C, -2.85, 7.64 + k * 3.59, 28.55, 2.86, 1.16, rose, 13)
      box(C, -4.26, 7.64 + k * 3.59, 28.6, 0.26, 0.095, 0x844c3f)
    }
    glass(C, -1.54, 20.48, 28.1, 2.58, 39, 2)
    box(C, -2.54, 23.44, 35, 2.11, 4.51, shell, 13)
    for (let j = -7; j <= 7; j++) {
      const x = C + 2.16 * j
      box(x, -3.65, 25.05, 0.69, 0.1, 1.06, metal)
      for (let v = 0; v < 3; v++) box(x, -3.74, 25 + v * 0.37, 0.78, 0.23, 0.112, trim)
    }
    const tx = 53.35 * s
    box(tx, -0.77, 0, 5.3, 6.1, 30.92, shell, 13)
    for (let j = 0; j < 7; j++) glass(tx, -3.91, 1.45 + 3.77 * j, 3.05, 1.19, 4, 2)
    box(tx, -0.61, 30.88, 4.95, 5.06, 5.43, 0x778f97, 4)
    for (let j = 0; j <= 3; j++) {
      box(tx, -0.61, 30.89 + j * 1.79, 5.27, 5.39, 0.18, metal)
      for (let u of [-1, 1]) {
        box(tx - 2.5 + j * 1.665, -0.61 + u * 2.59, 30.92, 0.22, 0.22, 5.34, metal)
        box(tx + u * 2.55, -3.18 + j * 1.7, 30.92, 0.2, 0.2, 5.34, metal)
      }
    }
    glass(9 * s, -1.6, 0, 4.55, 25.1, 4, 9)
    for (let j = 1; j <= 6; j++) box(s * 9.25, -1.79, 3.84 * j, 4.8, 0.43, 0.59, metal)
    for (let j = 0; j < 7; j++)
      for (let k = 0; k < 10; k++) {
        box(s * 55.1, 3.85 + k * 3.96, j * 3.72 + 0.97, 0.28, 2.6, 2.05, 0x617577, 4)
        box(s * 33 + (k - 5) * 3.6, 43.03, j * 3.72 + 0.97, 2.6, 0.28, 2.05, 0x617577, 4)
      }
    box(s * 33, -8.7, 0, 32.3, 4.6, 1.54, 0x49532f, 15)
    for (let i = 0; i < 36; i++)
      g.ball(
        [s * 33 + r(-15.5, 15.5), r(-10, -7), 1.42],
        [1.25, 1, 0.63],
        rgb(0x53653a, r(0.83, 1.25)),
        15,
        6,
        0.17,
      )
    for (let i = 0; i < 7; i++)
      g.ball(
        [s * 33 + (i - 3) * 4.74, -7.8, 2.48],
        [1.67, 1.72, 2.5],
        rgb(0x405635, r(0.8, 1.13)),
        15,
        8,
        0.18,
      )
  }
  box(0, -1.71, 0, 14.01, 1.38, 27.8, rose, 13)
  glass(0, -2.75, 5.11, 10.79, 9.24, 9, 5)
  box(0, -3.08, 5.1, 3.4, 0.32, 2.48, metal, 4)
  for (let i = -1; i <= 1; i++) box(i * 1.6, -3.28, 5.1, 0.103, 0.12, 2.4, trim)
  for (let i = 0; i < 3; i++) {
    const w = 5.53 + 0.36 * i,
      h = 14.32 + 0.39 * i
    for (let s of [-1, 1]) box(s * w, -3.41 + 0.26 * i, 0, 0.385, 2.2, h, rose, 13)
    box(0, -3.41 + 0.26 * i, h, 2 * w + 0.36, 2.2, 0.415, rose, 13)
  }
  g.tube([0, -2.4, 20.31], [0, -2.7, 20.31], 1.92, 1.88, 0x654a32, 3, 48)
  g.face([-1.98, -2.72, 22.29], [3.96, 0, 0], [0, 0, -3.96], 0xffffff, 10)
  box(0, -4.8, 0.02, 16.9, 3.1, 5.13, rose, 13)
  for (let j = 0; j < 32; j++)
    box(0, -6.47 - 0.35 * j, 0, 15.73, 0.357, 5.15 - j * 0.16, rgb(rose, r(0.93, 1.015)), 13)
  for (let s of [-1, 1]) {
    for (let i = 0; i < 16; i++)
      box(8.26 * s, -6.8 - 0.7 * i, 0, 0.8, 0.74, 5.62 - 0.32 * i, rose, 13)
    for (let j = 0; j < 11; j++)
      g.ball([s * 8.26, -6.51 - 1.06 * j, 6.26 - 0.48 * j], [0.4, 0.41, 0.29], 0x44552c, 15)
    g.tube([s * 8.5, -6.55, 6.4], [s * 8.5, -17.5, 1.31], 0.063, 0.063, metal, 3)
  }
  for (let k = 0; k < 2; k++) {
    const a = k ? 9.23 : 50.72,
      y = k ? -6.47 : -5.52,
      z = k ? 27.32 : 27.13
    box(0, y + 4.82, z - 0.35, 2 * a, 9.6, 0.39, metal)
    g.face([-a, y, z], [2 * a, 0, 0], [0, 8, k ? 4.95 : 3.32], 0x798990, 12)
    for (let i = 0; i < 3; i++) box(0, y + 0.1, z - 0.29 + i * 0.19, 2 * a, 0.43, 0.12, metal)
    if (k)
      for (let i = -4; i < 4; i++)
        g.face([i * 1.67, y + 4.8, z + 3.44], [1.1, 0, 0], [0.27, 2.9, 1.79], 0x48575a)
  }
  for (let i = 0; i < 16; i++)
    box(r(-48, 48), r(5, 35), 30.6, r(1, 4), r(1, 3), r(0.45, 1.5), metal, 13)
}
function lamp(g, x, y, z) {
  const p = (h) => [x, y, z + h]
  g.tube(p(0), p(6.24), 0.138, 0.075, 0x803f32, 0, 9)
  for (const s of [-1, 1]) {
    g.box(x + 0.65 * s, y, z + 2.64, 0.72, 0.11, 1.64, 0xbd3536)
    const l = x + 0.65 * s - 0.36,
      v = s < 0 ? 0 : 0.5
    for (const sign of [-1, 1]) {
      const d = y + 0.061 * sign
      g.quad(
        [l, d, z + 4.28],
        [l + 0.72, d, z + 4.28],
        [l + 0.72, d, z + 2.64],
        [l, d, z + 2.64],
        0xffffff,
        9,
        v,
        0,
        v + 0.5,
        1,
      )
    }
  }
  for (let i = 0; i < 7; i++) {
    let a = (i * TAU) / 6,
      rad = i === 6 ? 0 : 0.86,
      h = i === 6 ? 7.15 : 6.45
    let pt = [x + rad * Math.cos(a), y + rad * Math.sin(a), z + h]
    g.tube(p(5.58), add(pt, up, -0.36), 0.06, 0.04, metal, 3, 5)
    g.tube(add(pt, up, -0.36), add(pt, up, -0.14), 0.068, 0.2, metal, 3, 6)
    g.ball(pt, [0.18, 0.18, 0.285], 0xffe2ad, 6, 6)
  }
}
function court(g) {
  const box = g.box.bind(g),
    r = g.r
  box(0, 0, -1, 1120, 1160, 0.99, 0xb79b5d, 7)
  box(0, -23.2, -0.005, 116, 62.8, 0.052, 0xcfc1af, 8)
  box(0, -72, -0.005, 116, 34.94, 0.058, 0xa0998d, 1)
  box(0, -67, 0.055, 151, 11, 0.01, 0x787674, 14)
  for (const s of [-1, 1]) {
    box(0, -67 + s * 5.38, 0.065, 151, 0.21, 0.014, trim)
    box(s * 50.9, -136, -0.004, 13.8, 264, 0.031, 0x90847b, PAVING)
    box(s * 30.2, -175, -0.002, 3.35, 171, 0.042, 0xaa9689, PAVING)
    for (const y of [-141, -104, -92]) box(s * 37.89, y, 0, 12.24, 2.85, 0.047, 0xae9281, 1)
    const a = [0, -166.4, 0],
      b = [s * 28, -132, 0],
      v = scale(norm([s * 34.4, -28, 0]), 1.88)
    g.post(add(a, v), add(b, v), 3.4, 0.045, 0xb9a497, 1)
    for (let x = 2.5; x < 49; x += 3.45) {
      box(s * x, -59.67, 0.05, 1.72, 0.44, 0.54, stone, 13)
      g.tube([s * (x + 1.55), -59.67, 0.05], [s * (x + 1.55), -59.67, 0.82], 0.107, 0.075, metal)
    }
  }
  box(0, -225, 0, 3, 117, 0.047, 0xba9787, 1)
  for (let [x, y] of trees) {
    box(x, y, 0.025, 2.62, 2.62, 0.15, stone, 13)
    box(x, y, 0.17, 2.36, 2.36, 0.032, 0x91522c, 15)
    for (let i = 0; i < 32; i++) {
      const a = (i * TAU) / 32,
        xx = x + Math.cos(a),
        yy = y + Math.sin(a)
      g.ball([xx, yy, 0.259], [0.14, 0.13, 0.099], 0x5a682e, 15, 4)
      g.ball([xx, yy, 0.348], [0.067, 0.074, 0.059], i % 3 ? 0xffb327 : 0xc55b1f, 0, 4)
    }
  }
  function wall(a, b) {
    const len = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 2.1),
      v = scale(sub(b, a), 1 / len)
    g.post(a, b, 0.47, 0.41, 0x8b8074, 13)
    for (let j = 0; j < len; j++)
      g.post(
        add(add(a, v, j), up, 0.41),
        add(add(a, v, j + 0.99), up, 0.41),
        0.56,
        0.104,
        rgb(stone, r(0.87, 1.08)),
        13,
      )
  }
  const rim = pond.map((p) => [...p, 0])
  rim.forEach((p, i) => wall(p, rim[(i + 1) % rim.length]))
  box(0, -98.5, 0, 27.1, 20, 0.41, stone, 13)
  box(0, -98.4, 0.395, 26.97, 19.9, 0.066, 0xb5aba3, 8)
  box(0, -93.1, 0, 40, 8.37, 0.408, stone, 13)
  for (let s of [-1, 1]) {
    wall([s * 13.41, -108.5, 0], [s * 13.41, -96.73, 0])
    wall([s * 13.41, -96.73, 0], [s * 20.13, -96.73, 0])
    wall([s * 20.13, -96.73, 0], [s * 20.13, -89.5, 0])
  }
  wall([-13.43, -108.44, 0], [13.43, -108.44, 0])
  for (let j = 0; j < 3; j++)
    box(0, -101.8, 0.45 + j * 0.13, 11.73 - j * 0.43, 5.23 - j * 0.39, 0.136, 0xf2eadc)
  for (let j = -5; j <= 5; j++) {
    const x = j * 1.104
    box(x, -104.5, 0.46, 0.19, 0.21, 1.12, trim)
    g.ball([x, -104.5, 1.64], [0.13, 0.13, 0.13], trim)
    if (j < 5) {
      box(x + 0.552, -104.5, 0.48, 1.09, 0.136, 0.23, trim)
      box(x + 0.552, -104.5, 1.24, 1.09, 0.132, 0.104, trim)
      for (let k = 1; k < 5; k++) box(x + 0.219 * k, -104.5, 0.695, 0.072, 0.076, 0.54, trim)
    }
  }
  for (let s = -1; s <= 1; s++) {
    let h = s ? 23.11 : 24.27,
      x = 3.79 * s
    g.tube([x, -102.2, 0.8], [x, -102.2, h], 0.137, 0.07, 0xc3c6c6, 3, 12)
    g.ball([x, -102.2, h + 0.1], [0.16, 0.16, 0.16], 0xe8b743, 3)
  }
  for (let j = 0; j < 30; j++)
    for (let k = 0; k < 12; k++) {
      const p = (a, b) => [0.08 + a * 0.14, -102.21, 24.13 - (b * 2.8) / 12]
      g.quad(
        p(j, k),
        p(j + 1, k),
        p(j + 1, k + 1),
        p(j, k + 1),
        0xcf1c23,
        FLAG,
        j / 30,
        k / 12,
        (j + 1) / 30,
        (k + 1) / 12,
      )
    }
  for (let coords of lanterns) lamp(g, ...coords)
}
// Smaller groves and a low polygon skyline take the place of the distant film meshes.
function backdrop(g) {
  const r = g.r
  for (let i = 0; i < 68; i++) {
    const a = (i * TAU) / 68,
      x = r(167, 300) * Math.cos(a),
      y = r(235, 326) * Math.sin(a) - 76
    const h = r(13, 57),
      w = r(16, 36)
    g.box(x, y, 0, w, 23, h, rgb(0xada3a1, r(0.78, 1.11)), 22)
    g.box(x, y, h, w * 0.7, 17, r(1, 3), 0x878f8d)
  }
  for (let k = 0; k < 200; k++) {
    const a = (TAU * k) / 200,
      x = Math.cos(a) * r(70, 112),
      y = -91 + Math.sin(a) * r(172, 190),
      h = r(10, 22)
    g.ball(
      [x, y, h * 0.45],
      [r(5, 10), r(5, 10), h * 0.57],
      rgb(k % 5 ? 0x414e3a : 0x9b542e, r(0.64, 1.25)),
      LEAF,
      7,
      0.16,
    )
  }
}
// Interleaved alpha-tested sprays give the outer canopy a porous silhouette.
function spray(g, p, r, tint, random) {
  const theta = random(0, TAU)
  for (let j = 0; j < 3; j++) {
    const a = theta + (j * TAU) / 3
    const x = [Math.cos(a) * r, Math.sin(a) * r, 0]
    const v = [-Math.sin(a) * r * 0.62, Math.cos(a) * r * 0.62, r * 0.92]
    const base = add(p, v, -0.69),
      end = add(p, v, 1.31)
    g.quad(sub(end, x), add(end, x), add(base, x), sub(base, x), tint, 18)
  }
}
function forest(g) {
  const extra = rng(881)

  const rand = g.r,
    shades = [0xc87623, 0xe6a238, 0xe8ac45, 0xb55025, 0xbe5a27, 0xf6bc42, 0x6d793c]
  for (let s of [-1, 1])
    for (let j = 0; j < 48; j++) {
      const x = rand(62.5, 70) * s,
        y = -207 + j * 5.7,
        h = rand(8, 17)
      g.tube([x, y, 0], [x, y, h * 0.63], 0.49, 0.2, 0x4b4238, 0, 5)
      for (let i = 0; i < 3; i++)
        g.ball(
          [x + rand(-2, 2), y + rand(-2, 2), h * 0.7 + rand(-2, 2)],
          [4.4, 4.7, h * 0.34],
          rgb(j % 6 ? 0x475436 : 0xc58437, rand(0.8, 1.27)),
          LEAF,
          6,
          0.2,
        )
    }
  for (let [x, y] of trees) {
    const tint = shades[Math.floor(rand(0, shades.length))],
      bare = rand() < 0.21,
      h = rand(6.95, 10)
    g.tube([x, y, 0], [x, y, 1.46], 0.248, 0.18, 0xf3e6d1, 23, 10)
    g.tube([x, y, 1.46], [x + 0.09, y, h * 0.75], 0.19, 0.081, 0x594035, 23, 10)
    for (let k = 0; k < 6; k++) {
      const theta = k * 2.4 + rand(-0.43, 0.43),
        a = [x, y, rand(2.5, 3.9)]
      const d = [Math.cos(theta), Math.sin(theta), 0]
      let b = add([x, y, rand(4, 4.9)], d, rand(0.65, 1.3)),
        c = add([x, y, rand(0.72, 0.97) * h], d, rand(1.35, 2.44))
      g.tube(a, b, 0.121, 0.078, 0x533728, 23, 6)
      g.tube(b, c, 0.078, 0.02, 0x463828, 23, 5)
      for (let j of [-1, 1]) {
        const end = add(add(c, [-d[1] * j, d[0] * j, 0], rand(0.7, 1.45)), up, rand(-0.5, 1.44))
        g.tube(add(b, sub(c, b), 0.5), end, 0.043, 0.008, 0x664943, 0, 3)
        for (let l = 0; l < 4; l++) {
          const tip = add(end, [extra(-0.63, 0.63), extra(-0.65, 0.65), extra(0.19, 1.42)])
          g.tube(add(b, sub(end, b), 0.78), tip, 0.023, 0.003, 0x50382a, 0, 3)
        }
        if (!bare) {
          const radius = rand(0.87, 1.62)
          rand()
          rand()
          spray(g, end, radius, rgb(tint, rand(0.88, 1.27)), extra)
        }
      }
      if (!bare) g.ball(c, [1.44, 1.54, 1.34], rgb(tint, rand(0.76, 1.12)), 15, 6, 0.23)
    }
    for (let i = 0; i < 26; i++) {
      let p = [x + rand(-2.9, 2.9), y + rand(-3.5, 3.5), 0.037]
      if (Math.abs(p[0] - x) < 1.3 && Math.abs(p[1] - y) < 1.3) p[2] = 0.206
      g.tri(
        p,
        add(p, [rand(-0.15, 0.15), 0.09, 0.009]),
        add(p, [0.08, -0.06, 0.005]),
        rgb(tint, rand(0.6, 1.19)),
      )
    }
  }
}
export function campus() {
  const g = new Mesh(695000)
  hall(g)
  court(g)
  forest(g)
  backdrop(g)
  return g.array()
}
export function water() {
  const g = new Mesh(),
    v = pond.map((p) => [...p, 0.118])
  g.tri(v[0], v[1], v[2], 0xffffff, 2)
  g.quad(v[0], v[2], v[3], v[4], 0xffffff, 2)
  return g.array()
}
