// Pointer capture covers mouse, touch and pen. Taps and keyboard activation
// remain native clicks. We commit once, on a valid pointer-up only.
export function wordDrag(root, { source, target, drop, back, enabled }) {
  let drag = null,
    frame = 0,
    skip = null
  function hit(x, y) {
    const element = document.elementFromPoint(x, y)
    return element && root.contains(element) ? target(element) : null
  }
  function highlight(node) {
    if (node === drag?.over) return
    drag.over?.classList.remove('dropHot')
    drag.over = node
    node?.classList.add('dropHot')
  }
  function scroll() {
    frame = 0
    if (!drag?.ghost) return
    const y = drag.y
    const panel = root.closest('dialog')?.querySelector('.panelBody')
    const bounds = panel?.getBoundingClientRect() || { top: 0, bottom: innerHeight }
    const shift = y < bounds.top + 45 ? -9 : y > bounds.bottom - 45 ? 9 : 0
    const before = panel ? panel.scrollTop : scrollY
    if (shift) (panel || window).scrollBy(0, shift)
    if ((panel ? panel.scrollTop : scrollY) !== before) {
      highlight(hit(drag.x, y))
      frame = requestAnimationFrame(scroll)
    }
  }
  function finish() {
    const state = drag
    if (!state) return
    if (state.ghost) skip = { time: performance.now() }
    drag = null
    cancelAnimationFrame(frame)
    frame = 0
    state.start.classList.remove('dragOrigin')
    state.over?.classList.remove('dropHot')
    state.ghost?.remove()
    root.classList.remove('dragging')
    if (state.start.hasPointerCapture?.(state.pid)) state.start.releasePointerCapture(state.pid)
  }
  document.addEventListener(
    'pointerdown',
    () => {
      skip = null
    },
    true
  )
  root.addEventListener('pointerdown', (e) => {
    if (drag || !enabled() || !e.isPrimary || e.button !== 0) return
    const src = source(e.target)
    if (!src?.word) return
    drag = { ...src, pid: e.pointerId, downX: e.clientX, downY: e.clientY }
    try {
      src.start.setPointerCapture(e.pointerId)
    } catch {
      finish()
    }
  })
  root.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || e.pointerId !== drag.pid) return
      drag.x = e.clientX
      drag.y = e.clientY
      if (!drag.ghost) {
        if (Math.hypot(drag.x - drag.downX, drag.y - drag.downY) < 6) return
        const el = document.createElement('span')
        el.className = 'wordGhost'
        el.lang = 'en'
        el.setAttribute('aria-hidden', 'true')
        el.textContent = drag.label || drag.word
        const picture = drag.start.querySelector('.word-art')
        if (picture) {
          const clone = picture.cloneNode(false)
          clone.classList.remove('b-ill', 'b-chosen')
          el.prepend(clone)
          el.classList.add('pictured')
        }
        const layer = root.closest('dialog') || document.body
        layer.append(el)
        drag.ghost = el
        drag.start.classList.add('dragOrigin')
        root.classList.add('dragging')
      }
      e.preventDefault()
      drag.ghost.style.transform =
        'translate3d(' +
        Math.min(innerWidth - 47, Math.max(47, drag.x)) +
        'px,' +
        Math.max(55, drag.y - 12) +
        'px,0) translate(-50%,-100%) rotate(-3deg)'
      highlight(hit(drag.x, drag.y))
      if (!frame) frame = requestAnimationFrame(scroll)
    },
    { passive: false }
  )
  root.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.pid) return
    const state = drag
    const to = state.ghost && hit(e.clientX, e.clientY)
    finish()
    if (!state.ghost) return
    e.preventDefault()
    if (!enabled() || !to) return
    if (to.dataset.port !== undefined || to.dataset.slot !== undefined)
      drop(state, Number(to.dataset.port ?? to.dataset.slot))
    else if (state.inSlot) back(state)
  })
  // A compatibility click may target a replacement card after the DOM changes.
  document.addEventListener(
    'click',
    (e) => {
      if (!skip) return
      const previous = skip
      skip = null
      if (e.detail !== 0 && performance.now() - previous.time < 600) {
        e.stopImmediatePropagation()
        e.preventDefault()
      }
    },
    true
  )
  for (const type of ['pointercancel', 'lostpointercapture'])
    root.addEventListener(type, (e) => {
      if (e.pointerId === drag?.pid) finish()
    })
  root.addEventListener('contextmenu', (e) => {
    if (source(e.target)) e.preventDefault()
  })
  window.addEventListener('blur', finish)
  window.addEventListener('pagehide', finish)
  window.addEventListener('resize', finish)
  document.addEventListener('visibilitychange', finish)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') finish()
  })
  return finish
}
