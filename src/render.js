import { campus, water } from './campus.js'
import { actors, people } from './actors.js'
import * as source from './shaders.js'
import { Mesh } from './mesh.js'
import { rad } from './math.js'

export function renderer(canvas) {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  if (!gl) throw Error('需要 WebGL 2，请使用支持硬件加速的浏览器')
  function shader(type, text) {
    const s = gl.createShader(type)
    gl.shaderSource(s, text)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    return s
  }
  function program(v, f) {
    const p = gl.createProgram()
    gl.attachShader(p, shader(gl.VERTEX_SHADER, v))
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i)
      u[name] = gl.getUniformLocation(p, name)
    }
    return { p, u }
  }
  const main = program(source.vertex, source.fragment)
  const sky = program(source.skyVertex, source.skyFragment)
  const depth = program(source.shadow, source.empty)
  function mesh(vertices) {
    const vao = gl.createVertexArray(),
      vbo = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    if (vertices) gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 48, i * 12)
    }
    let n = vertices?.length / 12
    return {
      update(data) {
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW)
        n = data.length / 12
      },
      draw() {
        gl.bindVertexArray(vao)
        gl.drawArrays(gl.TRIANGLES, 0, n)
      },
    }
  }
  const level = mesh(campus()),
    pool = mesh(water()),
    moving = mesh(),
    crowd = mesh()
  const pedestrians = new Mesh(24000),
    props = new Mesh(4200)
  let lastWalk = -1
  const size = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE))
  function target(w, h, shadow = false) {
    const texture = gl.createTexture(),
      buffer = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    const tex = (param, v) => gl.texParameteri(gl.TEXTURE_2D, param, v)
    tex(gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    tex(gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    tex(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    tex(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    let z
    if (shadow) {
      tex(gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
      tex(gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL)
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0)
      gl.drawBuffers([gl.NONE])
      gl.readBuffer(gl.NONE)
    } else {
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
      z = gl.createRenderbuffer()
      gl.bindRenderbuffer(gl.RENDERBUFFER, z)
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z)
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error('浏览器无法创建渲染缓冲')
    return {
      texture,
      buffer,
      w,
      h,
      dispose() {
        gl.deleteTexture(texture)
        gl.deleteFramebuffer(buffer)
        if (z) gl.deleteRenderbuffer(z)
      },
    }
  }
  const light = target(size, size, true)
  gl.enable(gl.DEPTH_TEST)
  gl.viewport(0, 0, size, size)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  gl.useProgram(depth.p)
  level.draw()
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.useProgram(main.p)
  gl.uniform1i(main.u.shade, 0)
  gl.uniform1i(main.u.mirror, 1)
  gl.activeTexture(gl.TEXTURE1)
  let pond,
    scale = 1,
    ticks = 0,
    average = 20,
    mirrorReady = false
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const k = Math.min(devicePixelRatio, 1.8, Math.sqrt(2160000 / (w * h))) * scale
    const W = Math.max(1, Math.round(w * k)),
      H = Math.max(1, Math.round(h * k))
    if (!pond || canvas.width !== W || canvas.height !== H) {
      canvas.width = W
      canvas.height = H
      pond?.dispose()
      pond = target(Math.ceil(W * 0.54), Math.ceil(H * 0.54))
      mirrorReady = false
    }
    return [W, H]
  }
  function pass(cam, game, w, h, reflect) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, reflect ? pond.buffer : null)
    gl.bindTexture(gl.TEXTURE_2D, reflect ? null : pond.texture)
    gl.viewport(0, 0, reflect ? pond.w : w, reflect ? pond.h : h)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    const vec = (u, a) => gl.uniform3f(u, a[0], a[1], reflect ? -a[2] : a[2])
    for (const prog of [sky, main]) {
      const { p, u } = prog
      gl.useProgram(p)
      gl.uniform2f(u.aperture, cam.kx, cam.ky)
      vec(u.side, cam.r)
      vec(u.top, cam.u)
      vec(u.front, cam.f)
      gl.uniform1f(u.time, game.time)
      gl.uniform1f(u.dusk, game.dusk)
      if (prog === sky) {
        gl.disable(gl.DEPTH_TEST)
        gl.bindVertexArray(null)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      } else {
        gl.enable(gl.DEPTH_TEST)
        gl.uniform1i(u.reflection, reflect ? 1 : 0)
        gl.uniform3f(u.eye, cam.eye[0], cam.eye[1], reflect ? 0.236 - cam.eye[2] : cam.eye[2])
        gl.uniform2f(u.viewport, w, h)
        level.draw()
        crowd.draw()
        moving.draw()
        if (!reflect) pool.draw()
      }
    }
  }
  return (game, cam, dt) => {
    if (dt > 0 && dt < 1) {
      average = average * 0.94 + Math.min(dt, 0.14) * 60
      if (++ticks % 48 === 0) {
        if (average > 30) scale = Math.max(0.52, scale - 0.16)
        else if (average < 17.8) scale = Math.min(1, scale + 0.08)
      }
    }
    const [w, h] = resize()
    const aspect = w / h
    cam.ky = Math.tan((cam.lens * rad) / 2) * Math.max(1, Math.sqrt(0.99 / aspect))
    cam.kx = cam.ky * aspect
    if (game.time - lastWalk >= 1 / 26) {
      crowd.update(people(game.time, pedestrians))
      lastWalk = game.time
    }
    moving.update(actors(game, props))
    // The mirror is never sampled while it is a render target.
    // The pond fits in a 48 m sphere. Skip the reflection pass when it is behind the frustum.
    const dx = -cam.eye[0],
      dy = -128 - cam.eye[1],
      dz = 0.118 - cam.eye[2]
    if (!mirrorReady || dx * cam.f[0] + dy * cam.f[1] + dz * cam.f[2] > -48) {
      pass(cam, game, w, h, true)
      mirrorReady = true
    }
    pass(cam, game, w, h, false)
  }
}
