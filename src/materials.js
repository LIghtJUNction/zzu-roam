import { rng, TAU } from './math.js'

// One-time rasterisation. Mipmaps keep the grain and thin branch silhouettes stable
// under motion. The game does not fetch photo textures or external font files.
export function materials(gl, program) {
  const ext = gl.getExtension('EXT_texture_filter_anisotropic')
  let slot = 2
  function texture(name, w, h, draw) {
    const image = document.createElement('canvas')
    image.width = w
    image.height = h
    draw(image.getContext('2d'), w, h, rng(6565 + slot))
    gl.activeTexture(gl.TEXTURE0 + slot)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT)
    if (ext)
      gl.texParameterf(
        gl.TEXTURE_2D,
        ext.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(4, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
      )
    gl.uniform1i(program.u[name], slot++)
  }
  texture('groundTex', 512, 512, (ctx, w, h, r) => {
    ctx.fillStyle = '#8d7850'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 79000; i++) {
      ctx.fillStyle = ['#665733', '#d3b06d', '#b8975a', '#ab9253', '#857642', '#d2ad6b', '#e4d093'][
        Math.floor(r(0, 7))
      ]
      const x = r(0, w),
        y = r(0, h)
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + r(-5, 4), y - r(2, 7))
      ctx.lineTo(x + 1.25, y)
      ctx.fill()
    }
    for (let j = 0; j < 64; j++) {
      const x = r(0, w),
        y = r(0, h)
      ctx.beginPath()
      ctx.ellipse(x, y, r(1, 4), r(1, 2), r(0, TAU), 0, TAU)
      ctx.fillStyle = j % 2 ? '#71472b' : '#e1993d'
      ctx.fill()
    }
  })
  texture('foliage', 512, 512, (ctx, w, h, r) => {
    function twig(x, y, a, len, depth) {
      const u = x + Math.sin(a) * len,
        v = y - Math.cos(a) * len
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(u, v)
      ctx.lineWidth = 0.8 + depth * 0.92
      ctx.strokeStyle = '#493426'
      ctx.stroke()
      if (depth > 0) {
        for (let i = -1; i <= 1; i++) {
          twig(u, v, a + i * r(0.33, 0.92) + r(-0.19, 0.19), len * r(0.5, 0.82), depth - 1)
        }
      }
      if (depth < 3) {
        for (let j = 0; j < 21; j++) {
          const b = r(0, TAU),
            dist = r(3, 45)
          ctx.beginPath()
          ctx.ellipse(u + dist * Math.cos(b), v + dist * Math.sin(b), r(4, 12), r(2.5, 6), b, 0, TAU)
          const l = Math.floor(r(76, 255))
          ctx.fillStyle = 'rgb(' + l + ',' + l + ',' + l + ')'
          ctx.fill()
        }
      }
    }
    for (let i = -1; i <= 1; i++) twig(256, 506, i * 0.69, 112, 4)
  })
  texture('barkTex', 256, 512, (ctx, w, h, r) => {
    ctx.fillStyle = '#786758'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 9700; i++) {
      let x = r(-5, w + 5),
        y = r(-32, h)
      ctx.lineWidth = r(0.6, 3)
      ctx.strokeStyle = i % 2 ? '#3d3128a3' : '#ac9c8d9c'
      ctx.beginPath()
      ctx.moveTo(x, y)
      for (let k = 0; k < 4; k++) ctx.lineTo((x += r(-2, 2)), (y += r(0.5, 6)))
      ctx.stroke()
    }
  })
  texture('bannerTex', 512, 640, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#ad132b')
    grad.addColorStop(1, '#d23a29')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#ffd58e'
    for (let x of [128, 384]) {
      ctx.fillRect(x - 87, 30, 174, 5)
      ctx.fillRect(x - 87, h - 35, 174, 5)
      ctx.fillRect(x - 87, h - 50, 174, 2)
    }
    ctx.font = 'bold 91px serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff0d3'
    Array.from('漫游郑大主楼广场').forEach((s, i) =>
      ctx.fillText(s, i < 4 ? 128 : 384, 166 + 122 * (i % 4)),
    )
  })
  gl.activeTexture(gl.TEXTURE1)
}
