let ctx
export function chime(type, count = 0) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    if (!ctx || ctx.state === 'closed') ctx = new AC()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    const notes = {
      place: [330 * Math.pow(2, count / 12), 660],
      back: [294, 220],
      cast: [196, 294, 392],
      hit: [147, 220, 392],
      win: [392, 494, 587, 784, 988],
    }[type]
    const tiny = ['place', 'back'].includes(type)
    notes.forEach((f, i) => {
      const start = ctx.currentTime + i * (tiny ? 0.025 : 0.075)
      const end = start + (tiny ? 0.095 : 0.38)
      const osc = ctx.createOscillator(),
        gain = ctx.createGain()
      osc.type = type === 'hit' || type === 'cast' ? 'triangle' : 'sine'
      osc.frequency.value = f
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(tiny ? 0.025 : 0.065, start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      osc.connect(gain).connect(ctx.destination)
      osc.onended = () => {
        osc.disconnect()
        gain.disconnect()
      }
      osc.start(start)
      osc.stop(end + 0.01)
    })
  } catch {
    /* A sound device is never required for play. */
  }
}
export function effect(foe, from, layer, score, won, verb) {
  if (!foe.animate) return
  const a = from.getBoundingClientRect(),
    b = foe.getBoundingClientRect()
  const x = b.left + b.width / 2,
    y = b.top + b.height / 2
  const dx = a.left + a.width / 2 - x,
    dy = a.top + a.height / 2 - y
  function spark(cls, frames, duration, delay = 0) {
    const e = document.createElement('b')
    e.className = cls
    e.dataset.verb = verb
    e.style.left = x + 'px'
    e.style.top = y + 'px'
    layer.append(e)
    const anim = e.animate(frames, { duration, delay, easing: 'ease-out', fill: 'both' })
    anim.onfinish = () => e.remove()
    anim.oncancel = () => e.remove()
    return e
  }
  from.animate(
    [{ transform: 'scale(1)' }, { transform: 'translateY(-4px) scale(1.07)' }, { transform: 'scale(1)' }],
    { duration: 315 }
  )
  const base = 'translate(-50%,-50%) '
  for (let i = -1; i <= 1; i++) {
    const dir = dx + i * 50
    spark(
      'bolt',
      [
        { transform: base + `translate(${dir}px,${dy}px) scale(.35)`, opacity: 0 },
        {
          transform: base + `translate(${dir * 0.68}px,${dy * 0.7 - 10}px) scale(.8)`,
          opacity: 1,
          offset: 0.25,
        },
        { transform: base + 'scale(1.25)', opacity: 0.95 },
      ],
      215,
      25 * (i + 1)
    )
  }
  spark(
    'shock',
    [
      { opacity: 1, transform: base + 'scale(.25)' },
      { opacity: 0, transform: base + 'scale(2.1)' },
    ],
    490,
    205
  )
  const n = won ? 18 : 11
  for (let i = 0; i < n; i++) {
    const theta = (2 * Math.PI * i) / n
    const r = (won ? 130 : 89) * (0.52 + ((i * 3) % 7) / 11)
    spark(
      'dust',
      [
        { transform: base + 'scale(.1)', opacity: 1 },
        {
          transform:
            base +
            `translate(${Math.cos(theta) * r}px,${Math.sin(theta) * r}px) rotate(150deg) scale(1.15)`,
          opacity: 0,
        },
      ],
      390 + i * 10,
      208
    )
  }
  foe.animate(
    [
      { transform: 'translateX(0)' },
      { transform: 'translateX(6px)' },
      { transform: 'translateX(-5px)' },
      { transform: 'translateX(2px)' },
      { transform: 'translateX(0)' },
    ],
    { duration: 235, delay: 213 }
  )
  const number = spark(
    'number',
    [
      { transform: base + 'scale(.6)', opacity: 0 },
      { transform: base + 'scale(1.15)', opacity: 1, offset: 0.17 },
      { transform: base + 'translateY(-28px)', opacity: 1, offset: 0.72 },
      { transform: base + 'translateY(-45px)', opacity: 0 },
    ],
    won ? 740 : 615,
    215
  )
  number.textContent = '−' + score
  // Some bosses stand near the edge of the painting. Keep the particles
  // on the boss but leave room for the full score at its largest scale.
  const inset = Math.ceil((number.offsetWidth * 1.15) / 2) + 10
  number.style.left = Math.min(layer.clientWidth - inset, Math.max(inset, x)) + 'px'
  number.style.top = Math.max(y, number.offsetHeight / 2 + 51) + 'px'
}
