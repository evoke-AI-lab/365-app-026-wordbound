import { frameForLine, pictureOrder } from './pictures.mjs'
import { gradePicture, teacherLine } from './describe.mjs'
import { storyWords, storyParts } from './tales.mjs'

// Grammar first, then what the sentence describes. The game never diagnoses
// a well-formed sentence as a syntax mistake because its plot differs.
const wordType = (w) => storyWords[w]?.part
const isStoryVerb = (w) => ['transitive', 'intransitive'].includes(wordType(w))
const headTypes = ['name', 'plural', 'mass', 'single', 'subject', 'object']
const titleWord = (w) => w[0].toUpperCase() + w.slice(1)
export function lineEnglish(ids) {
  const comma = wordType(ids[0]) === 'adverb' ? 0 : ids[0] === 'through' ? 1 : -1
  return ids.map((w, i) => (i === 0 ? titleWord(w) : w) + (i === comma ? ',' : '')).join(' ') + '.'
}
function problem(why, at = 0) {
  return { why, at }
}
function phrase(list, subject, ids) {
  const end = list.at(-1),
    head = wordType(end),
    pos = ids.indexOf(end)
  const role = subject ? 'subject' : 'object'
  if (!list.length)
    return problem(
      subject
        ? 'Start with someone or something before the verb.'
        : 'Who or what receives the action? Add it after the verb.',
      subject ? 0 : ids.length - 1
    )
  const names = list.filter((w) => headTypes.includes(wordType(w)))
  if (names.length > 1)
    return problem(
      'The ' + role + ' has two nouns or pronouns. Try the verb between them.',
      ids.indexOf(names[1])
    )
  if (!headTypes.includes(head)) {
    if (head === 'adjective' || head === 'modifier')
      return problem('Put “' + end + '” before the noun it describes.', pos)
    if (head === 'article' || head === 'number')
      return problem('A noun comes after “' + end + '”. You can add an adjective in between.', pos)
    if (head === 'adverb')
      return problem('Keep the verb and its object together. Try the adverb at the end.', pos)
    return problem('Choose a noun or pronoun for the ' + role + '.', pos)
  }
  if (subject && head === 'object') return problem('Use “him” after the verb. Who showed Pip the way?', pos)
  const prefixes = list.slice(0, -1)
  const det = prefixes[0]
  const hasArticle = ['article', 'number'].includes(wordType(det))
  const modifiers = prefixes.slice(hasArticle ? 1 : 0)
  const misplaced = modifiers.find((w) => !['adjective', 'modifier'].includes(wordType(w)))
  if (misplaced)
    return problem(
      ['article', 'number'].includes(wordType(misplaced))
        ? 'Put “' + misplaced + '” before the adjective and noun.'
        : 'Try “' + misplaced + '” before the verb or at the end.',
      ids.indexOf(misplaced)
    )
  if ((head === 'subject' || head === 'object' || head === 'name') && prefixes.length)
    return problem(
      'Here “' +
        end +
        '” can be the ' +
        role +
        ' on its own. Try that describing word with a different noun.',
      ids.indexOf(list[0])
    )
  if (head === 'single' && !hasArticle)
    return problem('“' + end + '” is singular. Try “a” or “the” before it.', pos)
  if (det === 'a' && head !== 'single')
    return problem('Use “a” with one thing you can count. Look again at “' + end + '”.', ids.indexOf(det))
  if (det === 'a' && /^[aeiou]/i.test(list[1]))
    return problem(
      'That word begins with a vowel sound. Save “a” for a different phrase.',
      ids.indexOf(det)
    )
  if (det === 'two' && head !== 'plural') return problem('Two needs a plural noun.', pos)
  if (modifiers.includes('winter') && (end !== 'nights' || modifiers.at(-1) !== 'winter'))
    return problem('Use “winter” just before “nights” in this story.', ids.indexOf('winter'))
  return { noun: end, words: list }
}

export function parseStory(ids) {
  if (!Array.isArray(ids) || ids.length < 3 || ids.some((w) => !storyWords[w]))
    return problem('Fill the spaces with cards from this chapter.')
  const verbs = ids.filter(isStoryVerb)
  if (verbs.length !== 1)
    return problem(
      verbs.length
        ? 'Choose one action. Save the other verb for another line.'
        : 'Something needs to happen. Which card is a verb?',
      verbs.length > 1 ? ids.indexOf(verbs[1]) : 1
    )
  const verb = verbs[0],
    v = ids.indexOf(verb)
  const transitive = wordType(verb) === 'transitive'
  const adv = ids.filter((w) => wordType(w) === 'adverb')
  if (adv.length > 1)
    return problem('Use one adverb here. Save the other for another action.', ids.indexOf(adv[1]))
  const modifier = adv[0]
  if (modifier && ![0, v - 1, ids.length - 1].includes(ids.indexOf(modifier)))
    return problem(
      'Try “' + modifier + '” at the start, before the verb or at the end.',
      ids.indexOf(modifier)
    )
  const prep = ids.indexOf('through')
  if (prep >= 0 && (verb !== 'flew' || ids[prep + 1] !== 'rain' || (prep !== 0 && prep !== ids.length - 2)))
    return problem('Keep “through rain” together at the start or end.', prep)
  const core = ids.filter((w, i) => w !== modifier && (prep < 0 || (i !== prep && i !== prep + 1)))
  const center = core.indexOf(verb)
  const actor = phrase(core.slice(0, center), true, ids)
  if (actor.why) return actor
  const rest = core.slice(center + 1)
  if (!transitive && rest.length)
    return problem(
      '“' + verb + '” needs no object here. Try describing the action instead.',
      ids.indexOf(rest[0])
    )
  const object = transitive ? phrase(rest, false, ids) : null
  if (object?.why) return object
  const coreKey = [actor.noun, verb, object?.noun || ''].join('|')
  const detail = [
    actor.words.join(' '),
    verb,
    object?.words.join(' ') || '',
    modifier || '',
    prep >= 0 ? 'through rain' : '',
  ].join('|')
  const roles = ids.map((w) => {
    const word = storyWords[w]
    const label = actor.words.includes(w)
      ? 'Subject'
      : object?.words.includes(w)
        ? 'Object'
        : w === verb
          ? 'Past tense'
          : w === modifier
            ? 'Adverb'
            : 'Prepositional phrase'
    return { word: w, label, part: storyParts[word.part], meaning: word.meaning, base: word.base }
  })
  return { verb, actor, object, modifier, prep, roles, coreKey, detail }
}

// Index the possible facts once. A preposed adverb or through-phrase does
// not change the scene. Whole sentences can be submitted in any order.
const storyIndex = new WeakMap()
function referenceLines(s) {
  if (storyIndex.has(s)) return storyIndex.get(s)
  const index = new Map()
  for (const reading of s.routes)
    for (const [beat, line] of reading.entries()) {
      const p = parseStory(line)
      if (p.why) throw Error(s.id + ' / ' + line.join(' ') + ' / ' + p.why)
      if (!index.has(p.detail)) index.set(p.detail, { ...p, line, beat })
    }
  const result = Array.from(index.values())
  storyIndex.set(s, result)
  return result
}
// A voice change keeps every vocabulary card in its slot. The grammar
// helper joins the verb on screen. Only the semantic roles change places.
// Restrict the activity to two noun phrases, without case changes or
// displaced modifiers. "He was guided..." would require a different card.
const participles = new Map([
  ['followed', 'followed'],
  ['helped', 'helped'],
  ['trapped', 'trapped'],
  ['pulled', 'pulled'],
  ['pecked', 'pecked'],
  ['covered', 'covered'],
  ['found', 'found'],
  ['turned', 'turned'],
  ['hid', 'hidden'],
  ['shook', 'shaken'],
  ['held', 'held'],
  ['lit', 'lit'],
  ['filled', 'filled'],
])
export function passiveForm(ids, surface = parseStory(ids)) {
  if (
    surface.why ||
    !surface.object ||
    !participles.has(surface.verb) ||
    surface.modifier ||
    surface.prep >= 0
  )
    return null
  const { actor, verb, object } = surface
  if ([actor.noun, object.noun].some((w) => ['object', 'subject'].includes(wordType(w)))) return null
  const auxiliary = wordType(actor.noun) === 'plural' ? 'were' : 'was'
  const participle = participles.get(verb)
  const phrase = auxiliary + ' ' + participle + ' by'
  const slot = ids.indexOf(verb)
  const words = ids.map((word, i) => (i === slot ? phrase : word))
  // Canonical active order for checking who did what to whom.
  const reverse = [...object.words, verb, ...actor.words]
  return { words, reverse, slot, auxiliary, participle, phrase, english: lineEnglish(words) }
}

function describeRoles(surface, form) {
  return surface.roles.map((card, i) => {
    if (i === form.slot)
      return {
        ...card,
        word: form.phrase,
        label: 'Passive verb',
        part: 'past',
        meaning: '“' + form.auxiliary + '” goes with the subject. “By” introduces who or what did it.',
      }
    const subject = surface.actor.words.includes(card.word)
    return { ...card, label: subject ? 'Subject · receives the action' : 'Agent · does the action' }
  })
}

export function storyGrade(s, ids, passive = false) {
  if (
    !Array.isArray(ids) ||
    ids.length !== s.width ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !s.bank.includes(id))
  )
    return { valid: false, score: 0, why: 'Use ' + s.width + ' different cards from this chapter.' }
  const surface = parseStory(ids)
  const form = passiveForm(ids, surface)
  const english = passive && form ? form.english : lineEnglish(ids)
  if (surface.why) return { ...surface, ids, english, valid: false, score: 0 }
  if (passive && !form)
    return { ids, english, valid: false, score: 0, why: 'Use the active form with these cards.' }
  const read = passive ? parseStory(form.reverse) : surface
  const refs = referenceLines(s)
  const exact = refs.find((x) => x.detail === read.detail)
  const event = exact || refs.find((x) => x.coreKey === read.coreKey)
  const match =
    event ||
    refs.find((x) => x.verb === read.verb && x.actor.noun === read.actor.noun) ||
    refs.find((x) => x.verb === read.verb)
  const beat = match.beat
  const frame = frameForLine(s, ids)
  // A different arrangement can still describe the scene. The card
  // puzzle keeps its original target. My words can go past that target.
  if (!exact && frame >= 0) {
    const reading = gradePicture(s, frame, english, ids)
    if (reading.event) {
      const total = Math.min(s.perHit, reading.score)
      const parts = [
        ['Grammar', 10],
        ['Scene', 20],
      ]
      if (s.perHit > 30) parts.push(['Detail', total - 30])
      return {
        ...reading,
        written: false,
        score: total,
        points: parts,
        exact: total >= s.perHit,
        roles: passive ? describeRoles(surface, form) : read.roles,
        verb: read.verb,
        passive: !!passive,
        flip: null,
      }
    }
  }
  const points = [
    ['Grammar', 10],
    ['Scene', event ? 20 : 0],
  ]
  if (s.width > 3) points.push(['Detail', exact ? s.perHit - 30 : 0])
  const score = points.reduce((sum, x) => sum + x[1], 0)
  const opposite = form && (passive ? surface : parseStory(form.reverse))
  const reversible = !event && !!opposite && refs.some((x) => x.detail === opposite.detail)
  const flip = reversible ? { swap: form.reverse, other: passive ? lineEnglish(ids) : form.english } : null
  const agent = read.actor.words.join(' ')
  const receiver = read.object?.words.join(' ')
  let feedback
  if (exact) feedback = 'Your sentence matches the picture.'
  else if (event) feedback = 'The action matches. Check the words that describe the scene.'
  else if (reversible && read.verb === 'trapped') {
    feedback =
      'Your sentence says the rabbits caught the ' +
      receiver +
      '. In the picture, the rabbits are the ones caught.'
  } else if (reversible) {
    feedback =
      'Who does the action? In your sentence it is “' +
      agent +
      '”. In the picture it is “' +
      receiver +
      '”.'
  } else if (match.actor.noun !== read.actor.noun) {
    feedback =
      'The grammar works. “' +
      titleWord(agent) +
      '” did the action in your sentence. Who or what did it in the picture?'
  } else feedback = 'The grammar works. Look again at what receives the action.'
  return {
    ids: ids.slice(),
    english,
    valid: true,
    points,
    score,
    feedback,
    exact: !!exact,
    event: !!event,
    beat,
    passive: !!passive,
    flip,
    roles: passive ? describeRoles(surface, form) : read.roles,
    verb: read.verb,
    frame,
    clue: s.cues[frame < 0 ? beat : frame],
  }
}
// Each picture needs its own accurate sentence. A detailed line can make
// up points for a shorter line. Keep one last point per missing picture.
export function storyProgress(s, hits) {
  const score = hits.reduce((n, h) => n + (h?.score || 0), 0)
  const frames = new Set(
    hits.filter((h) => h?.event && (h.written || h.exact) && s.pictures[h.frame]).map((h) => h.frame)
  )
  const missing = s.count - frames.size
  const left = Math.max(missing, s.hp - score)
  return { score, missing, left, won: left === 0 }
}
export function storyTotal(s, rows, passives = [], written = []) {
  const incomplete = { score: 0, complete: false, won: false, lines: [] }
  if (
    !Array.isArray(rows) ||
    rows.length !== s.count ||
    rows.some((r) => !Array.isArray(r) || r.length !== s.width)
  )
    return incomplete
  if (written.some(Boolean)) {
    if (written.length !== s.count) return incomplete
    const words = rows.flat().filter(Boolean)
    if (words.some((w) => !s.bank.includes(w)) || new Set(words).size !== words.length) return incomplete
    const claimed = new Set()
    const lines = []
    for (const [i, row] of rows.entries()) {
      const entry = written[i]
      if (entry) {
        if (
          row.some(Boolean) ||
          passives[i] ||
          !Number.isInteger(entry.frame) ||
          !s.pictures[entry.frame] ||
          claimed.has(entry.frame)
        )
          return incomplete
        claimed.add(entry.frame)
        const line = entry.teacher
          ? teacherLine(s, entry.frame, entry.english, entry.detailCount, entry.ids)
          : gradePicture(s, entry.frame, entry.english, entry.ids)
        if (!line.valid) return incomplete
        lines.push(line)
      } else {
        if (!row.every(Boolean)) return incomplete
        lines.push(storyGrade(s, row, passives[i] === true))
      }
    }
    return { ...storyProgress(s, lines), complete: true, lines }
  }
  const words = rows.flat()
  if (
    words.length !== s.bank.length ||
    words.some((w) => !s.bank.includes(w)) ||
    new Set(words).size !== words.length
  )
    return incomplete
  const lines = rows.map((row, i) => storyGrade(s, row, passives[i] === true))
  const score = lines.reduce((n, l) => n + l.score, 0)
  return { score, complete: true, won: storyProgress(s, lines).won, lines }
}

// Exact covers of the small fact list rather than permutations of 25 words.
// Every suggestion leaves enough cards to write the rest of the page.
const coverCache = new WeakMap()
export function storyPlans(s) {
  if (coverCache.has(s)) return coverCache.get(s)
  const refs = referenceLines(s)
  const verbs = s.routes[0].map((line) => line.find(isStoryVerb))
  const pools = verbs.map((v) => refs.filter((x) => x.verb === v))
  const plans = []
  function extend(rows, used) {
    if (rows.length === s.count) {
      plans.push(rows)
      return
    }
    for (const { line } of pools[rows.length]) {
      if (line.some((w) => used.has(w))) continue
      extend([...rows, line], new Set([...used, ...line]))
    }
  }
  extend([], new Set())
  if (!plans.length) throw Error('No story solution ' + s.id)
  coverCache.set(s, plans)
  return plans
}
export function rewrites(line) {
  const read = parseStory(line)
  if (read.why) return []
  const forms = [line]
  if (read.modifier) {
    const stem = line.filter((w) => w !== read.modifier)
    forms.push(
      [read.modifier, ...stem],
      [...stem, read.modifier],
      [...read.actor.words, read.modifier, read.verb, ...(read.object?.words || [])]
    )
  }
  if (read.prep >= 0) {
    const stem = line.filter((w) => w !== 'through' && w !== 'rain')
    forms.push(['through', 'rain', ...stem], [...stem, 'through', 'rain'])
  }
  return [...new Map(forms.map((ids) => [ids.join(' '), ids])).values()].filter(
    (ids) => parseStory(ids).detail === read.detail
  )
}
export function storyHint(s, rows, index, passives = [], written = []) {
  const set = new Set(rows.flat().filter(Boolean))
  const pinned = rows.map((line, i) => (i === index ? [] : line.filter(Boolean)))
  const current = rows[index]
  const picture = pictureOrder(s, rows, written)[index]
  let best = null
  for (const plan of storyPlans(s)) {
    const rest = plan.filter((line) => !written.some((entry) => entry?.frame === frameForLine(s, line)))
    let bad = false
    for (const taken of pinned) {
      if (!taken.length) continue
      const at = rest.findIndex((r) => taken.every((w) => r.includes(w)))
      if (at < 0) {
        bad = true
        break
      }
      rest.splice(at, 1)
    }
    if (bad) continue
    for (const line of rest)
      for (const normal of rewrites(line)) {
        const passiveOrder = passiveForm(normal)?.reverse
        const options = [{ ids: normal, passive: false }]
        if (passiveOrder) options.push({ ids: passiveOrder, passive: true })
        for (const { ids, passive } of options) {
          // Preserve a student's chosen opening. Prefer their current voice
          // for ties. Only offer the helper once the vocabulary is in place.
          const closeness =
            ids.reduce((sum, w, i) => sum + (current[i] === w ? 4 : set.has(w) ? 1 : 0), 0) +
            (passive === !!passives[index] ? 0.5 : 0) +
            (frameForLine(s, ids) === picture ? 0.25 : 0)
          if (!best || closeness > best.closeness) {
            const report = storyGrade(s, ids, passive)
            const at = ids.findIndex((w, i) => current[i] !== w)
            best = {
              closeness,
              ids,
              at,
              beat: report.beat,
              frame: report.frame,
              clue: report.clue,
              passive,
              changeVoice: at === -1 && passive !== !!passives[index],
            }
          }
        }
      }
  }
  if (best) return best
  const other = rows.findIndex(
    (r, i) => i !== index && r.some(Boolean) && !storyGrade(s, r, passives[i]).exact
  )
  return { conflict: other < 0 ? rows.findIndex((r, i) => i !== index && r.some(Boolean)) : other }
}

// Pure moves are shared by touch, pointer drag, keyboard, undo and hints.
export function moveWord(s, rows, index, slot, word) {
  if (
    !s.bank.includes(word) ||
    !Number.isInteger(index) ||
    !rows[index] ||
    !Number.isInteger(slot) ||
    slot < 0 ||
    slot >= s.width
  )
    return rows
  const next = rows.map((r) => r.slice())
  const old = next.findIndex((row) => row.includes(word))
  if (old === index && next[index][slot] === word) return rows
  if (old >= 0) next[old][next[old].indexOf(word)] = next[index][slot]
  next[index][slot] = word
  return next
}
