// High uses physical CSS viewport pixels, bounded by a memory guard for 4K+ displays.
// Only auto is allowed to change the render scale while playing.
export const profiles = { high: '高清', auto: '自动', low: '流畅' }
export function bufferSize(w, h, dpr, mode, factor = 1, limit = 8192) {
  const native = Math.min(dpr, Math.sqrt(8400000 / (w * h)), limit / w, limit / h)
  let k = native
  if (mode === 'low') k = Math.min(native, 1.5, Math.sqrt(1350000 / (w * h)))
  if (mode === 'auto')
    k = Math.min(native, Math.sqrt(4200000 / (w * h))) * Math.max(0.72, Math.min(1, factor))
  return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))]
}
