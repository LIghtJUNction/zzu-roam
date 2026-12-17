import { renderer } from './render.js?v=1.1'
import { profiles } from './resolution.js'
import { Game } from './game.js'
import { hud, timer } from './hud.js'
import { controls } from './input.js?v=1.1'
import { sound } from './sound.js'
import { stamps, gates } from './map.js'

const $ = (id) => document.getElementById(id)
const mobile = matchMedia('(pointer:coarse),(max-width:800px)')
const audio = sound(),
  storageKey = 'zzu-roam.v1'
let save = {}
try {
  save = JSON.parse(localStorage.getItem(storageKey)) || {}
  if (!save || typeof save !== 'object') save = {}
  if (!Array.isArray(save.found)) save.found = []
} catch {}
const game = new Game(event, save)
const qualityKey = 'zzu-roam.quality'
game.quality = 'high'
try {
  const selected = localStorage.getItem(qualityKey)
  if (Object.hasOwn(profiles, selected)) game.quality = selected
} catch {}
let redraw = true
function showQuality() {
  const c = $('scene')
  const size = c.width + ' × ' + c.height
  const label = profiles[game.quality] + '　' + size + '　↻'
  if ($('quality').textContent !== label) {
    $('quality').textContent = label
    $('quality').setAttribute('aria-label', '切换画质，当前' + profiles[game.quality] + '，' + size)
    $('qualitySelect').value = game.quality
    $('pixels').textContent = size
  }
}
function setQuality(key) {
  game.quality = key
  redraw = true
  try {
    localStorage.setItem(qualityKey, key)
  } catch {}
}
$('quality').onclick = () => {
  const keys = Object.keys(profiles)
  setQuality(keys[(keys.indexOf(game.quality) + 1) % keys.length])
}
$('qualitySelect').onchange = (e) => setQuality(e.target.value)
window.addEventListener('resize', () => {
  redraw = true
})
const input = controls(game, {
  KeyF: () => change(),
  KeyV: () => camera(),
  KeyR: () => {
    if (game.active) game.start(game.mode)
  },
  KeyZ: () => flip('roll'),
  KeyX: () => flip('loop'),
  KeyH: () => pause(true),
  KeyM: () => volume(),
  Escape: () => pause(),
  KeyP: () => pause(),
})
let timeout,
  frame = 0
function toast(s, ms = 2100) {
  clearTimeout(timeout)
  $('toast').textContent = s
  $('toast').hidden = false
  timeout = setTimeout(() => ($('toast').hidden = true), ms)
}
function event(type, value) {
  audio.event(type)
  if (type === 'mode') {
    input.reset()
    $('toast').hidden = true
    sync()
    if (value === 'walk' && game.found.length < 5) toast('靠近橙色标记，收集 5 处地标')
    if (value === 'fly')
      toast(mobile.matches ? '左侧移动 · 右侧滑动转向' : '拖动转向 · 按住 W 朝视线飞行')
    if (value === 'race') toast('穿过橙色光环 · 开始移动即计时')
  }
  if (type === 'gate') toast('穿环 ' + value + ' / ' + gates.length, 750)
  if (type === 'stamp')
    toast(game.found.length === stamps.length ? '已集齐 5 处地标' : '已打卡 · ' + value)
  if (type === 'blocked') toast('翻圈空间不足 · 飞到开阔处再试')
  if (type === 'hit') toast('前方受阻 · 转向或升高', 780)
  if (type === 'endReplay') toast('航线结束 · 已接管')
  if (type === 'finish' || type === 'stamp') {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ found: game.found, best: game.best }))
    } catch {}
    if (type === 'finish') panel(false, value)
  }
}
function sync() {
  const m = game.mode,
    home = m === 'home',
    walk = m === 'walk',
    demo = m === 'replay'
  $('home').hidden = !home
  $('game').hidden = home
  $('overlay').hidden = !game.paused
  $('tools').hidden = game.paused
  $('cam').hidden = !game.isAir
  $('pauseBtn').hidden = home
  $('telemetry').hidden = walk
  $('replay').hidden = !demo
  $('touch').hidden = demo
  $('aim').hidden = demo
  $('tips').hidden = demo
  $('jump').hidden = !walk
  for (const el of document.querySelectorAll('.air')) el.hidden = walk
  $('modeIcon').setAttribute(
    'href',
    walk ? '#walk' : demo ? '#film' : m === 'race' ? '#lap' : '#quad',
  )
  $('swap')
    .querySelector('use')
    .setAttribute('href', walk ? '#quad' : '#walk')
  $('cam').setAttribute('aria-pressed', String(game.chase))
  $('tips').textContent = walk
    ? 'WASD 移动　拖动转向　Shift 跑步　空格跳跃　F 起飞'
    : 'WASD 移动　Q/E 降升　Z/X 翻转　V 视角　F 步行'
}
function change() {
  if (game.active) game.switch()
}
function flip(type) {
  if (game.mode === 'replay' && game.active) game.start('fly', true)
  game.flip(type)
}
function camera() {
  if (!game.isAir || game.paused) return
  game.chase = !game.chase
  sync()
  toast(game.chase ? '外部跟拍' : '第一视角', 920)
}
function panel(help = false, record = false) {
  input.reset()
  game.paused = true
  $('toast').hidden = true
  sync()
  const done = game.mode === 'finish',
    home = game.mode === 'home'
  $('heading').textContent = done ? (record ? '刷新纪录' : '穿环完成') : help ? '操作说明' : '已暂停'
  $('desc').innerHTML = done
    ? '<p>通过全部 ' +
      gates.length +
      ' 个光环</p><p>本轮 <strong>' +
      timer(game.clock) +
      '</strong>　最佳 ' +
      timer(game.best) +
      '</p>'
    : '<p><strong>步行探索</strong>　靠近 5 处橙色标记。已找到 ' +
      game.found.length +
      ' 处。</p>' +
      '<p><strong>无人机</strong>　朝视线方向前进。可随时切换步行，水上自动落到岸边。</p>' +
      '<p><strong>穿环计时</strong>　按顺序穿过 11 个光环，移动后开始计时。' +
      (game.best ? '最佳 ' + timer(game.best) : '') +
      '</p>' +
      '<p><strong>特技航线</strong>　自动飞行 32 秒，可随时接管。</p>' +
      (mobile.matches
        ? '<p>左摇杆移动，右侧空白处拖动转向。右侧按住升降或加速，顶部相机切换视角。</p>'
        : '<p>WASD 移动，拖动或方向键转向。Shift 加速，空格跳跃，Q/E 降升。F 切换或接管，V 换视角，Z 横滚，X 后翻。R 复位，Esc 暂停。</p>')
  $('resume').hidden = done
  $('resume').textContent = home ? '知道了' : '继续'
  $('retry').hidden = home
  $('retry').textContent = done ? '再飞一次' : '回到起点'
  $('return').hidden = home
  $('clear').hidden = game.mode !== 'walk' || !game.found.length
}
function resume() {
  game.paused = false
  sync()
}
function pause(help = false) {
  if (game.mode === 'finish') return
  if (game.paused) resume()
  else if (game.active || help) panel(help)
}
function volume() {
  try {
    const on = audio.toggle()
    $('volumeBtn')
      .querySelector('use')
      .setAttribute('href', on ? '#volume' : '#mute')
    $('volumeBtn').setAttribute('aria-pressed', String(on))
  } catch {
    toast('当前浏览器无法播放音效')
  }
}
for (const el of document.querySelectorAll('[data-start]'))
  el.onclick = () => game.start(el.dataset.start)
$('light').onclick = () => {
  game.sunset = !game.sunset
  $('light')
    .querySelector('use')
    .setAttribute('href', game.sunset ? '#moon' : '#sun')
}
$('volumeBtn').onclick = volume
$('guide').onclick = () => pause(true)
$('cam').onclick = camera
$('pauseBtn').onclick = () => pause()
$('resume').onclick = resume
$('return').onclick = () => game.start('home')
$('retry').onclick = () => game.start(game.mode === 'finish' ? 'race' : game.mode)
$('clear').onclick = () => {
  game.found = []
  try {
    localStorage.setItem(storageKey, JSON.stringify({ best: game.best, found: [] }))
  } catch {}
  game.start('walk')
}
$('take').onclick = $('swap').onclick = change
$('roll').onclick = () => flip('roll')
$('loop').onclick = () => flip('loop')
$('screen').hidden = !document.fullscreenEnabled
$('screen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    toast('当前浏览器无法全屏')
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.active) pause()
})
document.querySelector('#scene').addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  fail(new Error('图形上下文已丢失，恢复后将重新加载'))
})
$('scene').addEventListener('webglcontextrestored', () => location.reload())
function fail(err) {
  console.error(err)
  $('load').hidden = false
  $('load').textContent = '无法启动 · ' + err.message
}
try {
  const render = renderer($('scene'))
  let last = 0
  function step(now) {
    const dt = last ? Math.max(0, (now - last) / 1000) : 0
    last = now
    try {
      if (!game.paused || frame === 0 || redraw) {
        game.advance(Math.min(dt, 0.32), input.read())
        const cam = game.camera()
        render(game, cam, dt)
        redraw = false
        showQuality()
        if (game.active) hud(game, cam)
        if (frame++ === 0) $('load').hidden = true
      }
      audio.update(game)
      requestAnimationFrame(step)
    } catch (e) {
      fail(e)
    }
  }
  sync()
  requestAnimationFrame(step)
} catch (e) {
  fail(e)
}
