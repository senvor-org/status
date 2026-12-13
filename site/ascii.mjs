/**
 * Copyright (c) 2026 senvor
 * SPDX-License-Identifier: MIT
 */

const RAMP = ' .,:;-~=+*xoX#%@'
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5)

function asciiCode(canvas, code) {
  const host = canvas.parentElement
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let cols = 0, rows = 0, cw = 0, ch = 0, cover = [], seed = [], glow = [], inside = [], last = 0
  const layout = () => {
    const box = host.getBoundingClientRect()
    if (box.width < 2 || box.height < 2) { cols = 0; rows = 0; return }
    const dpr = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.round(box.width * dpr)
    canvas.height = Math.round(box.height * dpr)
    canvas.style.width = box.width + 'px'
    canvas.style.height = box.height + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const size = box.width < 560 ? 9 : 12
    cw = size * 0.62
    ch = size * 1.18
    ctx.font = '500 ' + size + 'px "Geist Mono", ui-monospace, Menlo, monospace'
    ctx.textBaseline = 'top'
    cols = Math.ceil(box.width / cw)
    rows = Math.ceil(box.height / ch)
    const ss = 3
    const off = document.createElement('canvas')
    off.width = cols * ss
    off.height = rows * ss
    const o = off.getContext('2d')
    let fontSize = box.height * 1.12
    o.font = '700 ' + fontSize + 'px Geist, system-ui, sans-serif'
    const fit = (box.width * 0.86) / o.measureText(code).width
    if (fit < 1) fontSize *= fit
    o.scale(ss / cw, ss / ch)
    o.font = '700 ' + fontSize + 'px Geist, system-ui, sans-serif'
    o.textAlign = 'center'
    o.textBaseline = 'middle'
    o.fillStyle = '#fff'
    o.fillText(code, box.width / 2, box.height / 2 + fontSize * 0.04)
    const data = o.getImageData(0, 0, off.width, off.height).data
    cover = new Float32Array(cols * rows); seed = new Float32Array(cols * rows); glow = new Float32Array(cols * rows); inside = []
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let sum = 0
      for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) sum += data[((y * ss + sy) * off.width + x * ss + sx) * 4 + 3]
      const i = y * cols + x
      cover[i] = sum / (ss * ss * 255)
      seed[i] = Math.random()
      if (cover[i] >= 0.04) inside.push(i)
    }
  }
  const draw = () => {
    const box = host.getBoundingClientRect()
    ctx.clearRect(0, 0, box.width, box.height)
    if (!reduced && inside.length) for (let k = 0; k < Math.max(1, Math.round(inside.length * 0.0015)); k++) glow[inside[Math.floor(Math.random() * inside.length)]] = 1
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x, c = cover[i]
      if (c < 0.04) {
        if (seed[i] > 0.965) { ctx.globalAlpha = 0.08; ctx.fillStyle = '#ffffff'; ctx.fillText(seed[i] > 0.993 ? '+' : '.', x * cw, y * ch) }
        continue
      }
      glow[i] *= 0.92
      const level = c * 0.82 + (seed[i] - 0.5) * 0.14 + glow[i] * 0.3
      const idx = Math.max(0, Math.min(RAMP.length - 1, Math.floor(level * (RAMP.length - 1) + BAYER[(y & 3) * 4 + (x & 3)] * 0.9 + 0.5)))
      if (RAMP[idx] === ' ') continue
      ctx.globalAlpha = Math.min(1, 0.36 + level * 0.56 + glow[i] * 0.3)
      ctx.fillStyle = glow[i] > 0.35 || seed[i] > 0.94 ? '#5eead4' : '#e6fffb'
      ctx.fillText(RAMP[idx], x * cw, y * ch)
    }
    ctx.globalAlpha = 1
  }
  const loop = (t) => { requestAnimationFrame(loop); if (document.hidden || t - last < 1000 / 24) return; last = t; draw() }
  layout(); draw()
  new ResizeObserver(() => { layout(); draw() }).observe(host)
  if (!reduced) requestAnimationFrame(loop)
}

for (const canvas of document.querySelectorAll('canvas[data-ascii-code]')) {
  document.fonts.ready.then(() => asciiCode(canvas, canvas.dataset.asciiCode))
}
