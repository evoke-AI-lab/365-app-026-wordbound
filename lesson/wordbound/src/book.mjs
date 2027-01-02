import {downloadFailed} from '../download.js'
import { stories, storyFor, storyWords, storyParts } from './tales.mjs'
import {
  passiveForm,
  storyGrade,
  storyHint,
  storyTotal,
  storyProgress,
  storyPlans,
  rewrites,
  moveWord,
  lineEnglish,
} from './story.mjs'
import { pictureCSS, pictureMarkup, pictureOrder, pictureId } from './pictures.mjs'
import { icon } from './icons.mjs'
import { createWriter } from './writer.mjs'
import { maxDescription } from './describe.mjs'
import { effect, chime } from './magic.mjs'
import { wordPainting } from './wordart.mjs'
import { wordDrag } from './drag.mjs'

function freshPage(s) {
  return {
    rows: Array.from({ length: s.count }, () => Array(s.width).fill(null)),
    hits: Array(s.count).fill(null),
    written: Array(s.count).fill(null),
    passives: Array(s.count).fill(false),
    index: 0,
    cursor: 0,
    undo: [],
    last: null,
  }
}
function storyTone(w) {
  const k = storyWords[w].part
  if (k === 'transitive' || k === 'intransitive') return 'ember'
  if (['adjective', 'modifier', 'adverb'].includes(k)) return 'iris'
  if (['article', 'number', 'preposition'].includes(k)) return 'sky'
  return 'fern'
}
function storyCardArt(w) {
  return wordPainting(w, 'b-ill')
}
function storyPoints(p) {
  return p.hits.reduce((sum, r) => sum + (r?.score || 0), 0)
}
function pageTitle(s) {
  return 'Chapter ' + s.number
}
function storyEnglish(row, index) {
  const text = row[index]
  if (!text) return ''
  const start = index === 0 ? text[0].toUpperCase() + text.slice(1) : text
  const comma = storyWords[row[0]]?.part === 'adverb' ? 0 : row[0] === 'through' ? 1 : -1
  return start + (index === comma ? ',' : '')
}

export function createStoryBook({
  dialog,
  closePanel,
  saveFile,
  say,
  reduced,
  getSound,
  toggleSound,
  classic,
  go,
  resetAll,
}) {
  const el = (id) => document.getElementById(id)
  const root = el('book'),
    pop = el('panel')
  // A teacher-made copy starts from the original unplayed template. All
  // drafts, attempts, hints and the two teams' cards live in this tab only.
  const drafts = new Map(),
    wins = new Map(),
    results = new Map()
  let s = null,
    p = null,
    pictureFirst = true,
    teacherReview = false,
    locked = false,
    epoch = 0,
    duelState = null,
    readingId = null
  const sound = (key, n) => {
    if (getSound()) chime(key, n)
  }
  const button = (op, text, ico = '', style = 'secondary') =>
    `<button class="${style}" data-book="${op}">${ico ? icon(ico) : ''}${text}</button>`
  const entries = () => stories.filter((x) => wins.has(x.id))
  const framesNow = () => pictureOrder(s, p.rows, p.written)
  const currentFrame = () => framesNow()[p.index]
  const artIds = (i = p.index) => p.written[i]?.ids || p.rows[i]
  const ownLine = () => p.written[p.index]
  const progress = (hits = p.hits) => storyProgress(s, hits)
  const description = (i = currentFrame()) => (pictureFirst ? s.pictures[i].ask : s.text)
  const pictureSwitch = () => button('picture', pictureFirst ? 'Read the scene' : 'Picture clues', 'pages')
  const activeRow = () => p.rows[p.index]
  const rowFull = () => !!ownLine() || activeRow().every(Boolean)
  const teamName = () => (duelState?.a ? 'Team B' : 'Team A')
  const lineNumber = (i) => 'Line ' + (i + 1)
  const isPassive = () => p.passives[p.index]
  const lineText = (i) =>
    p.written[i]?.english || (p.passives[i] ? passiveForm(p.rows[i]).english : lineEnglish(p.rows[i]))
  const sentenceCount = () => s.count + ' sentence' + (s.count === 1 ? '' : 's')
  const artwork = (x) =>
    `<span role="img" aria-label="${x.alt}" class="b-picture painting${x.number}"></span>`
  const clearNotice = () => {
    if (s) el('bookNote').classList.remove('message')
  }
  const lastHit = () => p.hits[p.index]
  const complete = () => p.hits.every(Boolean)
  function nav() {
    document.body.classList.toggle('storyMode', !!s)
    document.body.classList.toggle('storyDuel', !!duelState)
    root.hidden = !s
    el('play').hidden = !!s
    // The story changes language inside the activity. The portal keeps its own locale.
    root.closest('[data-dd365-work]').lang = s ? 'en' : 'zh-HK'
    const homeLink = document.querySelector('[data-home-label]')
    if (homeLink) homeLink.setAttribute('aria-label', s ? homeLink.dataset.storyLabel : homeLink.dataset.homeLabel)
    const credits = document.querySelector('footer[data-story-source]')
    if (credits) {
      const text = credits.dataset
      credits.lang = s ? 'en' : text.locale
      credits.querySelector('a').firstChild.nodeValue = s ? text.storySource : text.localSource
      credits.querySelector('.sr-only').textContent = s ? text.storyTab : text.localTab
    }
    root.setAttribute('aria-label', 'Star Valley story challenge')
    document.querySelector('.brand small').textContent = s ? 'DD365  ✦  Star Valley' : 'DD365  ✦  故事冒險'
    document.querySelector('.brand').title = s ? 'Open chapters' : '回到星燈谷故事冒險'
    const nav = document.querySelector('nav')
    nav.setAttribute('aria-label', s ? 'Game menu' : '遊戲選單')
    nav.querySelector('.arenaNav').innerHTML =
      icon('swords') + (s ? (duelState ? 'End' : 'Duel') : '<span class="wideOnly">同桌</span>對戰')
    nav.querySelector('[data-do=levels]').innerHTML = icon('grid') + (s ? 'Map' : '關卡')
    nav.querySelector('[data-do=history]').innerHTML = icon(s ? 'pages' : 'cup') + (s ? 'Book' : '戰績')
    nav.querySelector('[data-do=teacher]').innerHTML =
      icon('book') + (s ? 'Teach' : '教師<span class="wideOnly">手記</span>')
    el('sound').setAttribute('aria-label', s ? 'Sound' : '音效')
    el('sound').title = s
      ? getSound()
        ? 'Mute sound'
        : 'Turn on sound'
      : getSound()
        ? '關閉音效'
        : '開啟音效'
  }
  function open(next) {
    stopDrag()
    epoch++
    locked = false
    root.inert = false
    el('fx').replaceChildren()
    closePanel()
    duelState = null
    s = next
    if (!drafts.has(s.id)) drafts.set(s.id, freshPage(s))
    p = drafts.get(s.id)
    nav()
    document.title = s.id + ' ' + s.title + ' · Wordbound Star Valley'
    layout()
    window.scrollTo(0, 0)
    say(pageTitle(s) + '. ' + s.title + '. ' + description() + ' ' + s.bank.length + ' cards.')
  }
  function leave() {
    // A practice deep link can be the first view of the English story shell.
    if (!s) {
      if (el('play').hidden) nav()
      return
    }
    stopDrag()
    epoch++
    locked = false
    s = null
    duelState = null
    p = null
    root.innerHTML = ''
    root.inert = false
    nav()
  }
  function purge() {
    drafts.clear()
    wins.clear()
    results.clear()
    teacherReview = false
    pictureFirst = true
    duelState = null
  }
  function layout() {
    root.dataset.chapter = s.id
    root.dataset.size = s.bank.length
    root.className = 'b-book ' + (s.number <= 3 ? 'withArt' : 'manyWords')
    const marks = stories
      .map((x) => `<i class="${x === s ? 'now' : ''} ${wins.has(x.id) && !duelState ? 'earned' : ''}"></i>`)
      .join('')
    root.innerHTML = `<div class="b-top">
      <button class="b-window" data-book="enlarge">
        <i class="b-picture"></i><span class="b-target" id="storyFoe" aria-hidden="true"></span>
        <span class="b-zoom">${icon('expand')}</span>
        <span class="b-boss">
          <span class="b-enemy">${icon('shield')} <b>${s.boss}</b><span class="b-hp" id="foeHp"></span></span>
          <span class="b-track"><i id="bossBar"></i></span>
        </span>
      </button>
      ${button('write', 'My words', 'pen', 'w-open')}
      <section class="b-text" aria-labelledby="chapterTitle">
        <div class="b-eyebrow"><button class="b-chapter" data-book="${duelState ? 'duel' : 'map'}">${icon('book')} ${duelState ? teamName() + ' · Duel' : pageTitle(s)} <b>⌄</b></button><span class="b-marks" aria-hidden="true">${marks}</span></div>
        <h1 id="chapterTitle">${s.title}</h1>
        <p id="lineQuestion" aria-live="polite" aria-atomic="true"></p>
        <div class="b-detail"><span>${s.bank.length} cards</span><i></i><span>${sentenceCount()}</span><i></i><span>${s.perHit} per card line</span></div>
      </section></div>
      <section class="b-desk" aria-label="Describe the scene">
        <div class="b-tools">
          <div class="b-progress" id="bProgress"></div>
          <div class="b-options">
          ${duelState ? '' : button('gloss', 'Words', 'book', 'b-option') + button('hint', 'Hint', 'bulb', 'b-option')}
          ${button('undo', 'Undo', 'undo', 'b-option') + button('clear', 'Clear', 'refresh', 'b-option')}</div>
        </div>
        <div class="b-tray" id="storyTray" role="group" aria-label="Drag words into these slots"></div>
        <section class="b-bank" id="storyBank" aria-label="Story cards"></section>
        <div class="b-castbar">
        <span class="b-note" id="bookNote"></span>
        <button class="primary b-cast" id="storyCast" data-book="cast"></button>
        ${button('write', 'My words', 'pen', 'w-compact')}
        <button id="lineTool" class="b-option b-help" data-book="help">${icon('info')}Help</button>
        </div>
      </section>`
    const target = el('storyFoe')
    if (s.count === 1) {
      target.style.left = s.target[0] + '%'
      target.style.top = s.target[1] + '%'
    } else {
      // Aim at the guardian, never at a child, a friend or an animal in the clue.
      target.classList.add('b-guardian', 'painting' + s.number)
      const centre = (point, scale) => Math.min(100, Math.max(0, (point * scale - 50) / (scale - 1))) + '%'
      target.style.backgroundPosition = centre(s.target[0], 2.4 * 3.1) + ' ' + centre(s.target[1], 3.1)
    }
    updateBoard()
  }
  function hp({ score, left, missing }) {
    el('foeHp').textContent = duelState
      ? 'Goal ' + s.hp
      : missing && score >= s.hp
        ? missing + ' more ' + (missing === 1 ? 'picture' : 'pictures')
        : left + ' / ' + s.hp
    el('bossBar').style.transform = 'scaleX(' + (duelState ? 1 : left / s.hp) + ')'
    root.classList.toggle('cleared', !duelState && left === 0)
  }
  function slots(form) {
    const row = activeRow()
    const cues = s.number === 1 ? ['Who?', 'Action', 'What?'] : null
    return (
      row
        .map((w, i) => {
          const live = i === p.cursor
          const phrase = form?.slot === i
          const desc = w ? 'Remove ' + (phrase ? form.phrase : w) : 'Slot ' + (i + 1)
          const label = phrase
            ? `<b class="b-verb-phrase" lang="en"><small>${form.auxiliary}</small> ${form.participle} <small>by</small></b>`
            : w
              ? `<b lang="en" class="len${w.length}">${storyEnglish(row, i)}</b>`
              : `<span>${live ? '+ ' : ''}${cues ? cues[i] : String(i + 1).padStart(2, '0')}</span>`
          return `<button data-port="${i}" class="b-slot ${w ? 'has t-' + storyTone(w) : ''} ${live ? 'next' : ''}" aria-label="${desc}" ${live ? 'aria-current="true"' : ''}>${w ? wordPainting(w, 'b-chosen') : ''}${label}</button>`
        })
        .join('') + '<span class="b-stop" aria-hidden="true">.</span>'
    )
  }
  function bank() {
    return s.bank
      .map((word, i) => {
        const card = storyWords[word],
          position = p.rows.findIndex((r) => r.includes(word)),
          reserved = p.written.findIndex((line) => line && s.pictures[line.frame].key === word),
          used = position >= 0 || reserved >= 0
        const other = used && position !== p.index
        const tag = storyParts[card.part]
        const badge =
          reserved >= 0
            ? lineNumber(reserved)
            : other
              ? lineNumber(position)
              : used
                ? 'Slot ' + (activeRow().indexOf(word) + 1)
                : ''
        return `<button class="b-card t-${storyTone(word)} ${used ? 'spent' : ''} ${other ? 'elsewhere' : ''}" data-word="${word}"
        aria-pressed="${used}" aria-label="${other ? 'See ' + badge : used ? 'Return' : 'Choose'} ${word}, ${tag}">
        ${storyCardArt(word)}
        <span class="b-face"><b lang="en" class="len${word.length}">${word}</b><small>${used && s.number > 3 ? badge : tag}</small></span>
        ${used ? `<span class="b-stamp">${icon('check')}${badge}</span>` : ''}
        </button>`
      })
      .join('')
  }

  function updatePicture() {
    const frame = currentFrame()
    const win = root.querySelector('.b-window')
    const previous = win.querySelector('.b-picture')
    if (previous.dataset.art !== String(pictureId(s, frame, artIds()))) {
      previous.outerHTML = pictureMarkup(s, frame, 'b-picture', artIds())
      el('lineQuestion').textContent = description(frame)
    }
    win.setAttribute(
      'aria-label',
      'Enlarge picture. ' +
        lineNumber(p.index) +
        '. ' +
        win.querySelector('.b-picture').getAttribute('aria-label')
    )
  }

  function updateBoard(focus) {
    updatePicture()
    hp(progress())
    el('bProgress').innerHTML =
      `<span class="b-lineLabel">${s.count === 1 ? 'Your sentence' : 'Line ' + (p.index + 1) + ' / ' + s.count}</span>${s.count > 1 ? p.rows.map((r, i) => `<button class="b-tab ${p.index === i ? 'selected' : ''} ${p.hits[i] ? (duelState || p.hits[i].exact ? 'done' : 'partial') : ''}" data-line="${i}" aria-label="Edit ${lineNumber(i)}${p.hits[i] && !duelState ? ', ' + p.hits[i].score + ' damage' : ''}" aria-pressed="${p.index === i}"><b>${i + 1}</b></button>`).join('') : ''}`
    const written = ownLine()
    const tray = el('storyTray')
    tray.className = written ? 'b-tray w-written' : 'b-tray ports' + s.width
    tray.setAttribute('aria-label', written ? 'Your own sentence' : 'Drag words into these slots')
    const form = !written && rowFull() ? passiveForm(activeRow()) : null
    tray.innerHTML = written
      ? `<button data-book="write">${icon('pen')}<span>${written.english}</span></button>`
      : slots(isPassive() ? form : null)
    el('storyBank').classList.toggle('w-replace', !!written)
    el('storyBank').innerHTML = written
      ? `<div>${button('write', 'Edit words', 'pen')}${button('clear', 'Use cards', 'grid')}</div>`
      : bank()
    const tool = el('lineTool')
    const target = isPassive() ? 'Active' : 'Passive'
    tool.dataset.book = form ? 'voice' : 'help'
    tool.innerHTML = form ? icon('swap') + target : icon('info') + 'Help'
    tool.title = form
      ? 'Use ' +
        target.toLowerCase() +
        ' voice · ' +
        (isPassive() ? lineEnglish(activeRow()) : form.english)
      : 'How to play'
    tool.setAttribute('aria-label', tool.title)
    root.querySelector('[data-book=clear]').disabled = !written && !activeRow().some(Boolean)
    root.querySelector('[data-book=undo]').disabled = !p.undo.length
    const fire = el('storyCast')
    const review = complete() && !duelState
    fire.disabled = !rowFull() || locked
    fire.innerHTML =
      icon(review ? 'book' : 'swords') +
      (duelState
        ? p.hits.filter(Boolean).length === s.count - 1 && !lastHit()
          ? 'Review story'
          : 'Keep line'
        : review
          ? 'View result'
          : lastHit()
            ? 'Review line'
            : 'Attack')
    clearNotice()
    const left = written ? 0 : activeRow().filter((x) => !x).length
    const desc =
      s.number === 1
        ? 'Tap the cards or try My words for more damage.'
        : s.width + ' cards per line, or try My words.'
    const note = el('bookNote')
    if (!review && !left) note.lang = 'en'
    else note.removeAttribute('lang')
    note.textContent = review
      ? 'Damage ' + storyPoints(p) + ' · Goal ' + s.hp
      : written
        ? duelState
          ? 'Line saved. Scores appear at the end.'
          : written.score + ' damage · Edit to try another sentence.'
        : !left
          ? lineText(p.index)
          : left === s.width
            ? desc
            : 'Choose ' + left + ' more ' + (left === 1 ? 'card.' : 'cards.')
    if (focus) root.querySelector(focus)?.focus({ preventScroll: true })
  }
  function notice(text) {
    el('bookNote').removeAttribute('lang')
    el('bookNote').textContent = text
    el('bookNote').classList.add('message')
    say(text)
  }
  function chooseLine(i) {
    if (!p.rows[i]) return
    closePanel()
    p.index = i
    p.cursor = activeRow().indexOf(null)
    updateBoard()
    say(lineNumber(i) + '. ' + (lastHit()?.english || description()))
  }
  function record() {
    // Rows and hit objects are immutable after assignment.
    p.undo.push({
      rows: p.rows,
      hits: p.hits,
      written: p.written,
      passives: p.passives,
      index: p.index,
      cursor: p.cursor,
    })
    if (p.undo.length > 80) p.undo.shift()
  }
  function change(rows, index, cursor, focus, voice) {
    if (rows === p.rows && voice === undefined) return
    record()
    const before = storyPoints(p)
    const changed = rows.map((row, i) => row.some((w, j) => w !== p.rows[i][j]))
    const passives = p.passives.map((value, i) =>
      i === index && voice !== undefined ? voice : changed[i] ? false : value
    )
    p.hits = p.hits.map((r, i) => (changed[i] || passives[i] !== p.passives[i] ? null : r))
    p.passives = passives
    p.rows = rows
    p.index = index
    p.cursor = cursor
    updateBoard(focus)
    if (before > storyPoints(p) && !duelState && cursor !== -1)
      notice('Attack again to score the new line.')
  }
  function changeVoice(i = p.index, swap = false) {
    const row = p.rows[i]
    const option = passiveForm(row)
    if (!option) return
    closePanel()
    const next = swap ? p.rows.map((r, n) => (n === i ? option.reverse : r)) : p.rows
    change(next, i, -1, '#storyCast', swap ? p.passives[i] : !p.passives[i])
    sound('place', i + 1)
    say((isPassive() ? 'Passive. ' : 'Active. ') + lineText(i))
  }
  function put(w, i, focus) {
    if (ownLine()) return
    const held = p.written.findIndex((line) => line && s.pictures[line.frame].key === w)
    if (held >= 0)
      return notice('That picture is in ' + lineNumber(held) + '. Try another card or My words.')
    const rows = moveWord(s, p.rows, p.index, i, w)
    if (rows === p.rows) return
    let next = rows[p.index].findIndex((x, k) => k > i && !x)
    if (next < 0) next = rows[p.index].indexOf(null)
    change(rows, p.index, next, focus)
    if (!reduced())
      root
        .querySelector('[data-port="' + i + '"]')
        ?.animate?.(
          [{ transform: 'scale(.86)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }],
          { duration: 205 }
        )
    sound('place', i + 1)
    say(w + ' in slot ' + (i + 1) + '.' + (next === -1 ? ' Ready.' : ''))
  }
  function take(i, focus) {
    const w = activeRow()[i]
    if (!w) {
      p.cursor = i
      updateBoard(focus)
      return
    }
    const rows = p.rows.map((r) => r.slice())
    rows[p.index][i] = null
    change(rows, p.index, i, focus)
    sound('back')
    say('Returned ' + w)
  }
  function chooseWord(word, key) {
    const written = p.written.findIndex((line) => line && s.pictures[line.frame].key === word)
    if (written >= 0) return chooseLine(written)
    const at = p.rows.findIndex((r) => r.includes(word))
    const focus = key ? '[data-word="' + word + '"]' : ''
    if (at === p.index) take(activeRow().indexOf(word), focus)
    else if (at !== -1) chooseLine(at)
    else if (p.cursor !== -1) {
      put(word, p.cursor, focus)
      if (rowFull() && key) el('storyCast').focus({ preventScroll: true })
    } else notice('Tap a word to remove it, or drag to swap.')
  }
  function back() {
    if (!p.undo.length) return
    Object.assign(p, p.undo.pop())
    sound('back')
    updateBoard()
    say('Undone.')
  }
  function clear() {
    if (ownLine()) {
      record()
      p.written = p.written.map((line, i) => (p.index === i ? null : line))
      p.hits = p.hits.map((hit, i) => (p.index === i ? null : hit))
      p.cursor = 0
      updateBoard()
      sound('back')
      return
    }
    if (!activeRow().some(Boolean)) return
    const rows = p.rows.slice()
    rows[p.index] = Array(s.width).fill(null)
    change(rows, p.index, 0)
    sound('back')
  }
  const stopDrag = wordDrag(root, {
    enabled: () => s && !locked && !pop.open,
    source(node) {
      const start = node.closest('[data-word],[data-port]')
      if (!start || !s) return
      const inSlot = start.dataset.port !== undefined
      const word = inSlot ? activeRow()[Number(start.dataset.port)] : start.dataset.word
      return { start, word, inSlot }
    },
    target: (node) => node.closest('[data-port],#storyBank'),
    drop: (state, index) => put(state.word, index),
    back: (state) => take(Number(state.start.dataset.port)),
  })
  function nextOpen() {
    const next = p.hits.findIndex((x, i) => !x && i > p.index)
    return next >= 0 ? next : p.hits.indexOf(null)
  }
  const writer = createWriter({
    pop,
    dialog,
    sound,
    say,
    submit(report) {
      closePanel()
      record()
      p.written = p.written.map((line, i) => (i === p.index ? report : line))
      p.rows = p.rows.map((row, i) => (i === p.index ? Array(s.width).fill(null) : row))
      p.passives = p.passives.map((passive, i) => (i === p.index ? false : passive))
      p.hits = p.hits.map((hit, i) => (i === p.index ? null : hit))
      p.cursor = -1
      updateBoard()
      cast()
    },
  })
  function write(index = p.index) {
    if (!p.rows[index]) return
    if (index !== p.index) chooseLine(index)
    const seed = rowFull() ? lineText(index) : activeRow().filter(Boolean).join(' ')
    writer.show({
      s,
      page: p,
      index,
      frame: currentFrame(),
      ids: artIds(),
      seed,
      duel: !!duelState,
      teacher: teacherReview,
    })
  }
  function cast() {
    if (locked || !rowFull() || pop.open) return
    if (!duelState && lastHit()) {
      if (complete()) finish()
      else explain(lastHit())
      return
    }
    const report = ownLine() || storyGrade(s, activeRow(), isPassive())
    if (duelState) {
      submitTeam(report)
      return
    }
    if (!report.valid) {
      sound('back')
      if (!reduced())
        el('storyTray').animate?.(
          [{ transform: 'translateX(-4px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }],
          { duration: 195 }
        )
      explain(report)
      return
    }
    const stamp = ++epoch
    const after = progress(p.hits.map((hit, i) => (i === p.index ? report : hit)))
    locked = true
    root.inert = true
    el('storyCast').disabled = true
    const immediate = reduced()
    const winning = after.won
    if (!immediate) {
      sound('cast')
      const source = report.written
        ? el('storyTray')
        : root.querySelector('[data-port="' + report.ids.indexOf(report.verb) + '"]')
      effect(el('storyFoe'), source, el('fx'), report.score, winning, s.spell)
      el('storyFoe').parentElement.animate?.(
        [{ filter: 'brightness(1)' }, { filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }],
        { delay: 209, duration: 235 }
      )
    }
    window.setTimeout(
      () => {
        if (epoch !== stamp) return
        hp(after)
        sound(winning ? 'win' : 'hit')
      },
      immediate ? 0 : 215
    )
    window.setTimeout(
      () => {
        if (epoch !== stamp) return
        locked = false
        root.inert = false
        p.hits = p.hits.map((r, i) => (p.index === i ? report : r))
        p.last = report
        if (complete()) {
          updateBoard()
          finish(true)
        } else if (!report.exact) {
          updateBoard()
          explain(report)
        } else {
          chooseLine(nextOpen())
          notice('+' + report.score + ' · ' + report.english)
        }
      },
      immediate ? 12 : winning ? 1010 : 799
    )
  }

  function clauseNotes(c) {
    const parts = []
    if (c.passive) {
      parts.push(
        'Receives the action · ' + c.subject.text,
        'Passive verb · ' + c.action.replaceAll('_', ' ')
      )
      if (c.actor) parts.push('Does the action · ' + c.actor.text)
    } else {
      parts.push((c.existential ? 'What we can see' : 'Subject') + ' · ' + c.subject.text)
      if (c.action === 'be' || c.action === 'name') {
        if (c.traits.length || c.object)
          parts.push('Description · ' + (c.object?.text || c.traits.join(' and ')))
      } else if (!c.existential) {
        parts.push('Base verb · ' + c.action.replaceAll('_', ' '))
        if (c.object) parts.push('Object · ' + c.object.text)
      }
    }
    if (c.places.length) parts.push('Phrases · ' + c.places.map((place) => place.text).join(', '))
    if (c.adverbs.length) parts.push('How or when · ' + c.adverbs.join(', '))
    return `<p>${parts.join('<br>')}</p>`
  }
  function details(r, open = false) {
    if (!r.valid) return `<p class="insight">${r.why}</p>`
    if (r.written) {
      const evidence = r.evidence?.length
        ? `<p class="w-evidence">${icon('star')} ${r.evidence.join(' · ')}</p>`
        : ''
      if (r.teacher) return `<p>${r.feedback}</p>`
      return (
        evidence +
        `<details class="parse" ${open ? 'open' : ''}><summary>How the sentence works</summary>
      ${r.clauses.map(clauseNotes).join('')}</details>`
      )
    }
    return `<details class="parse" ${open ? 'open' : ''}><summary>How the sentence works</summary><dl>
      ${r.roles.map((t) => `<div><dt lang="en">${t.word}</dt><dd>${t.label} · ${t.part}</dd><dd>${t.meaning}</dd></div>`).join('')}</dl>
      <p>Verb form · <span lang="en">${storyWords[r.verb].base} → ${r.passive ? passiveForm(r.ids).phrase : r.verb}</span></p>
    </details>`
  }
  function breakdownChips(r) {
    return r.valid
      ? `<div class="awards">${r.points.map(([name, n]) => `<span class="award ${n ? 'matched' : 'miss'}">${icon(n ? 'check' : 'close')}${name} +${n}</span>`).join('')}</div>`
      : ''
  }
  function repair(r, index) {
    if (!r.flip) return ''
    const activeFirst = r.passive
    return `<div class="b-repairs">
      <button data-repair="voice" data-at="${index}"><span>${icon('swap')} Use ${activeFirst ? 'active' : 'passive'} voice</span><b lang="en">${r.flip.other}</b></button>
      <button data-repair="swap" data-at="${index}"><span>${icon('swap')} Swap the two sides</span><b lang="en">${activeFirst ? passiveForm(r.flip.swap).english : lineEnglish(r.flip.swap)}</b></button>
      </div>`
  }
  function explain(r) {
    const ok = r.valid
    dialog(
      ok
        ? r.exact
          ? 'A direct hit!'
          : r.written && r.event
            ? 'Your idea fits!'
            : r.flip
              ? 'Who did what?'
              : 'Look at the picture again'
        : 'Try a new order',
      `<div class="scoreline"><strong>${r.score} <small>/ ${r.written ? maxDescription : s.perHit}</small></strong><span>${lineNumber(p.index)}</span></div>
      <p lang="en" class="translation">${r.english || ''}</p>${breakdownChips(r)}
      <p class="insight">${ok ? r.feedback : r.why}</p>
      ${repair(r, p.index)}${ok ? details(r) : ''}
      <div class="actions">${button(r.written ? 'write' : 'close', 'Edit line', 'undo', r.exact || r.flip ? 'secondary' : 'primary')}
      ${ok && nextOpen() >= 0 ? button('continue', 'Keep & continue', 'next', r.exact ? 'primary' : 'secondary') : button('hint', 'Hint', 'bulb')}</div>
      ${r.written ? '' : button('write', 'Try My words', 'pen', 'plain')}`,
      'result'
    )
  }
  function wordGuide(words) {
    return `<div class="b-lex">${words
      .map((w) => {
        const entry = storyWords[w]
        return `<div>${wordPainting(w)}<b lang="en">${w}</b><small>${storyParts[entry.part]}${entry.base ? ' · from ' + entry.base : ''}</small><span>${entry.meaning}</span></div>`
      })
      .join('')}</div>`
  }
  function dictionary() {
    dialog(
      'Word guide',
      wordGuide(s.bank) +
        `<div class="actions">${button('close', 'Back to the cards', 'undo', 'primary')}</div>`,
      'wide'
    )
  }
  function hint() {
    if (ownLine()) return write()
    const help = storyHint(s, p.rows, p.index, p.passives, p.written)
    if (help.conflict !== undefined) {
      dialog(
        'Check another line',
        `<p>Some cards you need are in ${lineNumber(help.conflict)}. Read it again or return its cards and try a new order.</p>
        <div class="actions">${button('close', 'Keep trying')}<button class="primary" data-line="${help.conflict}">Edit ${lineNumber(help.conflict)} ${icon('undo')}</button></div>`
      )
      return
    }
    const pool = s.bank.filter(
      (w) =>
        !p.written.some((entry) => entry && s.pictures[entry.frame].key === w) &&
        p.rows.every((r, i) => i === p.index || !r.includes(w))
    )
    const ready = help.at === -1 && !help.changeVoice
    const voice = help.passive ? 'passive' : 'active'
    const cue = ready
      ? 'Your sentence fits the picture. Try an attack.'
      : help.changeVoice
        ? 'Keep the cards in place. Try the ' + voice + ' voice to change who does the action.'
        : help.clue
    dialog(
      'Look for a clue',
      `${s.count > 1 ? pictureMarkup(s, help.frame, 'b-hintshot', help.ids) : ''}<p class="insight">${cue}</p>
      ${!ready && !help.changeVoice ? '<p class="note">Try one card. You can tap Undo.</p>' : ''}
      <div class="actions">${button('close', 'Back', 'undo')}${ready ? '' : help.changeVoice ? button('voice', 'Try ' + voice, 'swap', 'primary') : button('tip', 'Place one card', 'bulb', 'primary')}</div>
      <h3>Available cards</h3>${wordGuide(pool)}`
    )
  }
  function tip() {
    const help = storyHint(s, p.rows, p.index, p.passives, p.written)
    if (help.at == null || help.at === -1) return closePanel()
    closePanel()
    const word = help.ids[help.at]
    put(word, help.at)
    if (!rowFull()) notice('Slot ' + (help.at + 1) + ' · ' + word)
    else if (help.passive) notice('Try Passive to keep this word order.')
  }
  function renderRow(r, i, edit = true) {
    return `<section class="b-result-row">
      <div class="reportTitle"><span>${lineNumber(i)} · ${r.score} / ${r.written ? maxDescription : s.perHit}</span>
      ${edit ? `<button data-write-line="${i}">${icon('pen')}My words</button><button data-line="${i}">${icon('undo')}Edit</button>` : ''}</div>
      <p class="translation" lang="en">${r.english}</p>
      ${breakdownChips(r)}${r.valid && !r.exact ? `<p>${r.feedback}</p>` : ''}${edit ? repair(r, i) : ''}${details(r)}</section>`
  }
  function finish(save = false) {
    const final = storyTotal(s, p.rows, p.passives, p.written)
    if (!final.complete) return
    const won = final.won,
      next = stories[s.number]
    const earlier = results.get(s.id)
    if (!earlier || (won && !earlier.won) || (won === earlier.won && earlier.score <= final.score))
      results.set(s.id, final)
    // Reviewing a result must preserve the reading order and version chosen in the book.
    if (won && (save || !wins.has(s.id))) {
      const previous = wins.get(s.id)
      const key = final.lines
        .map((l) => l.english)
        .sort()
        .join(' ')
      const pages = previous?.pages || []
      const saved = pages.find((r) => r.key === key)
      if (!saved) pages.push({ key, lines: final.lines })
      wins.set(s.id, { lines: saved?.lines || final.lines, pages: pages.slice(-10) })
      root.querySelector('.b-marks .now').classList.add('earned')
    }
    const offScene = final.lines.findIndex((r) => !r.event || (!r.written && !r.exact))
    const missed = offScene >= 0 ? offScene : final.lines.findIndex((r) => !r.exact)
    const newVersion = wins.get(s.id)?.pages.length > 1
    const lead = won
      ? `<div class="b-reward">${artwork(s)}<div>${icon('star')} ${save && newVersion ? 'New version saved' : 'Page saved'} · ${wins.size} / 7</div></div>
      <p class="b-after">${s.after}</p>`
      : `<p class="insight">${final.score >= s.hp ? 'You have enough points. Each picture needs a matching line.' : s.hp - final.score + ' shield points left.'} Review ${lineNumber(missed)} below.</p>`
    const actions = won
      ? `<div class="actions">${button('retry', 'Retell', 'refresh')}
        ${next ? button('next', 'Next chapter', 'next', 'primary') : button('library', 'Read story', 'book', 'primary')}</div>`
      : `<div class="actions">${button('help', 'Scoring', 'info')}<button class="primary" data-line="${missed}">${icon('undo')}Edit ${lineNumber(missed)}</button></div>`
    const story = final.lines.map((r) => r.english).join(' ')
    dialog(
      won ? (next ? 'Shield broken!' : 'The stars are back!') : 'A closer look',
      `<div class="scoreline"><strong>${final.score} <small>${final.score > s.hp ? '· goal' : '/'} ${s.hp}</small></strong><span>${s.boss}</span></div>
      ${lead}${won ? `<p class="b-reading" lang="en">${story}</p>` : ''}${actions}
      ${won ? `<p class="note">${s.question}</p><button class="w-improve" data-write-line="${p.index}">${icon('pen')} Tell it another way</button>` : ''}
      <details class="b-review" ${won ? '' : 'open'}><summary>Damage by sentence</summary>${final.lines.map((r, i) => renderRow(r, i)).join('')}</details>
      ${won && next ? button('library', 'My book', 'pages', 'plain') : ''}`,
      'result b-end ' + (won ? 'won' : '')
    )
  }
  function replay() {
    drafts.set(s.id, freshPage(s))
    open(s)
  }
  function map() {
    const entry = (x) => {
      const draft = drafts.get(x.id)
      const state = wins.has(x.id)
        ? 'Done'
        : draft && (draft.rows.flat().some(Boolean) || draft.written.some(Boolean))
          ? 'Resume'
          : ''
      return `<button class="b-map-item ${s === x ? 'current' : ''}" data-story="${x.id}">${artwork(x)}
        <span><small>${x.id} · ${x.bank.length} cards · ${x.count} ${x.count === 1 ? 'line' : 'lines'}</small><b>${x.title}</b></span>
        <em>${state || icon('next')}</em></button>`
    }
    dialog(
      'Star Valley',
      `<div class="b-map-head"><p>Help Pip find the stars.</p>${button('classic', 'Bilingual drills', 'grid')}</div>
      <div class="b-map">${stories.map(entry).join('')}</div>
      <form id="findCode"><label for="code">Code</label><input id="code" placeholder="S01 or W01" maxlength="42" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="secondary">Go</button></form><small role="status" id="badCode"></small>`,
      'wide'
    )
  }
  function help() {
    dialog(
      'How to play',
      `<div class="guide">
      <h3>Look at the picture</h3><p>For a card line, use ${s.width} cards. Use each card once. ${s.count > 1 ? 'Each line has a picture. Tap a number to see it. Tap the picture to see them all. You can tell the story in any order.' : 'What did Pip do? Tap the cards in order.'}</p>
      <h3>Build a sentence</h3><p>Tap or drag a card into a space. Tap a word to take it back. Drag one word onto another to change places. ${s.count > 1 ? 'Tap Book to read your lines.' : ''}</p>
      <h3>Who does the action?</h3><p>In an active sentence, the subject does the action. If the subject receives the action, try Passive when it appears. The verb card adds “was” or “were” and “by”. Your cards stay in place.</p>
      <p lang="en">Vines trapped rabbits. → Rabbits were trapped by vines.</p>
      <h3>Try My words</h3><p>Tap My words on a picture. Type your own line or use the extra words as often as you like. Check it before you attack. You can mix cards and your own lines.</p>
      <h3>Attack the shield</h3><p>Earn 10 for grammar and 20 more for a picture match. A card line can earn ${s.perHit}. In My words each new detail adds 10, up to 70 in all. ${s.width === 5 ? 'The first detail earns 20 here.' : ''} Try a colour, a number, a place or how it happens. New hits replace old ones.</p>
      <p>Match every picture. Extra points on one line can help a shorter line in My words. A name alone earns less. Ask your teacher about words the game does not know.</p>
      <p>Deal ${s.hp} damage to save this page. Try a different point of view or play a two-team duel. This game checks the story ideas and patterns in this puzzle.</p>
      <details><summary>Keyboard</summary><p>Use Tab to move and Space or Enter to choose. Keys 1–9 pick the first nine cards. Backspace undoes a move. Esc closes a window.</p></details></div>
      <div class="actions">${button('audio', getSound() ? 'Mute' : 'Sound on', getSound() ? 'volume' : 'mute')}${button('close', 'Play', 'next', 'primary')}</div>`
    )
  }

  function enlarge(index) {
    const frames = framesNow()
    const all = index === -1
    const frame = frames[index]
    const tabs =
      s.count > 1
        ? `<div class="b-picks" role="group" aria-label="Pictures">
      <button data-zoom="-1" aria-pressed="${all}">${artwork(s)}<b>All</b></button>
      ${frames.map((f, i) => `<button data-zoom="${i}" aria-label="See ${lineNumber(i)}" aria-pressed="${i === index}">${pictureMarkup(s, f, '', artIds(i))}<b>${i + 1}</b></button>`).join('')}</div>`
        : ''
    const prompt = all
      ? pictureFirst
        ? 'Look at the whole picture. What happens first?'
        : s.text
      : description(frame)
    const back =
      all || index === p.index
        ? button('close', 'Back to play', 'undo', 'primary')
        : `<button class="primary" data-line="${index}">Play line ${index + 1} ${icon('next')}</button>`
    dialog(
      s.title,
      `<div class="b-library">${all ? artwork(s) : pictureMarkup(s, frame, 'b-picture', artIds(index))}${tabs}<p class="b-after">${prompt}</p></div><div class="actions">${duelState ? '' : pictureSwitch()}${back}</div>`,
      'b-full'
    )
  }

  function readCurrent() {
    if (
      (!p.rows.some((row) => row.some(Boolean)) && !p.written.some(Boolean)) ||
      (complete() && progress().won)
    ) {
      library()
      return
    }
    const frames = framesNow()
    const rows = p.rows
      .map((row, i) => {
        const used = row.filter(Boolean).length
        const hit = p.hits[i]
        const text =
          hit?.english ||
          (used === s.width ? lineText(i) : row.map((w, k) => (w ? storyEnglish(row, k) : '…')).join(' '))
        const status = hit
          ? hit.score + ' / ' + (hit.written ? maxDescription : s.perHit) + ' damage'
          : used === s.width
            ? 'Ready'
            : used + ' / ' + s.width + ' cards'
        return `<button class="b-draft-line" data-line="${i}" aria-current="${i === p.index}">
        ${s.count > 1 ? pictureMarkup(s, frames[i], 'b-tiny', artIds(i)) : ''}<small>${lineNumber(i)}　·　${status}</small>
        <span lang="en">${text}</span>${icon('next')}</button>`
      })
      .join('')
    dialog(
      'Draft · ' + s.title,
      `<div class="b-library">${artwork(s)}
      <p>Read the lines together. Tap any line to change it.</p>
      <div class="b-draft">${rows}</div>
      <p class="note">Damage ${storyPoints(p)} · Goal ${s.hp}. Match all the pictures to save this page.</p>
      <div class="actions">${button('library', 'My book', 'pages')}${button('close', 'Continue', 'next', 'primary')}</div>
      </div>`,
      'wide'
    )
  }

  function library(id = s.id) {
    const pages = entries()
    if (!pages.length) {
      dialog(
        'My book',
        `<div class="b-library">${artwork(s)}
      <h3>Make your first page.</h3><p>Break a shield to add your sentences. You can save ten stories for each chapter.</p>
      <p class="note">Your book lives in this tab. Download it before leaving.</p></div>
      <div class="actions">${button('map', 'Map', 'grid')}${button('close', 'Continue', 'next', 'primary')}</div>`
      )
      return
    }
    const current = pages.find((x) => x.id === id) || pages.at(-1)
    readingId = current.id
    const entry = wins.get(current.id)
    const body = entry.lines
      .map(
        (
          line,
          i
        ) => `<div class="b-bookrow">${current.count > 1 ? pictureMarkup(current, line.frame, 'b-tiny', line.ids) : ''}<span lang="en">${line.english}</span>
      ${
        entry.lines.length > 1
          ? `<div class="b-order"><button data-shift="-1" data-row="${i}" aria-label="Move line ${i + 1} up" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button>
      <button data-shift="1" data-row="${i}" aria-label="Move line ${i + 1} down" ${i === entry.lines.length - 1 ? 'disabled' : ''}>${icon('down')}</button></div>`
          : ''
      }</div>`
      )
      .join('')
    const versions =
      entry.pages.length > 1
        ? `<div class="b-versions"><span>Version</span>${entry.pages
            .map(
              (r, i) =>
                `<button data-version="${i}" aria-pressed="${
                  r.key ===
                  entry.lines
                    .map((l) => l.english)
                    .sort()
                    .join(' ')
                }">${i + 1}</button>`
            )
            .join('')}</div>`
        : ''
    dialog(
      'My book · ' + pages.length + ' / 7',
      `<div class="b-library">
      <div class="b-navpages">${stories.map((x) => `<button data-read="${x.id}" ${wins.has(x.id) ? '' : 'disabled'} aria-label="${x.title}" aria-pressed="${x === current}">${x.number}</button>`).join('')}</div>
      ${artwork(current)}<h3>${pageTitle(current)} · ${current.title}</h3>
      ${versions}<div class="b-readbox">${body}</div>
      <p class="b-after">${current.after}</p>
      <p class="note">${entry.lines.length > 1 ? 'Reorder lines with the arrows. ' : ''}Download saves the chosen version of each page. Reloading clears this tab.</p></div>
      <div class="actions"><button class="secondary" data-story="${current.id}">${icon('undo')}Back to play</button>${button('download', 'Download', 'download', 'primary')}</div>`,
      'wide b-library-open'
    )
  }
  function shift(i, delta) {
    const entry = wins.get(readingId)
    const next = i + delta
    if (!entry?.lines[next]) return
    const lines = entry.lines.slice()
    ;[lines[i], lines[next]] = [lines[next], lines[i]]
    const selected = entry.pages.find(
      (r) =>
        r.key ===
        lines
          .map((l) => l.english)
          .sort()
          .join(' ')
    )
    selected.lines = lines
    entry.lines = lines
    const before = pop.querySelector('.b-library').scrollTop
    library(readingId)
    pop.querySelector('.b-library').scrollTop = before
    say('Moved to ' + lineNumber(next))
  }
  function version(i) {
    const entry = wins.get(readingId)
    entry.lines = entry.pages[i].lines
    library(readingId)
  }
  async function download() {
    // No game code, URLs, teacher deck or attempt history in a child's book.
    const chapters = entries()
    const links = chapters.map((x) => `<a href="#${x.id}" aria-label="${x.title}">${x.number}</a>`).join('')
    const lead =
      chapters[0].number === 1
        ? '<p>One night, the stars went out. Pip, a little fox, went to find them.</p>'
        : ''
    // Capture chapter and sentence choices before the first asynchronous read.
    const art = new Set()
    const styles = {
      getPropertyValue(name) {
        const key=name.slice(2)
        if(!/^(?:page|lines)[1-7][xab]?$/.test(key)) throw Error('Unknown illustration')
        art.add(key)
        return 'url("DD365-ILLUSTRATION-' + key + '-END")'
      }
    }
    const hasExtras = chapters.some((x) =>
      wins.get(x.id).lines.some((r) => pictureId(x, r.frame, r.ids) !== r.frame)
    )
    const artCSS = pictureCSS(chapters, (key) => styles.getPropertyValue('--lines' + key).trim(), hasExtras)
    const pages = chapters
      .map((x) => {
        const art = styles.getPropertyValue('--page' + x.number).trim()
        const url = art.slice(4, -1).replace(/["']/g, '')
        const sentences = wins
          .get(x.id)
          .lines.map((r) =>
            x.count === 1
              ? r.english
              : `<span class="moment">${pictureMarkup(x, r.frame, '', r.ids)}<span>${r.english}</span></span>`
          )
          .join(' ')
        return `<article id="${x.id}"><img alt="${x.alt}" src="${url}"><section><small>Star Valley / ${pageTitle(x)}</small>
        <h2>${x.title}</h2><p lang="en">${sentences}</p><p>${x.after}</p></section></article>`
      })
      .join('')
    const doc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'">
      <title>Star Valley · My story</title>
      <style>
      ${artCSS}
      *{box-sizing:border-box}
      body{background:#071a27;color:#f7dfaa;font:16px/1.7 system-ui;margin:0 auto;width:min(94%,840px)}
      h1{font:700 clamp(27px,6vw,41px)/1.36 Georgia,serif;margin:24px auto 9px}
      header p{color:#d6e6ed;margin:0 0 16px}
      nav{display:flex;align-items:center;gap:6px;margin:15px auto 20px;flex-wrap:wrap}
      nav a{display:grid;place-items:center;min-height:44px;width:min(44px,(100% - 36px)/7);border:1px solid #bd995d;border-radius:10px;text-decoration:none;color:inherit;font:700 18px Georgia,serif}
      a:focus-visible{outline:3px solid #f9cc71;outline-offset:2px}
      nav a:hover{background:#ffdea0;color:#0a1c2d}
      article{background:#fff9e8;color:#11283c;margin:0 auto 32px;border-radius:14px;overflow:hidden;scroll-margin-top:16px}
      img{display:block;width:100%}section{padding:4% 6%}h2{margin:0}small{font-weight:bold;color:#80532c}
      p[lang]{font:600 clamp(22px,4vw,29px)/1.5 Georgia,serif;margin:16px 0}
      .moment{display:grid;grid-template-columns:34% 1fr;align-items:center;gap:4%;line-height:1.28;padding:12px 0}
      .moment+.moment{border-top:1px solid #cfbb91}
      .moment .b-shot{width:100%;border-radius:9px}
      @media screen and (max-width:520px){
        .moment{display:block;padding:16px 0 18px}
        .moment .b-shot{margin-bottom:11px}
      }
      section p:last-child{margin:0 0 4px}footer{font-size:13px;margin:24px 0;overflow-wrap:anywhere}footer a{color:inherit;padding-block:10px;display:block}details{white-space:pre-wrap}
      @page{size:A4 portrait;margin:14mm}
      @media print{
        body{color:#10293a;background:white;width:100%;margin:0}
        h1{font-size:24pt;margin:0 0 3mm}header p{color:#173445;margin:0 0 5mm}
        nav,footer a{display:none}
        article{break-inside:avoid;margin:0;background:white;border-radius:0;overflow:visible}
        article+article{break-before:page}section{padding:7mm 1mm 0}section p:last-child{font-size:12pt}
        p[lang]{font-size:18pt;margin:3mm 0}
        .moment{grid-template-columns:42mm 1fr;gap:6mm;padding:2mm 0;break-inside:avoid}
        .moment .b-shot{height:17mm;border-radius:2mm}
        .moment span{font-size:16pt}
        footer{border-top:1px solid #a4b5b6;color:#38505d;padding-top:3mm;font-size:8pt;line-height:1.2;margin:9mm 0 0}
      }
      </style>
      </head><body><header id="top"><h1>Wordbound · Star Valley</h1>${lead}${chapters.length > 1 ? `<nav aria-label="Chapters">${links}</nav>` : ''}</header>${pages}<footer><a href="#top">↑ Back to top</a>DD365 · Wordbound · My story · Illustrations created with OpenAI ImageGen.<details><summary>MIT License</summary>${Array.from(document.head.childNodes).find((n) => n.nodeType === 8 && n.textContent.includes('MIT License'))?.textContent || ''}</details></footer></body></html>`
    let ready
    try {
      const sources = new Map(await Promise.all([...art].map(async key => {
        const url=process.env.NEXT_PUBLIC_BASE_PATH+'/work/resources/art/'+key+'.webp'
        const response=await fetch(url,{mode:'same-origin',redirect:'error'})
        if(!response.ok)throw Error('Illustration')
        const blob=await response.blob()
        if(blob.type!=='image/webp')throw Error('Illustration')
        const value=await new Promise((resolve,reject)=>{
          const reader=new FileReader()
          reader.onload=()=>resolve(reader.result)
          reader.onerror=()=>reject(reader.error)
          reader.readAsDataURL(blob)
        })
        return [key,value]
      })))
      ready=doc.replace(/DD365-ILLUSTRATION-([a-z0-9]+)-END/g,(_,key)=>sources.get(key))
    } catch { return downloadFailed() }
    saveFile(
      URL.createObjectURL(new Blob([ready], { type: 'text/html;charset=utf-8' })),
      'Wordbound-Star-Valley.html'
    )
  }
  function teacher() {
    const plans = storyPlans(s)
    const examples = plans.map((plan) => `<li lang="en">${plan.map(lineEnglish).join(' ')}</li>`).join('')
    const flexible = plans[0].map(rewrites).find((a) => a.length > 1)
    const model = plans[0].find((line) => passiveForm(line))
    const equivalent = model ? passiveForm(passiveForm(model).reverse).english : ''
    dialog(
      'Teaching notes · ' + s.id,
      `<div class="teacher">
      <div class="teaching"><strong>${s.title} · ${s.bank.length} cards</strong>
        <p>Share code ${s.id}. Ask pupils to use ${sentenceCount()} with ${s.width} cards each. Each line has a picture and a short question. Tap a number to change lines. Tap the picture to see all the clues or read the short story.</p>
        <div class="actions">${pictureSwitch()}${button('enlarge', 'Enlarge', 'expand', 'primary')}</div>
      </div><p class="insight">${s.question}</p>
      ${
        model
          ? `<details><summary>Active and passive</summary><p>These sentences describe the same event. The second starts with the receiver. Ask pupils to swap the two sides, then choose Passive before attacking.</p>
      <p lang="en">${lineEnglish(model)}</p><p lang="en">${equivalent}</p><p>Only the verb card changes form. The two grammar words do not use extra cards or add points.</p></details>`
          : ''
      }
      <details><summary>Sample answers · ${s.hp} damage</summary><p>Accept other sentence orders. Ask pupils to support new ideas with evidence from the picture.</p>
        <ol class="answers">${examples}</ol>
        ${flexible ? `<p>More ways to say it</p><p lang="en">${flexible.map(lineEnglish).join('　')}</p>` : ''}</details>
      <h3>My words</h3><p>Children can write different sentences for a picture. Try one action, then add a detail you can see. A new place, colour, number, way of moving or second action can help. Each line can score 70. Each picture needs a match, even when the points reach the goal.</p>
      <p>The offline checker knows a limited set of words and patterns. For a new idea, switch on teacher review, open My words and check the line yourself. This switch is for shared lessons. Anyone at the screen can use it. It stays off in duels.</p>
      ${button('marking', 'Teacher review · ' + (teacherReview ? 'On' : 'Off'), 'check')}
      <details><summary>Tell your own story</summary>
       <p>One pupil points to a clue, another builds a sentence. Switch after each attack. Open Book to review, reorder a finished page and save a copy to read or print offline.</p>
       <p>In a duel, two teams use the same cards. Pass the device after Team A submits. Scores are revealed together.</p></details>
      <details><summary>Progress in this tab · ${wins.size} / 7</summary>${stories.map((x) => `<p>${x.id} · ${x.title} · ${results.get(x.id)?.score ?? '—'} / ${x.hp}</p>`).join('')}</details>
      <div class="actions">${button('classicTeacher', 'Bilingual drills & decks', 'book')}${button('help', 'How to play', 'info')}</div>
      <button class="plain" data-book="erase">Clear progress for the next group</button></div>`
    )
  }
  function duel() {
    if (duelState)
      return dialog(
        'End this duel?',
        '<p>Both team entries will be cleared. Your solo story will stay here.</p><div class="actions">' +
          button('close', 'Keep playing') +
          button('endDuel', 'End duel', 'close', 'primary') +
          '</div>'
      )
    dialog(
      'Duel · ' + s.title,
      `<p>Two teams, one story. Use the ${s.bank.length} cards or My words to write ${sentenceCount()}. Team A goes first while Team B looks away. Edit any line before submitting.</p>
      <p>Both scores appear at the end. Each card line earns up to ${s.perHit}. In My words, details can take a line to 70. Both teams see the same pictures. Word help, hints and teaching notes stay hidden until the end.</p>
      <div class="actions">${button('map', 'Map', 'grid')}${button('begin', 'Start team A', 'swords', 'primary')}</div>`
    )
  }
  function begin() {
    closePanel()
    duelState = { a: null }
    p = freshPage(s)
    nav()
    layout()
    window.scrollTo(0, 0)
  }
  function submitTeam(report) {
    p.hits = p.hits.map((r, i) => (i === p.index ? report : r))
    if (!complete()) {
      chooseLine(nextOpen())
      notice('Line saved. Scores appear at the end.')
      return
    }
    updateBoard()
    dialog(
      teamName() + ' · Review story',
      `<p>Tap a sentence to edit it. Submit when you are ready.</p>
      ${p.hits.map((r, i) => `<button data-line="${i}" class="b-checkline" lang="en">${r.english} ${icon('undo')}</button>`).join('')}
      <div class="actions">${button('close', 'Edit')}${button('seal', duelState.a ? 'See results' : 'Hand over', 'swords', 'primary')}</div>`
    )
  }
  function seal() {
    if (!duelState || !complete()) return
    const run = storyTotal(s, p.rows, p.passives, p.written)
    if (!duelState.a) {
      duelState.a = run
      p = freshPage(s)
      layout()
      window.scrollTo(0, 0)
      say('Team B’s turn')
      dialog(
        'Team B’s turn',
        `<p>Team A’s story is hidden. Pass the device to Team B for the same challenge.</p><div class="actions">${button('close', 'Start team B', 'next', 'primary')}</div>`
      )
      return
    }
    const a = duelState.a,
      b = run
    open(s)
    const winner = a.score === b.score ? 'A tie!' : (a.score > b.score ? 'Team A' : 'Team B') + ' wins!'
    const side = (name, result) => `<section class="team"><h3>${name} · ${result.score} damage</h3>
      ${result.lines.map((line, i) => renderRow(line, i, false)).join('')}</section>`
    const tally = (
      name,
      result,
      other
    ) => `<tr class="${result.score > other.score ? 'leader' : ''}"><th scope="row">${name}</th>
      ${result.lines.map((l) => `<td>${l.score}</td>`).join('')}<td>${result.score}</td></tr>`
    sound(a.score || b.score ? 'win' : 'back')
    dialog(
      winner,
      `<table class="tally b-tally"><thead><tr><th>Team</th>${a.lines.map((_, i) => `<th>${i + 1}</th>`).join('')}<th>Total</th></tr></thead>
      <tbody>${tally('Team A', a, b)}${tally('Team B', b, a)}</tbody></table>
      <p class="insight">${s.question}</p><div class="duelGrid">${side('Team A', a)}${side('Team B', b)}</div>
      <div class="actions">${button('close', 'Solo', 'undo')}${button('begin', 'Rematch', 'swords', 'primary')}</div>`,
      'wide'
    )
  }
  const operations = {
    levels: map,
    home: map,
    map,
    history: readCurrent,
    write: () => write(),
    marking: () => {
      if (!duelState) {
        teacherReview = !teacherReview
        teacher()
      }
    },
    library: () => library(),
    teacher,
    help,
    hint,
    tip,
    enlarge: () => enlarge(p.index),
    picture: () => {
      pictureFirst = !pictureFirst
      closePanel()
      layout()
      say(description())
    },
    close: closePanel,
    undo: back,
    clear,
    cast,
    duel,
    begin,
    seal,
    endDuel: () => open(s),
    sound: toggleSound,
    audio: () => {
      toggleSound()
      help()
    },
    classic: () => classic(false),
    classicTeacher: () => classic(true),
    download,
    gloss: dictionary,
    voice: () => changeVoice(),
    continue: () => chooseLine(nextOpen()),
    next: () => go(stories[s.number]),
    retry: replay,
    erase: () =>
      dialog(
        'Clear all progress?',
        '<p>This clears your book, drafts and practice scores in this tab. Downloaded copies stay on your device.</p><div class="actions">' +
          button('close', 'Cancel') +
          button('reset', 'Clear and restart', 'refresh', 'primary') +
          '</div>'
      ),
    reset: () => {
      purge()
      resetAll()
      go(stories[0])
    },
  }
  function activate(b, e) {
    if (locked) return
    const data = b.dataset
    if (data.writeLine !== undefined) write(+data.writeLine)
    else if (data.repair && !duelState) changeVoice(+data.at, data.repair === 'swap')
    else if (data.word) chooseWord(data.word, e.detail === 0)
    else if (data.port !== undefined)
      take(+data.port, e.detail === 0 ? '[data-port="' + data.port + '"]' : '')
    else if (data.zoom !== undefined) enlarge(+data.zoom)
    else if (data.line !== undefined) chooseLine(+data.line)
    else if (data.read) library(data.read)
    else if (data.story && !duelState) go(storyFor(data.story))
    else if (data.version !== undefined) version(+data.version)
    else if (data.shift) shift(+data.row, +data.shift)
    else {
      const action = data.book || data.do
      if (
        duelState &&
        [
          'home',
          'levels',
          'teacher',
          'history',
          'map',
          'hint',
          'tip',
          'gloss',
          'classic',
          'library',
          'picture',
        ].includes(action)
      )
        return
      if (Object.hasOwn(operations, action)) operations[action]()
    }
  }
  function key(e) {
    if (locked || pop.open) return
    if (/^[1-9]$/.test(e.key) && s.bank[Number(e.key) - 1]) {
      e.preventDefault()
      chooseWord(s.bank[Number(e.key) - 1], true)
    } else if (e.key === 'Backspace') {
      e.preventDefault()
      back()
    } else if (e.key === 'Enter' && !e.target.closest('button')) {
      e.preventDefault()
      cast()
    }
  }
  return {
    open,
    leave,
    purge,
    key,
    activate,
    get active() {
      return !!s
    },
    get current() {
      return s
    },
  }
}
