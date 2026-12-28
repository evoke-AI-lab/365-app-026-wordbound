// A small offline grammar for sentences about an illustration. It builds
// phrases before checking any picture facts. An unrecognised construction
// is reported separately from a grammatical mistake.
export const writingLimit = 180
const vocabSet = (s) => new Set(s.trim().split(/\s+/))
const singularWords = new Map()
const pluralWords = new Map()
function nameThing(name, words, plural, mass = false) {
  for (const word of words.split(' ')) singularWords.set(word, { name, mass })
  for (const word of plural.split(' ')) if (word) pluralWords.set(word, { name })
}
for (const word of vocabSet(
  'animal apple ball beak bell bench bird boat book boy bridge bug castle cat cave child clock cloud dog door ear eye feather field fish flower foot forest friend garden gate gear girl hand hill hilltop house island kite lake lamp lantern leaf light line log machine moon moth mountain mouth night otter owl park paw pawprint pendulum petal plant rabbit raft river road rock room rope rose scarf school ship snowflake sound star starling stone storm sun swallow table tail thorn tower town track tree valley village vine wall way wheel window wing wood'
))
  nameThing(word, word, word + 's')
for (const [one, many] of Object.entries({
  mouse: 'mice',
  foot: 'feet',
  tooth: 'teeth',
  firefly: 'fireflies',
  berry: 'berries',
  branch: 'branches',
  box: 'boxes',
  fox: 'foxes',
  path: 'paths',
  leaf: 'leaves',
  city: 'cities',
  sky: 'skies',
  child: 'children',
  scarf: 'scarves scarfs',
  bunny: 'bunnies',
  butterfly: 'butterflies',
  person: 'people',
  glass: 'glasses',
  goose: 'geese',
})) {
  pluralWords.delete(one + 's')
  nameThing(one, one, many)
}
for (const word of vocabSet(
  'air autumn cloth dark darkness fire food gold grass ground help ice light lightning music noise rain snow spring summer time trouble water wind winter'
)) {
  nameThing(
    word,
    word,
    ['wind', 'light', 'winter', 'cloth', 'rain', 'water', 'time'].includes(word) ? word + 's' : '',
    true
  )
}
nameThing('night', 'night', 'nights')
nameThing('pip', 'fox', 'foxes')
nameThing('noa', 'dragon', 'dragons')
nameThing('rabbit', 'bunny rabbit', 'bunnies rabbits')
nameThing('track', 'track footprint pawprint mark', 'tracks footprints pawprints marks')
nameThing('firefly', 'firefly glowworm', 'fireflies glowworms')
nameThing('bird', 'bird bluebird', 'birds bluebirds')
nameThing('teeth', 'tooth', 'teeth')
nameThing('lightningbolt', 'bolt', 'bolts')
nameThing('vine', 'bush rosebush', 'bushes rosebushes')
nameThing('branch', 'stick twig', 'sticks twigs')
nameThing('forest', 'forest', 'forests woods')
nameThing('gear', 'gear cog', 'gears cogs')
nameThing('dark', 'dark darkness', '', true)
const names = new Map([
  ['pip', 'Pip'],
  ['noa', 'Noa'],
])
const caseWords = vocabSet('he her him i it me she them they us we you')
const objectsOnly = vocabSet('her him me them us')
const subjectsOnly = vocabSet('he i she they we')
const pluralCases = vocabSet('them they us we you')
const quantifiers = vocabSet('eight five four lots many nine one seven several six some ten three two')
const articles = vocabSet('a an another her his its my our that the their these this those your')
const preps = vocabSet(
  'above across after against along among around at before behind below beside between by down for from in inside into near of on onto outside over past through to towards under up with without'
)
const combinations = [
  ['because of', 'because_of'],
  ['beneath', 'under'],
  ['in front of', 'in_front_of'],
  ['next to', 'next_to'],
  ['out of', 'out_of'],
  ['away from', 'away_from'],
  ['close to', 'near'],
  ['on top of', 'on'],
  ['at the top of', 'on'],
  ['toward', 'towards'],
]
export const describingWords = vocabSet(
  'afraid alone bad beautiful best big black blue brave bright broad broken bronze brown bushy busy clear clever clock closed cold colourful cool curious cute dangerous dark deep different dry empty enormous excited falling far fast fine flickering fluffy flying foggy fresh friendly frightened frozen full furry gentle giant glass glowing gold golden good gray green grey happy hard heavy hidden high hot huge hungry icy kind large light little lonely long lost loud lovely magic magical many metal moving narrow new nice night old open orange painted pink pointed pretty prickly purple quick quiet rain rainy red rocky rope rose round running rusty sad safe scared sharp shining shiny ringing ticking shooting short shy silent silver slow small smart smooth snowy soft starry stone storm stormy strong stuck sunny surprised sweet tall thick thorny tiny tired trapped twisted warm weak wet white wide wild windy winter wise wooden worried yellow young'
)
const manners = vocabSet(
  'again almost alone away back badly beautifully bravely brightly carefully clearly closely completely down easily far fast finally firmly gently happily hard heavily high loudly now playfully quickly quietly round sadly safely silently slowly softly still strongly suddenly tight tightly together up well'
)
const be = vocabSet('am are is was were')
const verbWords = new Map()
// t takes an object, i stands alone, b allows either. The next forms are
// past, participle, -ing and third-person present, with regular defaults.
const verbs = `
t bite bit bitten biting
t block
i blow blew blown blowing
i bounce
b break broke broken breaking
t bring brought brought bringing
t build built built building
t bury buried buried burying buries
t catch caught caught catching
t chase
b climb
i come came come coming
t cover
t cross
i cry cried cried crying cries
i dance
b escape
i disappear
t discover
b draw drew drawn drawing
b eat ate eaten eating
t enjoy
t enter
i fade
i fall fell fallen falling
t fear
i feel felt felt feeling
t fill
t find found found finding
i flash
i flicker
i float
i flow
i flutter
i fly flew flown flying flies
t follow
t free freed freed freeing
t get got got getting
t give gave given giving
i glide
i glow
i go went gone going goes
t grab grabbed grabbed grabbing
i grow grew grown growing
t guide
i hang hung hung hanging
t have had had having has
t help
b hide hid hidden hiding
t hit hit hit hitting
t hold held held holding
i hop hopped hopped hopping
i hover
i howl
i hurry hurried hurried hurrying hurries
i jump
i land
t lead led led leading
i leap leapt leapt leaping
i lie lay lain lying
t lift
t light lit lit lighting
t like
i look
t love
t make made made making
t meet met met meeting
b move
t need
t notice
t open
b peck
t pick
b play
i point
t protect
t pull
t push
t put put put putting
i rain
b reach
b read read read reading
t reflect
t rescue
i rest
b ring rang rung ringing
i rise rose risen rising
b rock
i run ran run running
t save
t scare
b search
t see saw seen seeing
i seem
b shake shook shaken shaking
i shine shone shone shining
i shiver
t show showed shown showing
i sit sat sat sitting
i sleep slept slept sleeping
b smell smelled smelled smelling
i smile
b sniff
i snow
i soar
i sparkle
b spin spun spun spinning
t spot spotted spotted spotting
i stand stood stood standing
b start
t surround
i sway
i swim swam swum swimming
b swing swung swung swinging
t take took taken taking
i tick
t touch
t trap trapped trapped trapping
i tremble
i try tried tried trying tries
t tug tugged tugged tugging
b turn
i twinkle
t uncover
i wait
i walk
b watch
t wear wore worn wearing
i work
`
function verbEntry(word, base, kind, form) {
  if (!verbWords.has(word)) verbWords.set(word, [])
  verbWords.get(word).push({ base, kind, form })
}
for (const row of verbs.trim().split('\n')) {
  const [
    kind,
    base,
    past = base + (/e$/.test(base) ? 'd' : 'ed'),
    part = past,
    ing = base.replace(/e$/, '') + 'ing',
    third = base + (/(s|x|sh|ch)$/.test(base) ? 'es' : 's'),
  ] = row.split(' ')
  for (const [form, word] of Object.entries({ base, third, past, part, ing }))
    verbEntry(word, base, kind, form)
}
for (const [form, word, base, kind] of [
  ['part', 'gotten', 'get', 't'],
  ['past', 'shined', 'shine', 'i'],
  ['part', 'shined', 'shine', 'i'],
  ['past', 'lighted', 'light', 't'],
  ['part', 'lighted', 'light', 't'],
])
  verbEntry(word, base, kind, form)
const verbCombinations = [
  ['get', 'out of', 'escape'],
  ['get', 'out', 'escape', 'i'],
  ['get', 'away', 'escape', 'i'],

  ['go', 'round and round', 'turn', 'i'],
  ['go', 'around and around', 'turn', 'i'],
  ['go', 'round', 'turn', 'i'],
  ['go', 'around', 'turn', 'i'],
  ['go', 'into', 'enter'],
  ['turn', 'round and round', 'turn', 'i'],
  ['spin', 'round and round', 'spin', 'i'],
  ['look', 'up at', 'look_up_at'],
  ['look', 'at', 'look_at'],
  ['look', 'for', 'search_for'],
  ['hold', 'on to', 'hold_onto'],
  ['hold', 'onto', 'hold_onto'],
  ['run', 'after', 'run_after'],
  ['run', 'to', 'run_to'],
  ['peck', 'at', 'peck_at'],
  ['tug', 'at', 'tug_at'],
  ['reach', 'for', 'reach_for'],
  ['shine', 'on', 'shine_on'],
  ['fly', 'after', 'follow'],
  ['swim', 'to', 'swim_to'],
  ['pick', 'up', 'pick_up'],
  ['light', 'up', 'light'],
  ['pull', 'on', 'pull'],
  ['bite', 'on', 'bite'],
  ['put', 'on', 'wear'],
]
const uncertain = 'I can’t check that yet. Try a shorter sentence, or show your teacher.'
function cant(why, unknown = false) {
  return { why, unknown }
}
const labelWords = (list) => list.map((w) => names.get(w) || (w === 'i' ? 'I' : w)).join(' ')
const startsWithWords = (words, start, list) => list.every((w, i) => w === words[i + start])
function atPrep(words, index) {
  for (const [phrase, prep] of combinations) {
    const terms = phrase.split(' ')
    if (startsWithWords(words, index, terms)) return { prep, n: terms.length }
  }
  if (preps.has(words[index])) return { prep: words[index], n: 1 }
}
function nounPhrase(words, start, role) {
  let i = start
  const first = words[i]
  if (!first)
    return cant(
      role === 'subject'
        ? 'Start with who or what is in the picture.'
        : 'Who or what gets the action? Add a name or a thing.'
    )
  if (names.has(first))
    return { end: i + 1, plural: false, name: first, word: first, text: labelWords([first]), mods: [] }
  if (first === 'each' && words[i + 1] === 'other' && role !== 'subject')
    return {
      end: i + 2,
      name: 'each_other',
      plural: true,
      word: 'each other',
      text: 'each other',
      mods: [],
    }
  if (
    caseWords.has(first) &&
    !(
      first === 'her' &&
      (singularWords.has(words[i + 1]) ||
        pluralWords.has(words[i + 1]) ||
        describingWords.has(words[i + 1]))
    )
  ) {
    if (role === 'subject' && objectsOnly.has(first))
      return cant('Use “' + first + '” after the action. Try a name first.')
    if (role !== 'subject' && subjectsOnly.has(first))
      return cant('Use an object word here, like “him”, “her” or “them”.')
    return {
      end: i + 1,
      name: first,
      plural: pluralCases.has(first),
      word: first,
      text: labelWords([first]),
      mods: [],
      pronoun: true,
    }
  }
  const both = first === 'both'
  if (both) i++
  const det = articles.has(words[i]) ? words[i++] : null
  const count = both ? 'two' : quantifiers.has(words[i]) ? words[i++] : null
  const mods = []
  if (['very', 'really'].includes(words[i]) && describingWords.has(words[i + 1])) i++
  if (count) mods.push(count)
  if (det && count && ['a', 'an', 'another'].includes(det)) return cant('Use one number or “a”, not both.')
  if (['a', 'an'].includes(det) && words[i] && /^[aeiou]/.test(words[i]) !== (det === 'an'))
    return cant('Try “' + (det === 'an' ? 'a' : 'an') + ' ' + words[i] + '”. Check the first sound.')
  while (describingWords.has(words[i])) {
    // Nouns used before other nouns, e.g. winter nights and rose garden.
    const w = words[i],
      next = words[i + 1]
    if (
      singularWords.has(w) &&
      !(singularWords.has(next) || pluralWords.has(next) || describingWords.has(next))
    )
      break
    if (w === 'afraid' || w === 'alone') return cant('Try “is ' + w + '” or “are ' + w + '” after a name.')
    if (mods.includes(w)) return cant('Use “' + w + '” once. Try a different detail.')
    mods.push(w)
    i++
    if (words[i] === 'and' && describingWords.has(words[i + 1])) i++
  }
  const head = words[i]
  const obj = singularWords.get(head) || pluralWords.get(head)
  if (!obj) {
    if (
      !head ||
      names.has(head) ||
      articles.has(head) ||
      be.has(head) ||
      verbWords.has(head) ||
      preps.has(head) ||
      manners.has(head)
    )
      return cant('Look for a thing or a name here. Try “the fox” or “Pip”.')
    return cant('I don’t know “' + head + '” here yet. Try a word below or ask your teacher.', true)
  }
  const plural = pluralWords.has(head)
  if (mods.includes('winter') && mods.at(-1) !== 'winter')
    return cant('Keep “winter” next to the thing it describes.')
  if (plural && (['a', 'an', 'another', 'this', 'that'].includes(det) || count === 'one'))
    return cant('“' + head + '” means more than one. Try “the ' + head + '” or a word for one.')
  if (!plural && (['these', 'those'].includes(det) || (count && !['one', 'some'].includes(count))))
    return cant('Use a plural noun after “' + (count || det) + '”. Try “two rabbits”.')
  const timeOfDay = role === 'place' && words[start - 1] === 'at' && head === 'night'
  if (!plural && !obj.mass && !det && !count && !timeOfDay)
    return cant('“' + head + '” means one here. Try “a”, “an” or “the” before it.')
  if (!plural && !obj.mass && count === 'some') return cant('Try a plural noun with “some”.')
  if (
    obj.mass &&
    ['a', 'an', 'one', 'another'].includes(det || count) &&
    !['light', 'winter', 'wind', 'time'].includes(head)
  )
    return cant('You can say “' + head + '” on its own, or “the ' + head + '”.')
  return {
    name: obj.name,
    word: head,
    plural,
    det,
    mods,
    count,
    end: i + 1,
    text: labelWords(words.slice(start, i + 1)),
  }
}
function nounGroup(words, start, role) {
  const first = nounPhrase(words, start, role)
  if (first.why) return first
  const members = [first]
  let end = first.end
  if (words[end] === 'and') {
    const second = nounPhrase(words, end + 1, role)
    if (!second.why) {
      members.push(second)
      end = second.end
    }
  }
  return {
    members,
    end,
    plural: members.length > 1 || first.plural,
    person: members.length === 1 ? first.name : null,
    text: labelWords(words.slice(start, end)),
  }
}
function placePhrase(words, start) {
  const entry = atPrep(words, start)
  if (!entry) return cant(uncertain, true)
  const noun = nounGroup(words, start + entry.n, 'place')
  if (noun.why) return noun
  return { prep: entry.prep, noun, end: noun.end, text: labelWords(words.slice(start, noun.end)) }
}
function agreement(group, word) {
  const plural = group.plural,
    me = group.person === 'i'
  const want =
    word === 'was' || word === 'were' ? (plural ? 'were' : 'was') : plural ? 'are' : me ? 'am' : 'is'
  if (word !== want)
    return cant('Try “' + group.text + ' ' + want + '”. The verb goes with “' + group.text + '”.')
}
function readAction(words, index, subject, onlyForm) {
  const word = words[index]
  if (!word) return cant('What happens? Add an action after “' + subject.text + '”.')
  const options = verbWords.get(word)
  if (!options) {
    if (
      describingWords.has(word) ||
      manners.has(word) ||
      articles.has(word) ||
      singularWords.has(word) ||
      pluralWords.has(word) ||
      preps.has(word) ||
      names.has(word)
    )
      return cant('Add a verb after “' + subject.text + '”. What happens here?')
    return cant(
      'I can’t check “' + word + '” as an action yet. Try a word below or ask your teacher.',
      true
    )
  }
  const singular = !subject.plural && subject.person !== 'i'
  const v = options.find((v) =>
    onlyForm ? onlyForm.includes(v.form) : v.form === 'past' || v.form === (singular ? 'third' : 'base')
  )
  if (!v) {
    const base = options[0].base
    if (onlyForm)
      return cant(
        'Check the verb after “' + words[index - 1] + '”. Try a different form of “' + base + '”.'
      )
    if (options.some((v) => v.form === 'ing'))
      return cant(
        'Put “' +
          (subject.plural ? 'are' : subject.person === 'i' ? 'am' : 'is') +
          '” before “' +
          word +
          '”.'
      )
    const want = [...verbWords].find(([, list]) =>
      list.some((f) => f.base === base && f.form === (singular ? 'third' : 'base'))
    )?.[0]
    return cant('Try “' + subject.text + ' ' + want + '”. Make the verb match who does it.')
  }
  let end = index + 1
  for (const [source, tail, result, kind = 't'] of verbCombinations) {
    if (v.base !== source) continue
    const terms = tail.split(' ')
    if (startsWithWords(words, end, terms)) {
      end += terms.length
      return { ...v, base: result, kind, end }
    }
  }
  return { ...v, end }
}

function parseClause(words, inherited, aspect) {
  const places = [],
    adverbs = [],
    traits = []
  let i = 0,
    subject,
    object = null,
    action,
    passive = false,
    existential = false,
    progressive = false
  function addWays() {
    while (true) {
      if (['very', 'really'].includes(words[i]) && manners.has(words[i + 1])) i++
      if (!manners.has(words[i]) || atPrep(words, i)) break
      adverbs.push(words[i++])
    }
  }
  addWays()
  if (atPrep(words, i)) {
    const first = placePhrase(words, i)
    if (first.why) return first
    places.push(first)
    i = first.end
  }
  if (words[i] === 'there' && be.has(words[i + 1])) {
    if (inherited) return cant(uncertain, true)
    existential = true
    const verb = words[i + 1]
    subject = nounGroup(words, i + 2, 'subject')
    if (subject.why) return subject
    const wrong = agreement(subject, verb)
    if (wrong)
      return cant(
        'Use “there ' +
          (['was', 'were'].includes(verb)
            ? subject.plural
              ? 'were'
              : 'was'
            : subject.plural
              ? 'are'
              : 'is') +
          '” before “' +
          subject.text +
          '”.'
      )
    action = 'exist'
    i = subject.end
    if (['that', 'who', 'which'].includes(words[i])) {
      const more = parseClause(words.slice(i + 1), subject)
      if (!more.why) more.places.unshift(...places)
      return more
    }
    if (
      verbWords.get(words[i])?.some((v) => v.form === 'ing' || (v.form === 'part' && v.kind !== 'i')) ||
      words[i] === 'stuck'
    ) {
      const rest = parseClause([verb, ...words.slice(i)], subject)
      if (!rest.why) rest.places.unshift(...places)
      return rest
    }
  } else {
    subject = inherited || nounGroup(words, i, 'subject')
    if (subject.why) return subject
    if (!inherited) i = subject.end
    if (atPrep(words, i)) {
      const mid = placePhrase(words, i)
      if (mid.why) return mid
      places.push(mid)
      i = mid.end
    }
    addWays()
    let usedBoth = subject.members.some((m) => m.text?.startsWith('both '))
    function bothPeople() {
      if (words[i] !== 'both' || !subject.plural || usedBoth) return
      usedBoth = true
      i++
      const m = subject.members[0]
      if (!m.pronoun && !m.count && subject.members.length === 1) m.mods.push('two')
    }
    bothPeople()
    const verb = words[i]
    let chosen
    let negative = false
    if (aspect) {
      chosen = readAction(words, i, subject, [aspect])
    } else if (be.has(verb)) {
      const wrong = agreement(subject, verb)
      if (wrong) return wrong
      i++
      bothPeople()
      const mark = i
      addWays()
      const available = verbWords.get(words[i]) || []
      if (
        available.some((o) => o.form === 'ing' || (o.form === 'part' && o.kind !== 'i')) &&
        !(
          describingWords.has(words[i]) &&
          [
            'frightened',
            'scared',
            'hidden',
            'stuck',
            'trapped',
            'lost',
            'closed',
            'broken',
            'excited',
          ].includes(words[i]) &&
          words[i + 1] !== 'by'
        )
      ) {
        chosen = readAction(words, i, subject, ['ing', 'part'])
        if (chosen.why) return chosen
        passive = chosen.form === 'part'
      } else if (words[i] === 'being' && verbWords.has(words[i + 1])) {
        chosen = readAction(words, i + 1, subject, ['part'])
        if (chosen.why || chosen.kind === 'i') return cant('Check the verb after “being”.')
        passive = true
      } else if (
        describingWords.has(words[i]) ||
        words[i] === 'very' ||
        words[i] === 'really' ||
        (i > mark && i === words.length && describingWords.has(words[mark]))
      ) {
        if (i > mark && i === words.length && describingWords.has(words[mark])) {
          adverbs.splice(-(i - mark))
          i = mark
        }
        action = 'be'
      } else if (atPrep(words, i)) action = 'be'
      else if (verbWords.has(words[i]))
        return cant('Check the word after “' + verb + '”. Try an -ing action or the passive form.')
      else if (i === words.length)
        return cant('After “' + verb + '”, tell us what it is like or where it is.')
      else {
        object = nounGroup(words, i, 'object')
        if (object.why) return object
        if (subject.plural !== object.plural)
          return cant('Check who you mean. Use a plural noun for more than one.')
        action = 'name'
        i = object.end
      }
    } else if (['can', 'could', 'cannot'].includes(verb)) {
      negative = verb === 'cannot' || words[i + 1] === 'not'
      chosen = readAction(words, i + (negative && verb !== 'cannot' ? 2 : 1), subject, ['base'])
    } else {
      chosen = readAction(words, i, subject)
      if (chosen.why) return chosen
      if (chosen.base === 'have' && verbWords.get(words[chosen.end])?.some((w) => w.form === 'part')) {
        chosen = readAction(words, chosen.end, subject, ['part'])
      }
    }
    if (chosen) {
      if (chosen.why) return chosen
      if (chosen.base === 'try') {
        if (words[chosen.end] !== 'to') return cant('What are they trying to do? Use “to” and an action.')
        const goal = readAction(words, chosen.end + 1, subject, ['base'])
        if (goal.why) return goal
        chosen = { ...goal, base: 'try_' + goal.base, form: chosen.form }
      }
      i = chosen.end
      // Keep cannot and could not as part of the relationship. A negative
      // statement only matches a scene with evidence for that negative.
      action = (negative ? 'cannot_' : '') + chosen.base
      progressive = chosen.form === 'ing'
      if (action === 'get' && ['trapped', 'stuck', 'caught', 'lost', 'scared'].includes(words[i])) {
        if (words[i] === 'caught' || (words[i + 1] === 'by' && words[i] === 'trapped')) {
          passive = true
          action = words[i++] === 'caught' ? 'catch' : 'trap'
        } else action = 'be'
      }
      if (!passive && action !== 'be') {
        if (
          ['feel', 'seem', 'look'].includes(action) &&
          (describingWords.has(words[i]) || ['very', 'really'].includes(words[i]))
        )
          action = 'be'
        else if (action === 'feel' || action === 'seem')
          return cant('Add a feeling. How does “' + subject.text + '” feel?')
        else if (
          chosen.kind === 't' ||
          (chosen.kind === 'b' && words[i] && !manners.has(words[i]) && !atPrep(words, i))
        ) {
          object = nounGroup(words, i, 'object')
          if (object.why) return object
          if (object.members.some((m) => m.name === 'each_other') && !subject.plural)
            return cant('Who helps the other one? Put two friends first.')
          i = object.end
          // "I can see two rabbits hiding" describes the rabbits.
          if (['see', 'watch'].includes(action)) {
            const extra = verbWords.get(words[i])?.find((w) => w.form === 'ing' || w.form === 'base')
            const past =
              verbWords.get(words[i])?.some((v) => v.form === 'part' && v.kind !== 'i') ||
              words[i] === 'stuck'
            const relative = ['who', 'which', 'that'].includes(words[i])
            if (extra || past || relative) {
              const rest = relative
                ? parseClause(words.slice(i + 1), object)
                : extra
                  ? parseClause(words.slice(i), object, extra.form)
                  : parseClause([object.plural ? 'are' : 'is', ...words.slice(i)], object)
              if (!rest.why) {
                if (rest.witness || rest.subject !== object) return cant(uncertain, true)
                rest.places.unshift(...places)
                if (!['i', 'we', 'you'].includes(subject.person)) rest.witness = { subject, action }
              }
              return rest
            }
          }
          if (
            action === 'make' &&
            ['move', 'swing', 'shake', 'rock', 'turn', 'ring', 'tick'].includes(words[i])
          ) {
            action = 'make_' + words[i++]
          }
          if (action === 'show' && startsWithWords(words, i, ['the', 'way'])) {
            action = 'show_way'
            i += 2
          }
        }
      }
    }
    if (action === 'be') {
      while (i < words.length && !atPrep(words, i)) {
        if (words[i] === 'very' || words[i] === 'really') i++
        const property = words[i]
        if (!describingWords.has(property)) return cant(uncertain, true)
        if (traits.includes(property)) return cant('Use “' + property + '” once. Try a different detail.')
        traits.push(property)
        i++
        if (words[i] !== 'and') break
        i++
        if (!words[i] || atPrep(words, i)) return cant('Add a describing word after “and”.')
      }
      if (!traits.length && !atPrep(words, i)) return cant('How does it look? Add a word or a place.')
    }
  }
  let by = null
  while (i < words.length) {
    if (atPrep(words, i)) {
      const extra = placePhrase(words, i)
      if (extra.why) return extra
      if (passive && extra.prep === 'by' && !by) by = extra.noun
      else places.push(extra)
      i = extra.end
    } else if (
      manners.has(words[i]) ||
      (['very', 'really'].includes(words[i]) && manners.has(words[i + 1]))
    )
      addWays()
    else if (verbWords.has(words[i]) || be.has(words[i]))
      return cant('Use “and” before a new action, or try one action at a time.')
    else if (
      words[i] === 'and' ||
      names.has(words[i]) ||
      singularWords.has(words[i]) ||
      pluralWords.has(words[i]) ||
      describingWords.has(words[i])
    )
      return cant(
        'Check “' + labelWords(words.slice(i)) + '”. Put a describing word before a thing, or add a place.'
      )
    else return cant(uncertain, true)
  }
  if (new Set(adverbs).size !== adverbs.length) return cant('Use each word about the action once.')
  if (adverbs.length > 2 || places.length > 4) return cant(uncertain, true)
  return {
    subject,
    action,
    object: passive ? subject : object,
    actor: passive ? by : subject,
    passive,
    existential,
    progressive,
    places,
    adverbs,
    traits,
  }
}

const digits = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
export function readDescription(value) {
  if (typeof value !== 'string' || !value.trim()) return cant('Tap a word or type a sentence first.')
  if (value.length > writingLimit)
    return cant('Try one short sentence with up to ' + writingLimit + ' letters and spaces.')
  // Only recognised word tokens ever enter the rendered report or the book.
  // Never interpolate the original input into HTML.
  const text = value
    .trim()
    .replace(/[.!?]$/, '')
    .trim()
    .replace(/\b(he|she|it|there|that|Pip|Noa)['’]s\b/gi, '$1 is')
    .replace(/\b(they|we|you)['’]re\b/gi, '$1 are')
    .replace(/\bI['’]m\b/gi, 'I am')
    .replace(/\bcan['’]t\b/gi, 'cannot')
    .replace(/\bcouldn['’]t\b/gi, 'could not')
    .replace(/\b(?:[1-9]|10)\b/g, (n) => digits[Number(n)])
  if (!/^[A-Za-z]+(?:,?\s+[A-Za-z]+)*$/.test(text))
    return cant('Use one English sentence. Try full words and one full stop at the end.', true)
  const words = text.toLowerCase().replaceAll(',', '').split(/\s+/)
  if (words.length > 32) return cant('Try one sentence with up to 32 words.')
  const output = text
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\b(pip|noa|i)\b/g, (name) => names.get(name) || 'I')
  const english = output[0].toUpperCase() + output.slice(1) + '.'
  if (english.length > writingLimit) return cant('Leave room for the full stop. Try a shorter line.')
  const read = parseClause(words)
  if (!read.why) return { english, clauses: [read] }
  // Try a compound subject/description before interpreting "and" as
  // two clauses. At most two actions, for predictable work on a phone.
  for (const [index, w] of words.entries()) {
    const purpose = w === 'to' && verbWords.get(words[index + 1])?.some((v) => v.form === 'base')
    if (
      (!purpose && !['and', 'while', 'but', 'because'].includes(w)) ||
      !index ||
      index === words.length - 1
    )
      continue
    const first = parseClause(words.slice(0, index))
    if (first.why) continue
    const tail = words.slice(index + 1)
    let next = purpose ? parseClause(tail, first.subject, 'base') : parseClause(tail)
    if (next.why && w === 'and' && (verbWords.has(tail[0]) || be.has(tail[0])))
      next = parseClause(
        tail,
        first.subject,
        first.progressive && verbWords.get(tail[0])?.some((v) => v.form === 'ing') ? 'ing' : undefined
      )
    if (!next.why) return { english, clauses: [first, next] }
    return next
  }
  return read
}
