import { cards, actions } from './cards.mjs'

// The rules describe the exercise, not all possible grammatical English.
// Match the *roles*, not a concatenated string. Each token consumes one card.
const roles = {
  a: ['n', '行動者', '一個做動作的角色'],
  b: ['n', '對象', '一個接受動作的角色'],
  v: ['v', '動作', '動作'],
  d: ['adv', '怎樣', '描述動作方式的副詞'],
  m: ['modal', '能力', 'can 或 cannot'],
  h: ['be', '配對', 'is 或 are'],
  q: ['do', '提問', 'Do 或 Does'],
  p: ['pass', '被動', '過去分詞和 by'],
  t: ['time', '時間', '時間詞'],
  j: ['adj', '特徵', '形容詞'],
  n: ['bare', '名詞', '不帶 the 的名詞'],
  l: ['art', '冠詞', '獨立一張的 the'],
  r: ['rel', '連接', 'that'],
  s: ['n', '另一角色', '描述中做動作的角色'],
  z: ['v', '另一動作', '描述中的動作'],
}
export const syntax = {
  basic: ['avb'],
  describe: ['ljnvb', 'avljn'],
  manner: ['avbd', 'advb', 'davb'],
  modal: ['amvb'],
  continuous: ['ahvb'],
  time: ['avbt', 'tavb'],
  question: ['qavb'],
  passive: ['bhpa'],
  relative: ['arszvb'],
}
export const lengthOf = (level) => syntax[level.kind][0].length
export const needed = (level) => lengthOf(level) * level.hits.length
export function scaffolds(level) {
  return [...syntax[level.kind][0]].map((x) => roles[x][1])
}
const normal = (s) => s[0].toUpperCase() + s.slice(1)
export function wordsInOrder(ids, kind) {
  return (
    ids
      .map((id, i) => {
        const s = cards[id].en
        if (i) return s
        const comma = cards[id].pos === 'adv' || id === 'yesterday'
        return normal(s) + (comma ? ',' : '')
      })
      .join(' ') + (kind === 'question' ? '?' : '.')
  )
}
export const axisTitle = {
  actor: '行動者',
  verb: '動作',
  target: '對象',
  actorAdj: '行動者的特徵',
  targetAdj: '對象的特徵',
  manner: '方式',
  mode: '能力',
  aspect: '時態',
  time: '時間',
  mood: '語氣',
  voice: '語態',
  relativeActor: '子句的行動者',
  relativeVerb: '子句的動作',
}
export function clue(rule) {
  const [axis, value] = rule
  return [
    axisTitle[axis],
    value
      .split('|')
      .map((id) => cards[id]?.zh || { now: '正在進行', question: '提問', passive: '被動' }[id])
      .join('或'),
  ]
}
function meaning(r) {
  const word = (id) => cards[id].zh
  const a = (r.actorAdj ? word(r.actorAdj) : '') + word(r.actor)
  const b = (r.targetAdj ? word(r.targetAdj) : '') + word(r.target)
  const v = word(r.verb)
  if (r.relativeActor) return word(r.relativeActor) + word(r.relativeVerb) + a + '。' + a + v + b + '。'
  if (r.voice) return b + '被' + a + v + '。'
  if (r.mood) return a + '平日會' + v + b + '嗎？'
  const mod =
    (r.mode ? word(r.mode) : '') +
    (r.manner ? word(r.manner) : '') +
    (r.time ? word(r.time) : '') +
    (r.aspect ? '正在' : '')
  return a + mod + v + (r.time === 'yesterday' ? '了' : '') + b + '。'
}
function checkForm(w, kind) {
  const plural = w.a?.number === 'pl'
  if (kind === 'modal' || kind === 'question') {
    if (w.q && w.q.id !== (plural ? 'do' : 'does'))
      return '先看問句的主語。' + w.a.en + ' 是' + (plural ? '複數，用 Do。' : '單數，用 Does。')
    if (w.v.form !== 'base')
      return (w.m?.en || normal(w.q.en)) + ' 已經在句中，主要動詞要用原形。找一張沒有詞尾變化的動詞。'
    return ''
  }
  if (kind === 'passive' || kind === 'continuous') {
    const first = kind === 'passive' ? w.b : w.a
    if (w.h.id !== (first.number === 'pl' ? 'are' : 'is'))
      return (
        '第一個名詞組 ' + first.en + ' 是' + (first.number === 'pl' ? '複數，用 are。' : '單數，用 is。')
      )
    if (kind === 'continuous' && w.v.form !== 'ing')
      return '要表達正在進行的動作，is 或 are 之後還要接 -ing 形式。'
    return ''
  }
  if (kind === 'time' && w.t.id === 'yesterday')
    return w.v.form === 'past' ? '' : '昨天發生的事要用過去式。有些動詞變化時不會加 -ed。'
  if (kind === 'time' && w.v.form === 'past')
    return '這裏說的是現在每天的習慣，選一般現在式，或改用昨天的時間牌。'
  if (w.z && w.z.form !== (w.s.number === 'pl' ? 'base' : 'third'))
    return 'that 後面還有一個小句子。看第二個角色，讓緊接的動詞跟它配對。'
  if (w.v.form !== (plural ? 'base' : 'third')) {
    const name = w.a?.en || w.n.en
    return (
      name +
      ' 是' +
      (plural
        ? '複數。一般現在式的動詞用原形，毋須加 s。'
        : '單數。一般現在式要選第三人稱單數的動詞，留意 -s 或 -es。')
    )
  }
  return ''
}
function byShape(kind, cs, shape) {
  const w = Object.fromEntries([...shape].map((key, i) => [key, cs[i]]))
  const why = checkForm(w, kind)
  if (why) return { why }
  const r = { actor: w.a?.id || w.n.root, verb: (w.v || w.p).root, target: w.b?.id || w.n.root }
  if (w.j) r[w.a ? 'targetAdj' : 'actorAdj'] = w.j.id
  if (w.d) r.manner = w.d.id
  if (w.m) r.mode = w.m.id
  if (w.t) r.time = w.t.id
  if (w.q) r.mood = 'question'
  if (w.p) r.voice = 'passive'
  if (w.h && !w.p) r.aspect = 'now'
  if (w.z) {
    r.relativeActor = w.s.id
    r.relativeVerb = w.z.root
  }
  return { r, shape }
}
export function parse(kind, ids) {
  const shapes = syntax[kind],
    cs = ids.map((id) => cards[id])
  if (!Array.isArray(shapes) || ids.length !== shapes[0].length || cs.some((c) => !c))
    return { why: '先用指定張數的牌完成句子。' }
  let choices = shapes
  for (let i = 0; i < cs.length; i++) {
    const next = choices.filter((shape) => roles[shape[i]][0] === cs[i].pos)
    if (!next.length) {
      const want = [...new Set(choices.map((s) => roles[s[i]][2]))].join('或')
      if (kind === 'manner' && cs[i].pos === 'adv' && i === 2)
        return { why: '副詞把動詞和賓語分開了。把它移到全句末尾、句首或動詞前。' }
      if (kind === 'describe' && cs[i].pos === 'bare' && cs[i - 1]?.id === 'the')
        return { why: '這裏要描述角色的特徵。把形容詞放在 the 和名詞之間。' }
      return { why: '第 ' + (i + 1) + ' 張用了 ' + cs[i].en + '。這一關的句式在這裏需要' + want + '。' }
    }
    choices = next
  }
  return byShape(kind, cs, choices[0])
}
function evaluateLine(level, index, ids, parsed) {
  const { r, why, shape } = parsed || parse(level.kind, ids)
  const english = wordsInOrder(ids, level.kind)
  if (why) return { why, score: 0, english, ids }
  const items = level.hits[index].map((rule) => ({ rule, match: rule[1].split('|').includes(r[rule[0]]) }))
  return {
    ids,
    english,
    zh: meaning(r),
    roles: r,
    shape,
    items,
    score: 10 + items.reduce((sum, x) => sum + (x.match ? x.rule[2] : 0), 0),
  }
}
export function grade(level, ids) {
  if (
    !Array.isArray(ids) ||
    ids.length !== needed(level) ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !level.hand.includes(id))
  ) {
    return { valid: false, score: 0, why: '請用這一手牌排好所有位置。每張牌只可使用一次。', lines: [] }
  }
  const n = lengthOf(level)
  const lines = level.hits.map((_, i) => evaluateLine(level, i, ids.slice(n * i, n * i + n)))
  const failed = lines.findIndex((x) => x.why)
  if (failed !== -1) {
    const why = (lines.length > 1 ? '第 ' + (failed + 1) + ' 句・' : '') + lines[failed].why
    return { valid: false, score: 0, lines, why, failed }
  }
  return { valid: true, lines, score: lines.reduce((s, x) => s + x.score, 0) }
}

// Search by grammar, then reserve the used cards before considering a second
// strike. Results include all ties. No answer or target total is hardcoded.
export function solve(level) {
  if (new Set(level.hand).size !== level.hand.length || level.hand.some((id) => !cards[id]))
    throw Error('Bad cards ' + level.id)
  const solutions = []
  let max = 0,
    count = 0
  function visit(pool, index, used, sum) {
    for (const shape of syntax[level.kind]) {
      const sentence = []
      function choose(i) {
        if (i === shape.length) {
          const parsed = byShape(
            level.kind,
            sentence.map((id) => cards[id]),
            shape
          )
          if (parsed.why) return
          const line = evaluateLine(level, index, sentence, parsed)
          const total = sum + line.score,
            combo = used.concat(sentence)
          if (index + 1 < level.hits.length) {
            visit(
              pool.filter((id) => !sentence.includes(id)),
              index + 1,
              combo,
              total
            )
          } else {
            count++
            if (total > max) {
              max = total
              solutions.length = 0
            }
            if (total === max) solutions.push(combo)
          }
          return
        }
        for (const id of pool) {
          if (cards[id].pos !== roles[shape[i]][0] || sentence.includes(id)) continue
          sentence.push(id)
          choose(i + 1)
          sentence.pop()
        }
      }
      choose(0)
    }
  }
  visit(level.hand, 0, [], 0)
  if (!count) throw Error('No solution ' + level.id)
  return { max, solutions, count }
}

export function breakdown(line) {
  if (!line?.shape) return null
  const r = line.roles
  const labels = {
    a: r.voice ? '行動者' : '主語 · 行動者',
    b: r.voice ? '主語 · 接受動作' : '賓語 · 對象',
    v: r.relativeVerb ? '主句動詞' : '主要動詞',
    d: '副詞 · 方式',
    j: '形容詞',
    l: '冠詞',
    n: r.actorAdj ? '主語的名詞' : '賓語的名詞',
    m: '情態動詞',
    h: 'be 動詞',
    p: '過去分詞 + by',
    r: '關係代名詞',
    s: '子句主語',
    z: '子句動詞',
    q: '提問助動詞',
    t: '時間',
  }
  const tiles = line.ids.map((id, i) => {
    const key = line.shape[i]
    const card = cards[id]
    return { key, label: labels[key], en: i === 0 ? normal(card.en) : card.en, zh: card.zh }
  })
  let focus = ''
  if (r.voice || r.relativeVerb || r.mood) {
    const verb = actions.find(([base]) => base === r.verb)
    const simple = wordsInOrder([r.actor, verb[cards[r.actor].number === 'sg' ? 1 : 0], r.target], 'basic')
    focus = (r.voice ? '改成主動句' : r.mood ? '改成陳述句' : '收起 that 引出的子句') + '　' + simple
  } else if (r.actorAdj || r.targetAdj) {
    focus =
      '形容詞 ' +
      (r.actorAdj || r.targetAdj) +
      ' 描述的是 ' +
      cards[r.actorAdj ? r.actor : r.target].en.slice(4) +
      '。'
  } else if (r.manner) {
    focus =
      r.manner +
      ' 說明 ' +
      tiles.find((t) => t.key === 'v').en +
      ' 的方式。副詞可以移位，行動者和對象保持不變。'
  } else if (r.time) {
    focus =
      cards[r.time].en +
      ' 說明動作何時發生。看看動詞 ' +
      tiles.find((t) => t.key === 'v').en +
      ' 用了哪種形式。'
  } else if (r.mode) {
    focus = r.mode + ' 之後的 ' + r.verb + ' 用原形。'
  } else if (r.aspect) {
    focus = tiles[1].en + ' ' + tiles[2].en + ' 表示動作正在進行。'
  } else {
    focus = '動詞前是做動作的角色，動詞後是接受動作的角色。'
  }
  return { tiles, focus }
}

// A single, concrete contrast for class discussion. Compare the two real
// attempts rather than assuming either team played a model solution.
export function duelFeedback(a, b) {
  const combo = a.lines.length === 2
  if (!a.valid || !b.valid) {
    const team = !a.valid && !b.valid ? '兩組' : !a.valid ? '甲組' : '乙組'
    return team + '要先調整句式。' + (combo ? '兩句都成句，兩擊才計分。' : '先核對詞序和動詞形式。')
  }
  if (a.score === b.score) {
    const same = a.lines.every((line, i) => line.english === b.lines[i].english)
    return same
      ? '兩組排出了相同的句子。對調兩個角色，句意和傷害會怎樣變？'
      : '排法不同，總傷害卻一樣。找出兩組用詞或語序不同的地方，意思也相同嗎？'
  }
  const [win, other, name] = a.score > b.score ? [a, b, '甲組'] : [b, a, '乙組']
  const behind = other.lines[0].score - win.lines[0].score
  const lead =
    combo && behind > 0
      ? name + '首擊落後 ' + behind + ' 點，最後反勝 ' + (win.score - other.score) + ' 點。'
      : ''
  const gains = win.lines.flatMap((line, index) =>
    line.items
      .filter((item, i) => item.match && !other.lines[index].items[i].match)
      .map(({ rule }) => ({ line, index, rule }))
  )
  const pick = gains.sort((x, y) => y.rule[2] - x.rule[2])[0]
  if (!pick) return lead || '比較兩組得到的加分，哪一項造成分差？'
  const { line, index, rule } = pick
  const [axis, , points] = rule
  const role = {
    actor: 'an',
    target: 'bn',
    verb: 'vp',
    targetAdj: 'j',
    actorAdj: 'j',
    manner: 'd',
    mode: 'm',
    time: 't',
    relativeActor: 's',
    relativeVerb: 'z',
  }[axis]
  const word = role && cards[line.ids[[...line.shape].findIndex((key) => role.includes(key))]]?.en
  const term = word || clue(rule)[1]
  const which = combo ? (index ? '第二擊' : '第一擊') : ''
  const r = line.roles
  const reason =
    {
      actor: r.voice ? '把 ' + term + ' 放在 by 後，指出誰做動作' : '選了 ' + term + ' 做行動者',
      target: r.voice ? '把 ' + term + ' 放在句首，指出誰接受動作' : '用 ' + term + ' 做賓語',
      verb: '用 ' + term + ' 表達「' + cards[r.verb].zh + '」',
      actorAdj: '用 ' + term + ' 形容 ' + cards[r.actor].en.slice(4),
      targetAdj: '用 ' + term + ' 形容 ' + cards[r.target].en.slice(4),
      manner: '用 ' + term + ' 描述動作的方式',
      mode: '用 ' + term + ' 表示「' + clue(rule)[1] + '」',
      time: '用 ' + term + ' 說明動作的時間',
      relativeActor: '用 ' + term + ' 做子句的主語',
      relativeVerb: '用 ' + term + ' 做子句的動詞',
    }[axis] || '符合「' + axisTitle[axis] + '」的條件'
  return lead + (lead ? '' : name) + which + reason + '，這項多拿 ' + points + ' 點。'
}
