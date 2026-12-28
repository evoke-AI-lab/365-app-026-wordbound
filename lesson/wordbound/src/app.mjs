import { cards, creatures, actions, parts, explainCard } from './cards.mjs'
import { levels, getLevel, makeLesson } from './lessons.mjs'
import {
  scaffolds,
  grade,
  solve,
  lengthOf,
  needed,
  clue,
  wordsInOrder,
  breakdown,
  duelFeedback,
} from './rules.mjs'
import { icon } from './icons.mjs'
import {
  schoolLevels,
  installVocabulary,
  validateVocabulary,
  schoolPage,
  unpackVocabulary,
  exampleVocabulary,
} from './school.mjs'
import { effect, chime } from './magic.mjs'
import { stories, storyFor } from './tales.mjs'
import { createStoryBook } from './book.mjs'
import { wordDrag } from './drag.mjs'

const $ = (id) => document.getElementById(id)
const panel = $('panel')
import { offlineSource, downloadFailed } from '../download.js'
let vocabulary = exampleVocabulary
const openingLevel = () => schoolLevels[0] || levels[0]
const route = () => (level.id.startsWith('T') ? schoolLevels : levels)
const journal = new Map()
let level,
  answer,
  hand,
  picks,
  cursor,
  moves,
  gloss = false,
  blind = false,
  sound = false,
  busy = false
let lastButton = null,
  generation = 0,
  match = null
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const iconButton = (act, label, ico, css = 'secondary') =>
  `<button class="${css}" data-do="${act}">${ico ? icon(ico) : ''}${label}</button>`
const art = (c) =>
  c.custom ? 'letterArt' : `art ${c.sheet === 'actions' ? 'actionsArt' : c.sheet} cell${c.cell}`
const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const dual = () => level.hits.length === 2
const records = () => journal.get(level.id) || []
const best = () => records().reduce((m, r) => Math.max(m, r.score), 0)
const say = (text) => {
  $('live').textContent = text
}
function showSound() {
  $('sound').innerHTML = icon(sound ? 'volume' : 'mute')
  $('sound').setAttribute('aria-pressed', sound)
  $('sound').title = storyBook.active
    ? sound
      ? 'Mute sound'
      : 'Turn on sound'
    : sound
      ? '關閉音效'
      : '開啟音效'
}
function visitStory(ch, update = true) {
  if (!ch) return
  stopPracticeDrag()
  endMatch()
  generation++
  busy = false
  $('play').inert = false
  if (update && location.hash !== '#' + ch.id) {
    try {
      history.replaceState(history.state, '', '#' + ch.id)
    } catch {
      location.hash = ch.id
    }
  }
  storyBook.open(ch)
}
function openLevel(l, update = true) {
  stopPracticeDrag()
  storyBook.leave()
  endMatch()
  generation++
  busy = false
  $('play').inert = false
  $('fx').replaceChildren()
  closePanel()
  level = l
  answer = solve(l)
  hand = l.hand.slice()
  picks = Array(needed(l)).fill(null)
  moves = []
  cursor = 0
  if (update && location.hash !== '#' + l.id) {
    try {
      history.replaceState(history.state, '', '#' + l.id)
    } catch {
      location.hash = l.id
    }
  }
  $('play').dataset.level = l.id
  $('play').classList.toggle('double', dual())
  $('play').classList.toggle('eight', hand.length === 8)
  document.title = l.id + ' ' + l.title + ' · Wordbound | DD365'
  drawGoal()
  draw()
  window.scrollTo(0, 0)
  say(l.id + ' ' + l.goal)
}
function readHash() {
  const code = location.hash.slice(1)
  const chapter = code ? storyFor(code.toUpperCase()) : schoolLevels.length ? null : stories[0]
  if (chapter) {
    if (storyBook.current !== chapter) visitStory(chapter, false)
    return
  }
  const l = getLevel(code.toUpperCase()) || getLevel(code)
  if (!l && code) {
    openLevel(levels[0], false)
    dialog(
      '找不到關卡',
      '<p>請檢查題號，或重新選關。已打開 W01。</p>' + iconButton('levels', '選關', 'grid')
    )
    return
  }
  const next = l || openingLevel()
  if (storyBook.active || !level || level.id !== next.id) openLevel(next, false)
}
function enemy() {
  return `<div class="enemy">
    <div class="sigil" id="sigil" aria-hidden="true"><div class="portrait ${art(cards.raven)}"></div><span class="ward"></span><span class="gem">${icon('shield')}</span></div>
    <div class="health"><div>夜鴉護盾　<strong><span id="hp">${answer.max}</span> / ${answer.max}</strong></div><span class="track"><i id="healthbar"></i></span></div>
  </div>`
}
function bonusLabels(hit) {
  return hit
    .map((rule) => {
      const [label, term] = clue(rule)
      return `<span class="bonus"><em>${label}</em> ${term} <b>+${rule[2]}</b></span>`
    })
    .join('')
}
function drawGoal() {
  const instruction = dual()
    ? '排兩句，每張牌只用一次。'
    : '選 ' + needed(level) + ' 張牌，打出 ' + answer.max + ' 點傷害。'
  $('goal').innerHTML = `<div class="mission">
    <button data-do="${match ? 'duel' : 'levels'}" class="tag"><span>${match ? (match.first ? '乙組' : '甲組') : level.id}</span> ${match ? '一局定勝負' : level.title} <b>⌄</b></button>
    <h1 id="task">${dual() ? '怎樣分牌最強？' : level.goal}</h1>
    <p>${instruction}</p>
  </div>${enemy()}`
}
function adjustShield(damage = 0) {
  const hp = answer.max - damage
  $('hp').textContent = hp
  $('healthbar').style.transform = `scaleX(${Math.max(0, hp) / answer.max})`
  $('sigil').classList.toggle('broken', hp === 0)
}
function roleNames() {
  if (blind || !['W01', 'W02'].includes(level.id)) return []
  return scaffolds(level)
}
function slot(i, j) {
  const id = picks[i],
    card = cards[id],
    first = j === 0
  let word = card?.en
  if (word && first)
    word = word[0].toUpperCase() + word.slice(1) + (card.pos === 'adv' || id === 'yesterday' ? ',' : '')
  const title = card ? '取回 ' + word : '第 ' + (i + 1) + ' 格'
  const wide = word?.length > 7 ? ' long' : ''
  return `<button class="slot ${id ? 'filled' : ''} ${i === cursor ? 'current' : ''}${wide}" data-slot="${i}" aria-label="${title}" ${i === cursor ? 'aria-current="true"' : ''}>
    ${id ? `<strong lang="en">${word}</strong>` : `<span>${roleNames()[j] || String(j + 1).padStart(2, '0')}</span>`}</button>`
}
function drawTray() {
  const n = lengthOf(level)
  $('tray').innerHTML = seq(
    level.hits.length,
    (i) => `<div class="phrase">
    ${dual() ? `<div class="targets"><strong>${i ? '第二擊' : '第一擊'}</strong>${bonusLabels(level.hits[i])}</div>` : ''}
    <div class="line count${n}">${seq(n, (j) => slot(i * n + j, j))}<span aria-hidden="true" class="stop">${level.kind === 'question' ? '?' : '.'}</span></div>
  </div>`
  )
}
function drawCard(id, i) {
  const c = cards[id],
    used = picks.indexOf(id)
  const tone = blind
    ? 'masked'
    : { n: 'jade', bare: 'jade', v: 'fire', pass: 'fire', adv: 'amethyst', adj: 'amethyst' }[c.pos] ||
      'blue'
  const name = c.en
  const longest = Math.max(...name.split(' ').map((w) => w.length))
  const glossText = gloss && !blind ? c.zh : parts[c.pos]
  return `<button class="word ${tone} ${used >= 0 ? 'used' : ''} ${longest >= 8 ? 'long' : ''} ${name.length > 9 ? 'xlong' : ''}" data-card="${id}" aria-pressed="${used >= 0}" aria-label="${used >= 0 ? '取回' : '選擇'} ${name}${blind ? '' : '，' + glossText}">
    <span class="picture ${blind ? 'back' : ''}" aria-hidden="true">${blind ? icon('crest') : '<span class="tile ' + art(c) + '">' + (c.initial || '') + '</span>'}</span>
    <span class="key" aria-hidden="true">${i + 1}</span>
    <span class="face"><strong lang="en">${name}</strong>${blind ? '' : `<small>${glossText}</small>`}</span>
    ${used >= 0 ? `<span class="seal">${icon('check')} ${used + 1}</span>` : ''}
  </button>`
}
function draw(focus = '') {
  adjustShield()
  drawTray()
  const count = picks.filter(Boolean).length
  $('hand').innerHTML = hand.map(drawCard).join('')
  $('cast').disabled = count !== picks.length || busy
  $('clear').disabled = !count || busy
  $('undo').disabled = !moves.length || busy
  $('meanings').setAttribute('aria-pressed', gloss && !blind)
  $('meanings').innerHTML =
    icon(blind ? 'eye' : 'book') + (blind ? '顯示插圖' : gloss ? '收起詞義' : '看詞義')
  $('meter').innerHTML =
    `<span>${icon('cup')} ${match ? (match.first ? '乙組' : '甲組') : '最佳 <b>' + best() + '</b>'}</span><small>${count === picks.length ? '可以出擊' : '已選 ' + count + '/' + picks.length + ' 張'}</small>`
  if (focus) document.querySelector(focus)?.focus({ preventScroll: true })
}
function snapshot() {
  moves.push([picks.slice(), cursor])
  if (moves.length > 40) moves.shift()
}
function edit(index, id, focus) {
  if (index < 0 || index >= picks.length || busy) return
  if (id || picks[index]) snapshot()
  picks[index] = id
  cursor = id ? picks.findIndex((v, i) => !v && i > index) : index
  if (cursor === -1) cursor = picks.indexOf(null)
  draw(focus)
  const position = $('tray').querySelector(`[data-slot="${index}"]`)
  if (!reduced())
    position.animate(
      [
        { opacity: 0.45, transform: 'scale(.91)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 170 }
    )
  if (sound) chime(id ? 'place' : 'back', picks.filter(Boolean).length)
  say(
    (id ? cards[id].en + '，已放到' : '已清空') +
      '第 ' +
      (index + 1) +
      ' 格。' +
      (cursor === -1 ? '可發動攻擊。' : '')
  )
}
function choose(id, focus) {
  if (!hand.includes(id)) return
  const index = picks.indexOf(id)
  if (index >= 0) edit(index, null, focus)
  else if (cursor >= 0) edit(cursor, id, focus)
  else say('已排好。點選想更換的字牌就可取回。')
}
function reset() {
  if (picks.some(Boolean)) snapshot()
  picks.fill(null)
  cursor = 0
  draw()
}
function undo() {
  if (!moves.length) return
  ;[picks, cursor] = moves.pop()
  draw()
}
function flipRoles() {
  snapshot()
  ;[picks[0], picks[2]] = [picks[2], picks[0]]
  closePanel()
  draw('#cast')
  say(wordsInOrder(picks, level.kind))
}
function dialog(title, body, mode = '') {
  if (!panel.open) lastButton = document.activeElement
  panel.className = mode
  panel.innerHTML = `<div class="panelTop"><h2 id="dialogTitle">${title}</h2><button class="round" aria-label="${storyBook.active ? 'Close' : '關閉'}" data-do="close">${icon('close')}</button></div><div class="panelBody">${body}</div>`
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  panel.querySelector('.panelBody').scrollTop = 0
  panel.querySelector('[autofocus],.panelTop button')?.focus({ preventScroll: true })
}
function closePanel() {
  if (!panel.open) return
  panel.close()
  if (lastButton?.isConnected) lastButton.focus({ preventScroll: true })
}
function structure(line) {
  const { tiles, focus } = breakdown(line)
  return `<details class="parse"><summary>拆解句子</summary>
    <dl>${tiles.map((t) => `<div><dt lang="en">${t.en}</dt><dd>${t.label}</dd><dd>${t.zh}</dd></div>`).join('')}</dl>
    <p>${focus}</p></details>`
}
function lineReport(line, second = false) {
  const tags = line.items
    .map((item) => {
      const [label, value] = clue(item.rule)
      return `<span class="award ${item.match ? 'matched' : 'miss'}">${item.match ? icon('check') : icon('close')}${label} · ${value} ${item.match ? '+' + item.rule[2] : '＋0'}</span>`
    })
    .join('')
  return `<section class="report">
    <div class="reportTitle">${dual() ? (second ? '第二擊' : '第一擊') + ' · ' : ''}句式正確 +10 <strong>${line.score} 點</strong></div>
    <p class="translation" lang="en">${line.english}</p><p>${line.zh}</p><div class="awards">${tags}</div>${structure(line)}</section>`
}
function displayOutcome(attempt, previous) {
  const { score, lines, valid } = attempt,
    won = score === answer.max
  const at = route().indexOf(level)
  const isCustom = at < 0
  const next = isCustom
    ? '再出一題'
    : at === route().length - 1
      ? '查看戰績'
      : at === 11 && route() === levels
        ? '挑戰連擊'
        : '下一關'
  const difference =
    previous && previous.score < score
      ? '比上次多 ' + (score - previous.score) + ' 點'
      : won
        ? '最高傷害！'
        : '距離破盾還差 ' + (answer.max - score) + ' 點'
  const compare =
    previous?.valid && previous.lines.map((l) => l.english).join() !== lines.map((l) => l.english).join()
  const text = valid
    ? won
      ? level.transfer
      : dual()
        ? '兩句合計才算一次攻擊。留意加分較多的條件。'
        : '句式正確！比較上面的句意和任務「' + level.goal + '」再試。'
    : attempt.why
  const heading = won ? '護盾擊破！' : valid ? '命中護盾' : '調整句式再試'
  const body = valid
    ? `<div class="scoreline"><strong>${score} <small>/ ${answer.max}</small></strong><span>${difference}</span></div>${lines.map((l, i) => lineReport(l, i > 0)).join('')}`
    : `<p class="wrong"><b>${dual() ? '第 ' + (attempt.failed + 1) + ' 句・' : ''}尚未符合本關句型</b><samp lang="en">${lines[attempt.failed].english}</samp></p>`
  const back = iconButton('close', valid ? '改一改' : '返回改句', 'undo', won ? 'secondary' : 'primary')
  const side = level.kind === 'basic' && !dual() && valid ? iconButton('flip', '對調角色', 'swap') : ''
  const forward = valid ? iconButton('next', next, 'next', won ? 'primary' : 'secondary') : ''
  const past =
    compare && valid
      ? `<p class="versus">上次 ${previous.score} 點　<span lang="en">${previous.lines.map((l) => l.english).join(' ')}</span></p>`
      : ''
  dialog(
    heading,
    `${body}<p class="insight">${text}</p>${past}<div class="actions">${back}${side}${forward}</div>`,
    'result ' + (won ? 'won' : '')
  )
}
function remember(attempt, team = '') {
  const list = records()
  list.push({ ...attempt, team, num: (list.at(-1)?.num || 0) + 1, blind, gloss: gloss && !blind })
  if (list.length > 100) {
    const bestIndex = list.findIndex((x) => x.score === best())
    list.splice(bestIndex === 0 ? 1 : 0, 1)
  }
  journal.set(level.id, list)
}
function cast() {
  if (busy || picks.includes(null) || panel.open) return
  const attempt = grade(level, picks)
  if (match) {
    commitMatch(attempt)
    return
  }
  const before = records().at(-1)
  remember(attempt)
  const epoch = ++generation
  busy = true
  $('play').inert = true
  $('cast').disabled = true
  const win = attempt.score === answer.max
  const instant = reduced() || !attempt.valid
  if (sound) chime(attempt.valid ? 'cast' : 'back')
  const step = dual() && !instant ? 540 : 0
  if (instant) {
    adjustShield(attempt.score)
    if (attempt.valid && sound) chime(win ? 'win' : 'hit')
  } else {
    const lines = [...$('tray').querySelectorAll('.line')]
    let total = 0
    for (const [i, line] of attempt.lines.entries()) {
      const final = i === attempt.lines.length - 1
      setTimeout(() => {
        if (epoch !== generation) return
        const wordIndex = line.shape.indexOf('p') >= 0 ? line.shape.indexOf('p') : line.shape.indexOf('v')
        const origin = lines[i].querySelectorAll('.slot')[wordIndex] || lines[i]
        effect($('sigil'), origin, $('fx'), line.score, win && final, line.roles.verb)
      }, i * step)
      setTimeout(
        () => {
          if (epoch !== generation) return
          total += line.score
          adjustShield(total)
          if (sound) chime(win && final ? 'win' : 'hit')
        },
        i * step + 215
      )
    }
  }
  setTimeout(
    () => {
      if (epoch !== generation) return
      busy = false
      $('play').inert = false
      $('cast').disabled = false
      displayOutcome(attempt, before)
    },
    instant ? 30 : step + (win ? 1030 : 880)
  )
}

function rulesPanel() {
  dialog(
    '怎樣打出最高傷害？',
    `<div class="guide">
    <h3>1　讀任務，逐張點牌</h3><p>按英文語序選牌。點句中的字可以取回，點空格則可指定位置。排好後按「發動攻擊」。</p>
    <h3>2　句式正確，先得 10 點</h3>
    <p>再按意思加分。這一關的條件如下。</p>
    ${level.hits.map((hit, i) => `<div class="explain">${dual() ? (i ? '第二擊' : '第一擊') : ''}${bonusLabels(hit)}</div>`).join('')}
    <p>${dual() ? '兩句都要符合指定句式。牌不能重用，有些加分條件會互相衝突。' : '每次都是新一擊。護盾會重置，只比較最高傷害。出擊後按「拆解句子」看每張牌的作用。'}</p>
    <h3>3　再試一次</h3><p>最高 ${answer.max} 點。試換一張牌或調換次序，觀察句意和傷害。這是指定句型練習，課堂上也可以討論其他說法。</p>
    <details><summary>鍵盤及裝置</summary><p>數字鍵 1 至 ${hand.length} 選牌或取回，Backspace 回上一步，Enter 出擊，Esc 關閉視窗。可以用 Tab 選擇按鈕。在「戰績」另存本頁紀錄。關閉或重新整理分頁會清除進度。</p></details>
  </div><div class="actions">${iconButton('toggleAudio', sound ? '關閉音效' : '開啟音效', sound ? 'volume' : 'mute')}${iconButton('close', '明白，開始', 'next', 'primary')}</div>`
  )
}
function levelPanel(arenaFirst = false) {
  const groups = ['角色與動作', '描述與句式', '時間與主角', '雙重連擊']
  const sequence = arenaFirst ? [3, 0, 1, 2] : [0, 1, 2, 3]
  const section = (heading, items) =>
    `<h3 class="sectionName">${heading}</h3><div class="gridList">${items
      .map((l) => {
        const high = Math.max(0, ...(journal.get(l.id) || []).map((r) => r.score))
        const won = high === solve(l).max
        return `<button class="levelBtn ${l.id === level.id ? 'active' : ''}" data-level="${l.id}"><span>${l.id}　${won ? '★' : high || ''}</span><b>${l.id.startsWith('T') ? l.goal : l.title}</b><small>${l.focus}</small></button>`
      })
      .join('')}</div>`
  const basicBlocks = sequence.map((i) => section(groups[i], levels.slice(i * 4, i * 4 + 4))).join('')
  const extra = schoolLevels.length ? section('課堂字庫', schoolLevels) : ''
  const blocks = arenaFirst ? basicBlocks + extra : extra + basicBlocks
  dialog(
    '選擇關卡',
    `<form id="findCode"><label for="code">派題碼</label><input id="code" value="" placeholder="W01" maxlength="42" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="secondary">開始</button></form><small role="status" id="badCode"></small><div class="quickNav">${iconButton('home', '星燈谷 · 故事冒險', 'book', 'plain')}</div><div class="quickNav">${iconButton(arenaFirst ? 'levels' : 'arena', arenaFirst ? '詞彙與句式' : '想打更高傷害？試雙重連擊', 'swords', 'plain')}</div>${blocks}`,
    'wide'
  )
}
function hintPanel() {
  dialog(
    level.focus,
    `<p class="insight">${level.hint}</p><h3>手牌小字典</h3><div class="dictionary">${hand
      .map((id) => {
        const c = cards[id]
        return `<div><span class="mini ${art(c)}">${c.initial || ''}</span><div><b lang="en">${c.en}</b>　${c.zh}<small>${explainCard(c)}</small></div></div>`
      })
      .join(
        ''
      )}</div><div class="actions">${iconButton('rules', '計分方法', 'info')}${iconButton('close', '試一試', 'next', 'primary')}</div>`
  )
}
function solutionText(ids, l = level) {
  return grade(l, ids)
    .lines.map((ln) => ln.english)
    .join('　')
}
function instructor() {
  const solutions = answer.solutions.map((ids) => `<li lang="en">${solutionText(ids)}</li>`).join('')
  const select = (name, caption, choices, index) =>
    `<label>${caption}<select name="${name}">${choices.map(([key, text], i) => `<option value="${key}" ${i === index ? 'selected' : ''}>${text}</option>`).join('')}</select></label>`
  const animals = creatures.map(([id, , zh]) => [id, zh + ' · ' + id])
  const verbs = actions.map(([id, third, , , zh]) => [id, zh + ' · ' + third])
  dialog(
    '教師手記',
    `<div class="teacher">
    <div class="teaching"><strong>${level.id}　${level.focus}</strong><p>${level.goal}</p>
    <div class="actions">${iconButton('levels', '換題', 'grid')}${iconButton('assign', '派題', 'next', 'primary')}${iconButton('blind', '收起圖文提示', 'eye')}</div></div>
    <p class="note">告訴學生題號，請他們在「關卡」輸入。派題會清空桌面，保留本頁戰績。收起圖文提示後，學生仍可自行打開字典。</p>
    <details><summary>備課參考 · 展開最高傷害解法</summary>
      <p>${answer.count} 種符合本關句式的排列，${answer.solutions.length} 種能打出 ${answer.max} 點。只計這一手牌及指定句型。</p>
      <ol class="answers">${solutions}</ol>
      <p>${level.hint}</p><p>提問　${level.transfer}</p>
      ${level.id === 'A01' ? '<p>如果首擊用狐狸追兔子取得 40 點，次擊最高 30 點。先追小貓只取 30 點，留下兔子給貓頭鷹保護可得 50 點，合共 80 點。</p>' : ''}
    </details>
    <details><summary>8 分鐘小組挑戰</summary><p>1 分鐘　投影 W01，先猜誰跑在前面。<br>2 分鐘　兩人輪流排同一手牌，互換角色再讀。<br>3 分鐘　挑戰 A01，寫下兩擊的分配和總傷害。<br>2 分鐘　換一題並收起提示，請學生寫出句子，指出做動作的人和對象。</p>
    <p>按「戰績」下載已嘗試的句子和傷害。記錄只供回顧，不能用來證明學生沒有看過提示。教師手記公開可見。</p></details>
    <details id="createDeck"><summary>自訂任務 · 180 種配搭</summary>
      <form id="custom"><div class="selectors">${select('a', '行動者', animals, 0)}${select('v', '動作', verbs, 1)}${select('o', '對象', animals, 4)}</div>
      <p id="customGoal" role="status"></p><button id="startNew" class="primary">出題並試玩</button></form></details>
    <details id="writeDeck"><summary>用自己的生字製作學生版</summary>${vocabularyForm()}</details>
    <button class="plain" data-do="resetPage">交給下一組前清除本頁紀錄</button>
  </div>`
  )
  previewCustom()
  previewVocabulary()
}
function previewCustom() {
  const data = new FormData($('custom'))
  const l = makeLesson(data.get('a'), data.get('v'), data.get('o'))
  $('customGoal').textContent = l ? l.goal + '　派題碼 ' + l.id : '選兩個不同的角色。'
  $('startNew').disabled = !l
  return l
}
function showJournal() {
  const attempted = [...journal].filter(([, list]) => list.length)
  let cleared = 0
  const entries = attempted
    .reverse()
    .map(([id, list]) => {
      const l = getLevel(id),
        max = solve(l).max
      const high = Math.max(...list.map((x) => x.score))
      if (high === max) cleared++
      return `<details ${id === level.id ? 'open' : ''}><summary>${id}　${l.title}・${high} / ${max} ${high === max ? '★' : ''}</summary>
    <p>${l.goal}</p>${list
      .slice(-6)
      .reverse()
      .map(
        (r) =>
          `<div class="memory"><b>${r.team} ${r.score} 點</b><div><span lang="en">${r.lines.map((x) => x.english).join(' ')}</span><small>${r.why || r.lines.map((x) => x.zh).join(' ')}</small></div></div>`
      )
      .join('')}
    <button class="secondary" data-level="${id}">再戰</button></details>`
    })
    .join('')
  dialog(
    '我的戰績',
    `<h3>已破盾 ${cleared} 關</h3>
    <p>${entries ? '每關顯示最近六次出擊。下載可保留每關最多一百次嘗試，包括最佳一擊。' : '打出第一句，就能在這裏比較句意和傷害。'}</p>
    ${entries}<p class="note">紀錄只在這個分頁。關閉或重新整理前，請另存需要的紀錄。</p>
    <div class="actions">${iconButton('levels', '選關', 'grid')}${entries ? iconButton('export', '下載戰績', 'download', 'primary') : iconButton('close', '返回手牌', 'undo', 'primary')}</div>`
  )
}
function saveFile(href, name) {
  const a = document.createElement('a')
  a.href = href
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 15000)
}
function exportJournal() {
  const out = ['Wordbound ・ DD365 英語卡牌對決', '本頁練習紀錄（每關最多保留一百次，包括最佳一擊）', '']
  for (const [id, list] of journal) {
    const l = getLevel(id)
    out.push(id + '　' + l.title + '　' + l.goal, '最高傷害 ' + solve(l).max)
    for (const [i, r] of list.entries()) {
      out.push(
        (r.team ? r.team + '　' : '') +
          '第 ' +
          (r.num || i + 1) +
          ' 次　' +
          r.score +
          ' 點　' +
          (r.blind ? '收起插圖' : r.gloss ? '顯示詞義' : '顯示插圖')
      )
      for (const line of r.lines) {
        out.push(line.english, line.why || line.zh)
        if (line.items)
          out.push(
            line.items.map((x) => clue(x.rule).join(' ') + ' +' + (x.match ? x.rule[2] : 0)).join('　')
          )
      }
      if (r.why) out.push('這次未符合本關句式，請修改再試。')
    }
    out.push('換個說法　' + l.transfer, '')
  }
  out.push('我改了哪個字或位置？句意怎樣改變？', '_________________________________')
  const href = URL.createObjectURL(
    new Blob(['\ufeff' + out.join('\r\n')], { type: 'text/plain;charset=utf-8' })
  )
  saveFile(href, 'Wordbound-練習紀錄.txt')
}
function startup() {
  const content = ''
  let invalid = false
  if (content) {
    try {
      vocabulary = installVocabulary(unpackVocabulary(content))
    } catch {
      invalid = true
    }
  }
  document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
  showSound()
  window.addEventListener('hashchange', readHash)
  readHash()
  if (invalid) dialog('未能讀取課堂字庫', '<p>請老師重新另存學生版。現在仍可使用內置關卡。</p>')
}
const operations = {
  home: () => visitStory(stories[0]),
  sound() {
    sound = !sound
    showSound()
    if (sound) chime('place')
  },
  levels: () => levelPanel(),
  arena: () => levelPanel(true),
  duel: matchPanel,
  beginMatch,
  quitMatch: () => openLevel(level),
  toggleAudio() {
    operations.sound()
    rulesPanel()
  },
  history: showJournal,
  teacher: instructor,
  hint: hintPanel,
  rules: rulesPanel,
  close: closePanel,
  undo,
  clear: reset,
  cast,
  flip: flipRoles,
  export: exportJournal,
  gloss() {
    if (blind) {
      blind = false
      gloss = false
    } else gloss = !gloss
    draw('#meanings')
  },
  assign() {
    blind = false
    gloss = false
    openLevel(level)
  },
  blind() {
    blind = true
    gloss = false
    openLevel(level)
  },
  resetPage() {
    dialog(
      '清除本頁紀錄？',
      '<p>手牌、戰績和本頁進度將會清空。已下載的檔案不受影響。</p><div class="actions">' +
        iconButton('close', '取消') +
        iconButton('confirmReset', '清除並返回第一關', 'refresh', 'primary') +
        '</div>'
    )
  },
  confirmReset() {
    storyBook.purge()
    journal.clear()
    blind = false
    gloss = false
    openLevel(openingLevel())
  },
  next() {
    const i = route().indexOf(level)
    if (i < 0) {
      instructor()
      $('createDeck').open = true
      $('createDeck').scrollIntoView({ block: 'nearest' })
    } else if (i === route().length - 1) showJournal()
    else openLevel(route()[i + 1])
  },
}
document.addEventListener('click', (e) => {
  if (busy) return
  const b = e.target.closest('button')
  if (!b || b.disabled) return
  if (storyBook.active) return storyBook.activate(b, e)
  const { level: id, slot: index, card, do: act } = b.dataset
  if (id) {
    const l = getLevel(id)
    if (l) {
      gloss = false
      openLevel(l)
    }
  } else if (index !== undefined)
    edit(Number(index), null, e.detail === 0 ? '[data-slot="' + index + '"]' : '')
  else if (card) choose(card, e.detail === 0 ? '[data-card="' + card + '"]' : '')
  else if (act && Object.hasOwn(operations, act)) operations[act]()
})
document.addEventListener('change', (e) => {
  if (e.target.closest('#custom')) previewCustom()
})
document.addEventListener('submit', (e) => {
  e.preventDefault()
  if (e.target.id === 'writeWords') {
    saveVocabulary()
    return
  }
  if (e.target.id === 'custom') {
    const l = previewCustom()
    if (l) {
      blind = false
      gloss = false
      openLevel(l)
    }
  }
  if (e.target.id === 'findCode') {
    const input = $('code').value.trim().toLowerCase().replace(/^#/, '')
    const chapter = storyFor(input.toUpperCase())
    if (chapter) return visitStory(chapter)
    const l = getLevel(input.startsWith('c-') ? 'C' + input.slice(1) : input.toUpperCase())
    if (l) {
      gloss = false
      openLevel(l)
    } else
      $('badCode').textContent = storyBook.active
        ? 'Check the code or choose a chapter above.'
        : '找不到這個題號。請檢查派題碼，或直接選關。'
  }
})
panel.addEventListener('close', () => {
  if (panel.open) return
  if ($('sigil')) {
    adjustShield()
    const b = $('meter').querySelector('b')
    if (b) b.textContent = best()
  }
})
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || panel.open || busy || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
  if (storyBook.active) return storyBook.key(e)
  if (/^[1-8]$/.test(e.key) && hand[Number(e.key) - 1]) {
    e.preventDefault()
    choose(hand[Number(e.key) - 1])
    if (!picks.includes(null)) $('cast').focus({ preventScroll: true })
  } else if (e.key === 'Backspace') {
    e.preventDefault()
    undo()
  } else if (e.key === 'Enter' && !e.target.closest('button')) {
    e.preventDefault()
    cast()
  }
})
function matchPanel() {
  if (match) {
    dialog(
      '要結束這場對戰嗎？',
      '<p>未揭曉的出牌不會計入戰績。</p><div class="actions">' +
        iconButton('close', '繼續對戰', 'undo') +
        iconButton('quitMatch', '結束對戰', 'close') +
        '</div>'
    )
    return
  }
  dialog(
    '同桌對戰',
    `<div class="guide"><h3>${level.id}　${level.title}</h3><p>${level.goal}</p>
    <p>兩組各有一次機會，用同一手牌比傷害。甲組先排句，乙組先別看。交機後換乙組，兩組完成才揭曉。</p>
    <p>對戰時會收起詞義、提示、教師手記和戰績。可隨時按「結束」回到練習。</p>
    <div class="actions">${iconButton('levels', '換一關', 'grid')}${iconButton('beginMatch', '甲組先出牌', 'swords', 'primary')}</div></div>`
  )
}
function matchControls(on) {
  document.body.classList.toggle('competing', on)
  const button = document.querySelector('.arenaNav')
  button.innerHTML = icon('swords') + (on ? '結束' : '<span class="wideOnly">同桌</span>對戰')
  $('cast').innerHTML = icon('swords') + (on ? '確認出牌' : '發動攻擊')
}
function endMatch() {
  if (!match) return
  gloss = match.gloss
  match = null
  matchControls(false)
}
function cleanHand() {
  picks.fill(null)
  cursor = 0
  moves = []
  drawGoal()
  draw()
  window.scrollTo(0, 0)
}
function beginMatch() {
  closePanel()
  match = { first: null, gloss }
  gloss = false
  matchControls(true)
  cleanHand()
  say('甲組先出牌')
}
function duelTally(a, b) {
  const cell = (score, bar = false) =>
    `<td>${score}${bar ? `<svg aria-hidden="true" viewBox="0 0 100 5" preserveAspectRatio="none"><rect width="${(100 * score) / answer.max}" height="5"/></svg>` : ''}</td>`
  const row = (team, play, other) => {
    const hits = dual() ? play.lines.map((line) => cell(play.valid ? line.score : 0)).join('') : ''
    return `<tr class="${play.score > other.score ? 'leader' : ''}"><th scope="row">${team}</th>${hits}${cell(play.score, true)}</tr>`
  }
  return `<table class="tally" aria-label="兩組傷害比較">
    <thead><tr><th scope="col">組別</th>${dual() ? '<th scope="col">第一擊</th><th scope="col">第二擊</th>' : ''}<th scope="col">總傷害 / ${answer.max}</th></tr></thead>
    <tbody>${row('甲組', a, b)}${row('乙組', b, a)}</tbody>
  </table><p class="insight">${duelFeedback(a, b)}</p>`
}
function commitMatch(attempt) {
  if (!match.first) {
    match.first = attempt
    cleanHand()
    say('請交給乙組')
    dialog(
      '輪到乙組',
      '<p>甲組已出牌。現在把裝置交給乙組，排好句子後才揭曉兩組的傷害。</p><div class="actions">' +
        iconButton('close', '乙組接手', 'next', 'primary') +
        '</div>'
    )
    return
  }
  const a = match.first,
    b = attempt
  remember(a, '甲組')
  remember(b, '乙組')
  endMatch()
  cleanHand()
  const title = a.score === b.score ? '平手！' : (a.score > b.score ? '甲組' : '乙組') + ' 勝出！'
  function side(name, play) {
    return `<section class="team"><h3>${name}　${play.score} / ${answer.max} 點</h3>${
      play.valid
        ? play.lines.map((l, i) => lineReport(l, i > 0)).join('')
        : `<p lang="en" class="translation">${play.lines.map((x) => x.english).join(' ')}</p><p class="insight">${play.why}</p>`
    }</section>`
  }
  if (sound) chime(a.score || b.score ? 'win' : 'back')
  dialog(
    title,
    `${duelTally(a, b)}
    ${dual() ? '' : '<p>' + level.goal + '</p>'}<div class="duelGrid">${side('甲組', a)}${side('乙組', b)}</div>
    <p class="insight">${level.transfer}</p><div class="actions">${iconButton('close', '自由練習', 'undo')}${iconButton('levels', '換一關', 'grid')}${iconButton('beginMatch', '再比一次', 'swords', 'primary')}</div>`,
    'wide result'
  )
}
function vocabularyForm() {
  return `<p>三個人物配三個動作，製作 18 關。學生打開另存的網頁就能玩，毋須匯入檔案。</p>
    <p class="note">請用角色名稱，不填學生資料。英文限 2 至 9 個字母，中文限 1 至 5 字。請先核對每個動詞都可以直接配另外兩個角色。程式只檢查格式。</p>
    <form id="writeWords">${vocabulary
      .map(
        (
          [en, zh],
          i
        ) => `${i === 0 ? '<h3>單數人物名詞 · 自動加 the</h3>' : i === 3 ? '<h3>第三人稱單數及物動詞 · 連詞尾 s</h3>' : ''}
      <div class="entry"><b>${i + 1}</b><input name="e${i}" aria-label="第 ${i + 1} 行英文" autocapitalize="off" autocomplete="off" maxlength="9" required value="${en}"><input name="c${i}" aria-label="第 ${i + 1} 行中文" autocomplete="off" maxlength="5" required value="${zh}"></div>`
      )
      .join('')}
    <p id="classSample" role="status"></p>
    <button id="savePage" class="primary">${icon('download')}另存學生版 HTML</button>
    <p class="note">只包含遊戲及這六組生字。先打開新檔試做 T01，再把檔案派給學生。內置教師手記可自由查看。</p></form>`
}
function previewVocabulary() {
  try {
    const form = new FormData($('writeWords'))
    const input = Array.from({ length: 6 }, (_, i) => [form.get('e' + i), form.get('c' + i)])
    const v = validateVocabulary(input)
    $('classSample').textContent =
      `T01　${v[0][1]}${v[3][1]}${v[1][1]}。The ${v[0][0]} ${v[3][0]} the ${v[1][0]}.`
    $('savePage').disabled = false
    return v
  } catch (err) {
    $('classSample').textContent = err.message
    $('savePage').disabled = true
    return null
  }
}
async function saveVocabulary() {
  const v = previewVocabulary()
  if (!v) return
  let page
  try {
    const source = await offlineSource()
    const empty = '<meta name="class-deck" content="">'
    if (!source.includes(empty)) throw Error('class-deck')
    page = source.replace(empty, '<meta name="class-deck" content="' + encodeURIComponent(JSON.stringify(v)) + '">')
  } catch { return downloadFailed() }
  saveFile(
    URL.createObjectURL(new Blob([page], { type: 'text/html;charset=utf-8' })),
    'Wordbound-Class-' + v[0][0] + '-' + v[3][0] + '.html'
  )
}
document.addEventListener('input', (e) => {
  if (e.target.closest('#writeWords')) previewVocabulary()
})
const storyBook = createStoryBook({
  dialog,
  closePanel,
  saveFile,
  say,
  reduced,
  getSound: () => sound,
  toggleSound: operations.sound,
  go: visitStory,
  classic(teach) {
    openLevel(openingLevel())
    if (teach) instructor()
    else levelPanel()
  },
  resetAll() {
    journal.clear()
    blind = false
    gloss = false
  },
})
const stopPracticeDrag = wordDrag($('play'), {
  enabled: () => !storyBook.active && !busy && !panel.open,
  source(node) {
    const start = node.closest('[data-slot],[data-card]')
    if (!start || !level) return
    const inSlot = start.dataset.slot !== undefined
    const word = inSlot ? picks[Number(start.dataset.slot)] : start.dataset.card
    return { start, inSlot, word, label: cards[word]?.en }
  },
  target: (node) => node.closest('[data-slot],#hand'),
  drop({ word }, index) {
    const origin = picks.indexOf(word)
    if (origin === index) return
    if (origin < 0) return edit(index, word)
    snapshot()
    ;[picks[index], picks[origin]] = [word, picks[index]]
    cursor = picks.indexOf(null)
    draw()
    if (sound) chime('place')
    say(cards[word].en + ' 已放到第 ' + (index + 1) + ' 格。')
  },
  back: (state) => edit(Number(state.start.dataset.slot), null),
})
startup()
