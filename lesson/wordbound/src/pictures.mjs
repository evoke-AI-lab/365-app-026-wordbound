// Each frame has one anchor card in every accepted reading. The order is
// derived from the draft, so undo, replay, a change of voice and moving a
// word between lines need no separate picture history.
export function frameForLine(s, ids) {
  let index = -1
  for (let i = 0; i < s.count; i++) {
    if (!ids.includes(s.pictures[i].key)) continue
    if (index !== -1) return -1 // Two anchors are an ambiguous draft.
    index = i
  }
  return index
}

export function pictureOrder(s, rows, written = []) {
  const order = rows.map((row) => frameForLine(s, row))
  const free = new Set(s.pictures.map((_, i) => i))
  // A typed line keeps the exact painting the child described. Its words
  // are reusable, but its picture cannot be used up by a second line.
  for (const [i, line] of written.entries()) {
    if (line && free.delete(line.frame)) order[i] = line.frame
  }
  // Never show the same picture twice, even while a line is being edited.
  for (const [i, frame] of order.entries()) if (!written[i] && !free.delete(frame)) order[i] = -1
  // A first word such as "birds" can identify a picture even before the
  // action card arrives. Only use this clue when every reading agrees.
  for (const [i, frame] of order.entries()) {
    if (frame >= 0) continue
    const chosen = rows[i].filter(Boolean)
    if (!chosen.length) continue
    const options = new Set()
    for (const reading of s.routes)
      for (const line of reading) {
        if (chosen.every((word) => line.includes(word))) options.add(frameForLine(s, line))
      }
    const [only] = options
    if (options.size === 1 && free.delete(only)) order[i] = only
  }
  for (const [i, frame] of order.entries()) if (frame < 0 && free.delete(i)) order[i] = i
  const left = free.values()
  return order.map((f) => (f < 0 ? left.next().value : f))
}

// Pixel boundaries of adjacent horizontal panels on each sheet.
// Chapter one has one sentence and already has its own full painting.
export const pictureSheets = {
  2: [1374, [0, 572, 1145]],
  3: [1122, [0, 467, 935, 1402]],
  4: [971, [0, 538, 1077, 1619]],
  5: [971, [0, 404, 809, 1213, 1619]],
  '5x': [971, [0, 540, 1079, 1619]],
  6: [971, [0, 405, 809, 1212, 1619]],
  '7a': [1122, [0, 466, 934, 1402]],
  '7b': [1374, [0, 572, 1145]],
}

export function pictureCrop(s, i) {
  const extra = i >= s.count
  const last = s.number === 7 && i >= 3
  const key = extra ? s.number + 'x' : s.number === 7 ? (last ? '7b' : '7a') : String(s.number)
  const row = extra ? i - s.count : last ? i - 3 : i
  const [width, edges] = pictureSheets[key]
  // Leave a small safe inset, including when a thumbnail is downsampled.
  const y = edges[row] + 6
  return { key, width, y, height: edges[row + 1] - 6 - y, full: edges.at(-1) }
}

// A different subject or object can change the action in the painting.
// Test membership, so the same art survives passive voice and word order.
export function pictureId(s, i, ids = []) {
  const n = s.extras.findIndex(
    (x) => x.key === s.pictures[i].key && x.needs.every((word) => ids.includes(word))
  )
  return n < 0 ? i : s.count + n
}
export function pictureMarkup(s, i, extra = '', ids = []) {
  const id = pictureId(s, i, ids)
  const p = s.pictures[id] || s.extras[id - s.count]
  const cls = s.count === 1 ? 'painting1' : 'b-shot shot-' + s.number + '-' + id
  return `<i class="${cls} ${extra}" data-art="${id}" data-frame="${i}" role="img" aria-label="${p.alt}"></i>`
}

// Reuse the same crops in the game, printable puzzles and offline reader.
// A CSS size container lets a single panel cover its box at any ratio.
// No script, canvas drawing or network requests are needed to show a page.
export function pictureCSS(chapters, source, includeExtras = true) {
  const sheets = new Set()
  const rules = []
  for (const s of chapters) {
    if (s.count === 1) continue
    const frames = includeExtras ? s.pictures.concat(s.extras) : s.pictures
    for (const [i, p] of frames.entries()) {
      const { key, width, y, height, full } = pictureCrop(s, i)
      sheets.add(key)
      rules.push(
        `.shot-${s.number}-${i}{--paper:var(--lines${key});--ratio:${width / height};--focus:${p.focus}%;--zoom:${(100 * full) / height}%;--pan:${(100 * y) / (full - height)}%}`
      )
    }
  }
  if (!sheets.size) return ''
  return `:root{${Array.from(sheets, (k) => '--lines' + k + ':' + source(k) + ';').join('')}}
.b-shot{display:block;position:relative;container-type:size;overflow:hidden;aspect-ratio:var(--ratio);isolation:isolate;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.b-shot::before{content:"";display:block;position:absolute;width:100%;width:max(100%,calc(100cqh * var(--ratio)));aspect-ratio:var(--ratio);left:50%;top:var(--focus);transform:translate(-50%,calc(0% - var(--focus)));background:var(--paper) center var(--pan) / 100% var(--zoom) no-repeat}
${rules.join('\n')}`
}
