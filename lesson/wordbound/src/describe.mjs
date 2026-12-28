import { readDescription, writingLimit } from './english.mjs'
import { pictureId } from './pictures.mjs'
import { sceneAt } from './scenes.mjs'

export const maxDescription = 70
const similar = new Map(
  Object.entries({
    giant: 'big',
    enormous: 'big',
    large: 'big',
    huge: 'big',
    little: 'small',
    tiny: 'small',
    grey: 'gray',
    gold: 'golden',
    pretty: 'beautiful',
    lovely: 'beautiful',
    cute: 'cute',
    scared: 'frightened',
    afraid: 'frightened',
    worried: 'frightened',
    magical: 'magic',
    fast: 'quick',
    pointed: 'sharp',
    silently: 'quietly',
    tight: 'tightly',
    firmly: 'tightly',
    shiny: 'shining',
    bright: 'bright',
    glowing: 'shining',
    fluffy: 'furry',
    silent: 'quiet',
    smart: 'clever',
    icy: 'cold',
    sparkle: 'shine',
    twinkle: 'shine',
    flicker: 'glow',
    spot: 'see',
    notice: 'see',
    stuck: 'trapped',
    beneath: 'under',
    beside: 'next_to',
    inside: 'in',
    leap: 'jump',
    hop: 'jump',
    flutter: 'fly',
    hover: 'fly',
    tremble: 'shiver',
    prickly: 'thorny',
    gently: 'softly',
  })
)
const equivalent = (word) => similar.get(word) || word
const matches = (list, key) => list.some((word) => equivalent(word) === equivalent(key))
const numberWords = new Set('one two three four five six seven eight nine ten many several some'.split(' '))
const colors = new Set(
  'white black red yellow blue gray green purple golden brown pink orange bronze silver'.split(' ')
)
const sizes = new Set(['small', 'big', 'large', 'tiny'])
function featureKey(word) {
  if (numberWords.has(word)) return 'count'
  const key = equivalent(word)
  if (colors.has(key)) return 'colour'
  if (sizes.has(key)) return 'size'
  if (['fast', 'quick', 'slow'].includes(key)) return 'speed'
  if (['shining', 'bright'].includes(key)) return 'glow'
  return key
}
const labelName = (w) => (w === 'pip' ? 'Pip' : w === 'noa' ? 'Noa' : w)
function failed(why, unknown = false) {
  return { written: true, valid: false, exact: false, event: false, score: 0, points: [], why, unknown }
}
function descriptionPoints(s, event, detailCount, identifies = false) {
  const points = [
    ['Grammar', 10],
    ['Picture', event ? 20 : identifies ? 10 : 0],
  ]
  // In the two five-card chapters the first detail is worth 20, keeping
  // even a line with a single meaningful adjective at its original goal.
  const award = detailCount ? Math.min(40, detailCount * 10 + (s.width === 5 ? 10 : 0)) : 0
  if (event) points.push(['Details', award])
  return { points, score: points.reduce((sum, p) => sum + p[1], 0) }
}
function scored(s, frame, ids, text, data) {
  return {
    written: true,
    valid: true,
    frame,
    ids: ids.slice(),
    english: text,
    beat: frame,
    clue: s.cues[frame],
    passive: false,
    exact: data.event && data.score >= s.perHit,
    ...data,
  }
}

// Human review is available to a teacher for a construction beyond the
// small local grammar. Keep the same point scale and plain-text boundary.
export function teacherLine(s, frame, value, count, ids = []) {
  if (
    typeof value !== 'string' ||
    value.length > writingLimit ||
    !Number.isInteger(frame) ||
    !Number.isInteger(count) ||
    count < 0 ||
    count > 4 ||
    !s.pictures[frame]
  )
    return failed('Check the line and choose up to four details.')
  const text = value
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?]$/, '')
  if (
    text.length + 1 > writingLimit ||
    !/^[A-Za-z]+(?:[’'-][A-Za-z]+)*(?:,? [A-Za-z]+(?:[’'-][A-Za-z]+)*)+$/.test(text) ||
    text.split(' ').length > 32
  )
    return failed('Use one English sentence with 2 to 32 words.')
  return scored(s, frame, ids, text[0].toUpperCase() + text.slice(1) + '.', {
    ...descriptionPoints(s, true, count),
    teacher: true,
    detailCount: count,
    event: true,
    evidence: [],
    feedback:
      'Your teacher checked the grammar, picture and ' +
      count +
      ' ' +
      (count === 1 ? 'detail.' : 'details.'),
  })
}

// Match facts in the particular frame the writer opened, including any
// alternative artwork. No keywords in a different chapter can score here.
export function gradePicture(s, frame, value, ids = []) {
  if (!Number.isInteger(frame) || !s.pictures[frame]) return failed('Choose a picture first.')
  const scene = sceneAt(s, pictureId(s, frame, ids))
  if (!scene) return failed('Choose a picture first.')
  const read = readDescription(value)
  if (read.why) return failed(read.why, read.unknown)
  const details = new Map(),
    problems = new Set(),
    events = new Set()
  let identifies = false,
    wrongAction = false,
    reversed = false
  const nameFor = (m) => scene.aliases.get(m.name) || m.name
  const mapped = (group) => group?.members.map(nameFor) || []
  const shown = (name) => scene.cast.has(name)
  const detail = (key, text) => {
    if (!details.has(key)) details.set(key, text)
  }
  function describeThing(noun) {
    const name = nameFor(noun)
    if (!shown(name) && name !== 'each_other') {
      problems.add(noun.text)
      return
    }
    if ((name === 'pip' || name === 'noa') && noun.plural && !noun.pronoun) problems.add(noun.text)
    for (const word of noun.mods) checkWord(name, word, noun.word)
  }
  function checkWord(name, word, noun) {
    if (['one', 'some', 'several'].includes(word)) return
    const list = scene.cast.get(name)
    const label = ['they', 'them', 'it', 'he', 'him', 'she', 'her', 'pip', 'noa'].includes(noun)
      ? labelName(noun) + ' ' + (noun === 'they' || noun === 'them' ? 'are ' : 'is ') + word
      : word + ' ' + labelName(noun)
    if (!list || !matches([...list], word)) {
      problems.add(label)
      return
    }
    detail(name + ':' + featureKey(word), label)
  }
  function knownAction(a, v, o) {
    return scene.actions.some(
      ([actors, verbs, objects]) =>
        (!a || actors.includes(a)) && matches(verbs, v) && (o ? objects?.includes(o) : !objects)
    )
  }
  for (const clause of read.clauses) {
    const { action, places, traits, object, actor, subject, adverbs } = clause
    const observer =
      ['see', 'watch', 'look_at', 'spot', 'notice'].includes(action) &&
      ['i', 'we', 'you'].includes(actor?.person)
    const subjects = observer ? mapped(object) : mapped(subject)
    const actors = mapped(actor),
      objects = mapped(object)
    const known = subjects.length > 0 && subjects.every(shown)
    if (clause.witness) {
      // "Pip saw the fireflies flying" must pass both checks. Otherwise
      // an unrelated subject could be hidden before a correct action.
      const witness = clause.witness
      witness.subject.members.forEach(describeThing)
      if (
        !mapped(witness.subject).every((who) =>
          subjects.every((what) => knownAction(who, witness.action, what))
        )
      )
        wrongAction = true
      else
        detail(
          'witness',
          witness.subject.text + ' ' + (witness.action === 'watch' ? 'watching' : 'looking')
        )
    }
    const withFriend = places.some(
      (place) =>
        place.prep === 'with' &&
        mapped(place.noun).some((n) => ['pip', 'noa', 'mouse', 'friend', 'otter'].includes(n))
    )
    if (actors.length > 1 && actors[0] === actors[1] && ['pip', 'noa'].includes(actors[0]))
      problems.add(actor.text)
    const weather =
      actor?.person === 'it' &&
      ((['snow', 'rain'].includes(action) && shown(action)) ||
        (action === 'be' &&
          traits.length > 0 &&
          traits.every((t) => ['dark', 'cold', 'snowy', 'stormy', 'rainy'].includes(t)) &&
          traits.every((t) =>
            ['night', 'sky', 'snow', 'rain', 'storm'].some((n) => scene.cast.get(n)?.has(t))
          )))
    if (!observer && !weather) actor?.members.forEach(describeThing)
    object?.members.forEach(describeThing)
    let matched = false
    if (weather) matched = true
    else if (observer || action === 'exist') {
      if (known) identifies = true
      if (
        known &&
        (places.length ||
          object?.members.some((m) => m.mods.length) ||
          subject.members.some((m) => m.mods.length) ||
          subjects.length > 1)
      )
        matched = true
    } else if (action === 'be' || action === 'name') {
      const same =
        action === 'name' &&
        subject.members.length === object.members.length &&
        subject.members.every((m, i) => m.word === object.members[i].word)
      if (same && known) identifies = true
      matched = known && (action === 'be' || (!same && objects.every((n) => subjects.includes(n))))
      for (const m of subject.members) for (const word of traits) checkWord(nameFor(m), word, m.word)
    } else {
      matched = (actors.length ? actors : [null]).every((a) =>
        (objects.length ? objects : [null]).every((o) => knownAction(a, action, o))
      )
      if (!matched && actors.length && objects.length)
        reversed = actors.some((a) => objects.some((o) => knownAction(o, action, a)))
    }
    places.forEach((place) => {
      const list = mapped(place.noun)
      place.noun.members.forEach(describeThing)
      const fits = list.every((name) =>
        scene.places.some((rule) => {
          const [forWho, preps, things] = rule.length === 3 ? rule : [null, ...rule]
          return (
            (!forWho || (observer || !actor ? objects : actors).some((a) => forWho.includes(a))) &&
            matches(preps, place.prep) &&
            things.includes(name)
          )
        })
      )
      const self =
        list.some((n) => subjects.includes(n)) &&
        !['night', 'snow', 'rain', 'wind', 'storm'].includes(list[0])
      if (
        self ||
        !fits ||
        (list.includes('each_other') && !subject.plural) ||
        (place.prep === 'of' && !traits.some((t) => equivalent(t) === 'frightened'))
      ) {
        problems.add(place.text)
        return
      }
      detail('where:' + list.slice().sort().join('/'), place.text)
    })
    for (const word of adverbs) {
      if (word === 'together' && !actor?.plural && !withFriend) problems.add(word)
      else if (!scene.ways.some(([verbs, words]) => matches(verbs, action) && matches(words, word)))
        problems.add(word)
      else detail('how:' + equivalent(word), word)
    }
    const identity = action === 'exist' || observer || action === 'be' || action === 'name'
    if (matched) {
      // The first property or place in "The fox is red" or "There are
      // two owls" supplies the picture fact. It cannot earn a second bonus.
      if (identity && details.size && !events.size) {
        const key = details.keys().next().value
        details.set(key, null)
      }
      const key = [actors.join('/'), equivalent(action), objects.join('/')].join(' ')
      if (events.size && !events.has(key) && !identity) detail('second-action', 'a second action')
      events.add(key)
    } else if (!identity || !identifies) wrongAction = true
  }
  const clear = events.size > 0 && !wrongAction
  const event = clear && !problems.size
  const evidence = event ? [...details.values()].filter(Boolean) : []
  const points = descriptionPoints(s, event, evidence.length, !wrongAction && (identifies || clear))
  let feedback
  if (reversed)
    feedback =
      'Look again at who does the action. Try swapping the two sides, or use “was” or “were” with “by”.'
  else if (wrongAction) feedback = 'The grammar works. Look again at who does what in this picture.'
  else if (problems.size)
    feedback =
      'I can’t see “' + [...problems][0] + '” here. Check this part with the picture or your teacher.'
  else if (!event)
    feedback = 'You named something in the picture. What does it do, or what does it look like?'
  else if (points.score === maxDescription) feedback = 'Every detail counts. You reached the top score!'
  else if (evidence.length) feedback = 'Good detail! Can you tell us where it happens or add another clue?'
  else feedback = 'That fits the picture. Add a colour, a number or a place for more damage.'
  return scored(s, frame, ids, read.english, {
    ...points,
    event,
    feedback,
    evidence,
    detailCount: evidence.length,
    passive: read.clauses.some((c) => c.passive),
    reversed,
    clauses: read.clauses,
  })
}
