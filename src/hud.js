import { TAU, clamp, project } from './math.js'
import { gates, stamps, pond, region } from './map.js'
const $ = (id) => document.getElementById(id)
const colors = { focus: '#ff8743', dim: '#ffe7b5' }
export function minis(game, p) {
  const m = $('map'),
    g = m.getContext('2d')
  g.setTransform(2, 0, 0, 2, 0, 0)
  const point = ([x, y]) => [69 + x * 0.53, 69 - (y + 83) * 0.53]
  function poly(v, c, fill = false, width = 1) {
    g.beginPath()
    for (let a of v) g.lineTo(...a)
    if (fill) {
      g.closePath()
      g.fillStyle = c
      g.fill()
    } else {
      g.lineWidth = width
      g.strokeStyle = c
      g.stroke()
    }
  }
  function dot(v, r, c) {
    g.beginPath()
    g.arc(...v, r, 0, TAU)
    g.fillStyle = c
    g.fill()
  }
  g.clearRect(0, 0, 138, 138)
  dot([69, 69], 68, '#191a21bf')
  g.save()
  g.clip()
  for (let x of [-50, -30, 30, 50])
    poly(
      [
        [x, -190],
        [x, 0],
      ].map(point),
      '#ffffff32',
      false,
      3,
    )
  for (let y of [-67, -90])
    poly(
      [
        [-65, y],
        [65, y],
      ].map(point),
      '#ffffff44',
      false,
      4,
    )
  poly(pond.map(point), '#82b3c9', true)
  poly(
    [
      [-55, -4],
      [55, -4],
      [55, 38],
      [-55, 38],
    ].map(point),
    '#c0aea2',
    true,
  )
  poly(
    [
      [-13, -108],
      [13, -108],
      [13, -89],
      [-13, -89],
    ].map(point),
    '#776c66',
    true,
  )
  if (game.mode === 'race') {
    const path = gates.slice(game.target).map(([, x, y]) => point([x, y]))
    poly(path, '#ffce8bb0')
    for (const x of path) dot(x, 1.7, colors.dim)
    dot(path[0], 3.3, colors.focus)
  }
  if (game.mode === 'walk')
    for (let [i, [name, x, y]] of stamps.entries())
      dot(
        point([x, y]),
        game.found.includes(i) ? 1.7 : 2.9,
        game.found.includes(i) ? '#ffffffaa' : colors.focus,
      )
  g.restore()
  g.font = 'bold 10px sans-serif'
  g.fillStyle = '#ffece2'
  g.fillText('N', 11, 66)
  const [x, y] = point(p.eye)
  g.save()
  g.translate(x, y)
  g.rotate(Math.atan2(p.f[0], p.f[1]))
  poly(
    [
      [0, 0],
      [-11, -19],
      [11, -19],
    ],
    '#fff7d842',
    true,
  )
  g.shadowColor = '#191416'
  g.shadowBlur = 5
  poly(
    [
      [0, -8],
      [5, 6],
      [0, 3],
      [-5, 6],
    ],
    '#fff',
    true,
  )
  g.restore()
}
export function timer(t) {
  const cs = Math.round(t * 100)
  return Math.floor(cs / 6000) + ':' + ((cs % 6000) / 100).toFixed(2).padStart(5, '0')
}
function text(el, s) {
  if (el.textContent !== s) el.textContent = s
}
export function hud(game, cam) {
  const mode = game.mode,
    walking = mode === 'walk',
    replay = mode === 'replay',
    race = mode === 'race'
  const wp = game.waypoint()
  text($('place'), region(game.eye))
  text(
    $('objective'),
    walking
      ? '地标 ' + game.found.length + ' / ' + stamps.length
      : race
        ? game.target + 1 + ' / ' + gates.length + ' · ' + timer(game.clock)
        : replay
          ? '特技航线 · ' + game.clock.toFixed(1) + ' s'
          : '自由飞行',
  )
  if (game.isAir) {
    const v = Math.hypot(...game.v) * 3.6
    text(
      $('telemetry'),
      '↑ ' + game.eye[2].toFixed(1) + ' m' + (replay ? '' : '　' + v.toFixed(0) + ' km/h'),
    )
  }
  if (replay) $('progress').style.width = (game.clock / 32) * 100 + '%'
  $('target').hidden = !wp
  if (wp) {
    const [x, y, d] = project(wp.p, cam, cam.kx, cam.ky)
    const w = innerWidth,
      h = innerHeight,
      dir = d < 0 ? -1 : 1
    const visible = d > 0.1 && Math.abs(x) < 0.79 && Math.abs(y) < 0.64
    const angle = Math.atan2(
      Number.isFinite(x) ? (x || 0.001) * dir * w : 1,
      Number.isFinite(y) ? y * dir * h : 0,
    )
    const u = visible ? 0.5 + x * 0.5 : 0.5 + Math.sin(angle) * 0.36
    const v = visible ? 0.5 - y * 0.5 : 0.5 - Math.cos(angle) * 0.298
    const t = $('target')
    t.style.left = clamp(u * w, 58, w - 58) + 'px'
    t.style.top = clamp(v * h - (visible ? 49 : 0), Math.min(120, h * 0.3), h - 58) + 'px'
    $('pin').textContent = visible ? '' : '▲'
    $('pin').style.transform = 'rotate(' + angle + 'rad)'
    text($('distance'), wp.name + '　' + Math.round(wp.d) + ' m')
  }
  minis(game, cam)
}
