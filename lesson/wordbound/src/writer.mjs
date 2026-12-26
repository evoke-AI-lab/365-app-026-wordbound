import { gradePicture, teacherLine, maxDescription } from './describe.mjs'
import { writingLimit } from './english.mjs'
import { sceneAt } from './scenes.mjs'
import { pictureId, pictureMarkup } from './pictures.mjs'
import { icon } from './icons.mjs'
import { wordPainting, wordTile } from './wordart.mjs'
import { wordDrag } from './drag.mjs'

export const controlWords = ['a', 'an', 'the', 'is', 'are', 'was', 'were', 'and', 'by']

// Keep unsubmitted text in this tab only. A draft belongs to one student
// page, one line, one illustration and the card layout it was opened from.
export function createWriter({ pop, dialog, sound, say, submit }) {
  const drafts = new WeakMap()
  let state = null
  const get = (id) => pop.querySelector('#' + id)
  const editor = () => get('mySentence')
  const inWriter = () => !!(state && pop.open && editor())
  const tools = (id, text, ico, cls = '') =>
    `<button data-ink="${id}" class="${cls}">${ico ? icon(ico) : ''}${text}</button>`

  function show({ s, page, index, frame, ids, seed, duel, teacher }) {
    const art = pictureId(s, frame, ids)
    const scene = sceneAt(s, art)
    const draft = drafts.get(page)?.[index]
    const key = [art, seed].join('|')
    const previous = draft?.key === key ? draft.value : seed
    const initial = duel ? null : page.hits[index] || gradePicture(s, frame, seed, ids)
    state = {
      s,
      page,
      index,
      frame,
      ids: ids.slice(),
      duel,
      teacher: teacher && !duel,
      key,
      undo: [],
      last: previous,
      compare: initial?.valid ? initial : null,
    }
    const choices = scene.tiles.concat([controlWords.filter((word) => !scene.tiles.flat().includes(word))])
    const groups = [
      'People and things',
      'Actions',
      'Details',
      'Places and phrases',
      'Joining words and helpers',
    ]
    const types = ['noun', 'action', 'detail', 'phrase', 'helper']
    const bank = choices
      .map(
        (list, i) => `<div class="w-set w-set${i}" data-count="${list.length}" role="group" aria-label="${groups[i]}">
      ${list.map((w) => {
        const kind = w === 'Pip' || w === 'Noa' ? 'name' : w === 'it' || w === 'him' ? 'pronoun' : w === 'by' ? 'helper' : types[i]
        return `<button data-add="${w}" aria-label="${w}" class="${['t-fern','t-ember','t-iris','t-sky','t-sky'][i]}">${wordPainting(w)}<span data-kind="${kind}"><b class="${w.includes(' ') ? 'words' : 'len' + w.length}">${w}</b></span></button>`
      }).join('')}</div>`
      )
      .join('')
    const question = s.pictures[frame].ask
    dialog(
      'My words' + (s.count === 1 ? '' : ' · Line ' + (index + 1)),
      `<div class="w-body">
        <div class="w-look">
          ${pictureMarkup(s, frame, 'w-art', ids)}
          <h3>${question}</h3>
        </div>
        <div class="w-work">
        <div class="w-compose"><div class="w-label"><label for="mySentence">Tap, drag or type</label>
          <span>${tools('undo', 'Undo', 'undo')}${tools('clear', 'Clear', 'refresh')}</span></div>
        <div id="pictureLine" data-slot="-2" role="group" aria-label="Your picture cards. Tap a card to insert before it."></div></div>
        <div class="w-pad"><textarea id="mySentence" data-slot="-1" lang="en" rows="2" aria-describedby="writingHelp" autocapitalize="sentences" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="${writingLimit}" placeholder="Tell the story your way."></textarea>
        <div id="writingHelp" aria-live="polite" aria-atomic="true"></div>
        <div class="w-tabs" role="group" aria-label="Word groups">
        ${['Words', 'Details', 'Helpers'].map((text, i) => `<button data-tab="${i}" aria-pressed="${i === 0}">${text}</button>`).join('')}</div>
        <div class="w-words" data-group="0">${bank}</div>
        ${
          state.teacher
            ? `<details id="wTeacher"><summary>Teacher review</summary>
          <p>Check the grammar and the picture first. If both fit, tap the number of clear details to award the hit.</p>
          <div>${[0, 1, 2, 3, 4].map((n) => tools('mark' + n, String(n))).join('')}</div></details>`
            : ''
        }
        </div></div>
        <div class="w-bottom">${duel ? '' : tools('check', 'Check', 'check', 'secondary')}${tools('submit', duel ? 'Keep line' : 'Attack', 'swords', 'primary')}</div>
      </div>`,
      'w-editor'
    )
    pop.append(pop.querySelector('.w-bottom'))
    editor().value = previous
    position(previous.length)
    update()
  }
  // Some mobile browsers collapse the native caret to zero when a word
  // button takes focus. Remember the last position chosen by the student.
  function position(start, end = start) {
    state.selection = [start, end]
    editor().setSelectionRange(start, end)
  }
  function remember(e) {
    if (inWriter() && e.target === editor() && document.activeElement === e.target) {
      state.selection = [e.target.selectionStart, e.target.selectionEnd]
      markPosition(true)
    }
  }
  for (const type of ['click', 'keyup', 'input', 'pointerup']) pop.addEventListener(type, remember)
  // The native field remains editable. Its companion strip follows each token,
  // including individual words inside a phrase. Typed text never becomes HTML.
  function pictureLine() {
    const rail = get('pictureLine')
    const input = editor()
    const words = [...input.value.matchAll(/[a-zA-Z0-9]+(?:['’-][a-zA-Z]+)*/g)]
    const cells = document.createDocumentFragment()
    for (const m of words) {
      const word = m[0]
      const tile = document.createElement('button')
      tile.type = 'button'
      tile.dataset.slot = String(m.index)
      tile.setAttribute('aria-label', 'Insert before ' + word)
      tile.title = 'Insert before ' + word
      tile.innerHTML = wordPainting(wordTile(word) ? word : 'pencil')
      const label = document.createElement('b')
      label.textContent = word
      tile.append(label)
      cells.append(tile)
    }
    rail.replaceChildren(cells)
    rail.hidden = !words.length
    markPosition(true)
  }
  function markPosition(follow) {
    const rail = get('pictureLine')
    const pos = state.selection[0]
    const cards = Array.from(rail.children)
    let next = null
    for (const card of cards) {
      const insertHere = !next && Number(card.dataset.slot) >= pos
      card.classList.toggle('insertHere', insertHere)
      if (insertHere) next = card
    }
    const active = next || cards.at(-1)
    if (follow && active) {
      const r = rail.getBoundingClientRect()
      const b = active.getBoundingClientRect()
      if (b.left < r.left + 5) rail.scrollLeft -= r.left + 5 - b.left
      if (b.right > r.right - 5) rail.scrollLeft += b.right - r.right + 5
    }
  }
  function update() {
    const value = editor().value
    if (!drafts.has(state.page)) drafts.set(state.page, [])
    drafts.get(state.page)[state.index] = { key: state.key, value }
    state.last = value
    pictureLine()
    for (const btn of pop.querySelectorAll('[data-ink]')) {
      const op = btn.dataset.ink
      btn.disabled = op === 'undo' ? !state.undo.length : !value.trim() && op !== 'clear'
      if (op === 'clear') btn.disabled = !value
    }
    const info = get('writingHelp')
    info.className = ''
    info.textContent = state.duel
      ? 'Tell what you see. Scores stay hidden.'
      : 'Add a colour, a number or a place. Up to ' + maxDescription + ' damage.'
  }
  function store() {
    if (state.last === editor().value) return
    state.undo.push(state.last)
    if (state.undo.length > 80) state.undo.shift()
    update()
  }
  function replace(value, pos = value.length) {
    const input = editor()
    input.value = value
    position(pos)
    store()
  }
  function insert(word) {
    if (!inWriter()) return
    const input = editor()
    const value = input.value
    let [start, end] = state.selection
    // A tap adds a whole word at the caret, or replaces a selection.
    if (start === end) {
      if (start === value.length && /[.!?]$/.test(value)) {
        start--
        end--
      }
      while (
        start > 0 &&
        start < value.length &&
        /[a-z]/i.test(value[start - 1]) &&
        /[a-z]/i.test(value[start])
      ) {
        start++
        end++
      }
    }
    const before = value.slice(0, start).trimEnd()
    let after = value.slice(end).trimStart()
    // The first common word loses its initial capital when it moves inside a sentence.
    if (!before && /^[A-Z][a-z]/.test(after) && !/^(Pip|Noa)\b/.test(after))
      after = after[0].toLowerCase() + after.slice(1)
    const prefix = before ? before + ' ' + word : word[0].toUpperCase() + word.slice(1)
    const next = prefix + (after && !/^[.,!?]/.test(after) ? ' ' : '') + after
    if (next.length > writingLimit) {
      get('writingHelp').textContent = 'That line is full. Try a shorter sentence.'
      return
    }
    replace(next, prefix.length)
    sound('place', 1)
    say(word)
  }
  function check(send, mark) {
    const { s, index, frame, ids, duel, page } = state
    const value = editor().value
    const reply =
      mark !== undefined && state.teacher
        ? teacherLine(s, frame, value, mark, ids)
        : gradePicture(s, frame, value, ids)
    if (send && reply.valid) {
      drafts.get(page)[index] = null
      state = null
      submit(reply)
      return
    }
    const info = get('writingHelp')
    info.className = 'w-feedback ' + (reply.event ? 'w-good' : 'w-try')
    if (!reply.valid) {
      info.textContent = reply.why
      sound('back')
    } else if (!duel) {
      const title = document.createElement('strong')
      title.textContent = reply.score + ' damage'
      if (state.compare && state.compare.english !== reply.english) {
        const delta = reply.score - state.compare.score
        const badge = document.createElement('small')
        badge.className = delta > 0 ? 'w-gain' : 'w-change'
        badge.textContent =
          delta === 0
            ? 'Same score'
            : (delta > 0 ? '+' : '−') + Math.abs(delta) + ' from ' + state.compare.score
        title.append(badge)
      }
      if (!state.compare || state.compare.english !== reply.english) state.compare = reply
      const breakdown = document.createElement('span')
      breakdown.textContent = reply.points.map(([label, points]) => label + ' +' + points).join(' · ')
      const hint = document.createElement('span')
      hint.textContent = reply.evidence.length
        ? 'You showed ' + reply.evidence.join(' · ') + '.'
        : reply.feedback
      info.replaceChildren(title, breakdown, hint)
      if (reply.event) {
        const was = state.selection
        const atEnd = was[0] === value.length && was[1] === value.length
        editor().value = reply.english
        if (atEnd) position(reply.english.length)
        else position(Math.min(was[0], reply.english.length), Math.min(was[1], reply.english.length))
        state.last = reply.english
        pictureLine()
        drafts.get(page)[state.index].value = reply.english
      }
      sound(reply.event ? 'place' : 'back', 2)
    }
    info.scrollIntoView({ block: 'nearest' })
  }
  pop.addEventListener('input', (e) => {
    if (inWriter() && e.target === editor()) store()
  })
  pop.addEventListener('keydown', (e) => {
    if (!inWriter() || e.target !== editor() || e.isComposing || e.key !== 'Enter') return
    e.preventDefault()
    editor().blur()
    if (!state.duel) check(false)
  })
  pop.addEventListener('click', (e) => {
    if (!inWriter()) return
    const b = e.target.closest('button')
    if (!b || b.disabled) return
    if (b.closest('#pictureLine')) {
      e.stopPropagation()
      const at = Number(b.dataset.slot)
      position(at === state.selection[0] ? editor().value.length : at)
      markPosition(true)
      return
    }
    const { ink, add, tab } = b.dataset
    if (tab !== undefined) {
      e.stopPropagation()
      pop.querySelector('.w-words').dataset.group = tab
      for (const button of pop.querySelectorAll('[data-tab]'))
        button.setAttribute('aria-pressed', String(button === b))
      return
    }
    if (!ink && !add) return
    e.stopPropagation()
    if (add) insert(add)
    else if (ink === 'undo' && state.undo.length) {
      editor().value = state.undo.pop()
      position(editor().value.length)
      update()
    } else if (ink === 'clear') replace('')
    else if (ink === 'check') check(false)
    else if (ink === 'submit') check(true)
    else if (ink.startsWith('mark') && state.teacher) check(true, Number(ink.slice(4)))
  })
  const stop = wordDrag(pop, {
    enabled: inWriter,
    source: (node) => {
      const start = node.closest('[data-add]')
      if (start) return { start, word: start.dataset.add }
    },
    target: (node) => node.closest('#mySentence, #pictureLine button, #pictureLine'),
    drop: (card, at) => {
      if (at >= 0) position(at)
      else if (at === -2) position(editor().value.length)
      insert(card.word)
    },
  })
  pop.addEventListener('close', () => {
    stop()
    if (!pop.open) state = null
  })
  return { show }
}
