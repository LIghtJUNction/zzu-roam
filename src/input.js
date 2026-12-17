import { clamp } from './math.js'
export function controls(game, commands) {
  const held = new Set(),
    fingers = new Map()
  const pad = document.querySelector('#pad'),
    stick = document.querySelector('#stick'),
    world = document.querySelector('#scene')
  let joy = null,
    drag = null,
    dx = 0,
    dy = 0,
    prevX = 0,
    prevY = 0
  function center() {
    joy = null
    dx = dy = 0
    stick.style.transform = ''
  }
  function reset() {
    held.clear()
    drag = null
    center()
    for (const { btn } of fingers.values()) btn.classList.remove('held')
    fingers.clear()
  }
  function press(code) {
    if (code === 'Space' && game.mode === 'walk') game.leap()
    else commands[code]?.()
  }
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT') return
    const code = e.code
    if (e.target.tagName === 'BUTTON' && e.key === 'Enter') return
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(code))
      e.preventDefault()
    if (e.repeat) return
    held.add(code)
    press(code)
  }
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', (e) => held.delete(e.code))
  window.addEventListener('blur', reset)
  function move(e) {
    const r = pad.getBoundingClientRect()
    let u = e.clientX - r.x - r.width / 2,
      v = e.clientY - r.y - r.height / 2
    const factor = Math.max(r.width * 0.32, Math.hypot(u, v))
    dx = u / factor
    dy = -v / factor
    stick.style.transform = 'translate(' + dx * 37 + 'px,' + -dy * 37 + 'px)'
  }
  pad.onpointerdown = (e) => {
    if (joy === null) {
      joy = e.pointerId
      pad.setPointerCapture(joy)
      move(e)
    }
  }
  pad.onpointermove = (e) => {
    if (joy === e.pointerId) move(e)
  }
  pad.onlostpointercapture =
    pad.onpointercancel =
    pad.onpointerup =
      (e) => {
        if (joy === e.pointerId) center()
      }
  for (const btn of document.querySelectorAll('[data-key]')) {
    btn.onpointerdown = (e) => {
      const code = btn.dataset.key
      fingers.set(e.pointerId, { code, btn })
      btn.setPointerCapture(e.pointerId)
      btn.classList.add('held')
      press(code)
    }
    btn.onlostpointercapture =
      btn.onpointerup =
      btn.onpointercancel =
        (e) => {
          fingers.delete(e.pointerId)
          btn.classList.remove('held')
        }
  }
  world.oncontextmenu = (e) => e.preventDefault()
  world.onpointerdown = (e) => {
    if (!game.active || drag !== null) return
    drag = e.pointerId
    prevX = e.clientX
    prevY = e.clientY
    world.setPointerCapture(drag)
  }
  world.onpointermove = (e) => {
    if (drag !== e.pointerId) return
    const k = e.pointerType === 'mouse' ? 0.0046 : 0.0063
    game.look((e.clientX - prevX) * k, (prevY - e.clientY) * k)
    prevX = e.clientX
    prevY = e.clientY
  }
  world.onlostpointercapture =
    world.onpointercancel =
    world.onpointerup =
      (e) => {
        if (e.pointerId === drag) drag = null
      }
  const down = (code) => Number(held.has(code) || [...fingers.values()].some((v) => v.code === code))
  const axis = (a, b, v = 0) => clamp(down(a) - down(b) + v, -1, 1)
  return {
    reset,
    read: () => ({
      x: axis('KeyD', 'KeyA', dx),
      y: axis('KeyW', 'KeyS', dy),
      z: axis('KeyE', 'KeyQ', game.isAir ? down('Space') : 0),
      turnX: axis('ArrowRight', 'ArrowLeft'),
      turnY: axis('ArrowUp', 'ArrowDown'),
      fast: !!(down('ShiftLeft') || down('ShiftRight')),
    }),
  }
}
