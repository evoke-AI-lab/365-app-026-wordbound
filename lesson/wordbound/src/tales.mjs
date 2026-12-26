// Each entry is one playable English word. The marks in "tile" locate a
// painting in a 3×3 atlas. English is stored in its actual printed form.
export const storyWords = Object.create(null)
function lex(part, data) {
  for (const [name, meaning, base, tile] of data) {
    if (storyWords[name]) throw Error('Duplicate story word ' + name)
    storyWords[name] = Object.freeze({ name, part, meaning, base, tile })
  }
}
lex('name', [['Pip', 'A little red fox with a blue scarf.', null, 'a0']])
lex('plural', [
  ['fireflies', 'Small insects that light up at night.', null, 'a2'],
  ['otters', 'Animals that swim and play in rivers.', null, 'a3'],
  ['lanterns', 'Lamps you can carry.', null, 'a5'],
  ['vines', 'Long plants that grow up walls or trees.', null, 'b0'],
  ['rabbits', 'Small animals with long ears.', null, 'b2'],
  ['branches', 'Parts of a tree that have leaves on them.', null, 'b4'],
  ['birds', 'Animals with wings. Most can fly.', null, 'b5'],
  ['thorns', 'Sharp points on a plant.', null, 'b7'],
  ['tracks', 'Marks you make when you walk.'],
  ['feathers', 'The soft parts that cover a bird.', null, 'b8'],
  ['owls', 'Birds with large eyes that can see in the dark.'],
  ['gears', 'Wheels with teeth that fit together.'],
  ['mice', 'Small animals with long tails.'],
  ['wheels', 'Round parts that turn.'],
  ['clocks', 'Things that tell the time.'],
  ['bells', 'Metal things that make a “ding, dong” sound.'],
  ['clouds', 'Groups of tiny drops of water in the sky.'],
  ['stars', 'Lights you see in the sky at night.'],
  ['winds', 'Air moving across the land.'],
  ['nights', 'The times when it is dark and most people sleep.'],
  ['friends', 'People or animals who care about each other.'],
])
lex('mass', [
  ['snow', 'Soft white ice that falls from the sky.'],
  ['rain', 'Drops of water falling from clouds.'],
  ['light', 'What lets us see in the dark.'],
])
lex('single', [
  ['bridge', 'A road or path over a river.'],
  ['rope', 'Something thick and strong you use to tie things.'],
  ['valley', 'Low land between hills or mountains.'],
  ['dragon', 'A big animal in stories. Some can fly.'],
])
lex('subject', [['it', 'A word for the dragon in this story.']])
lex('object', [['him', 'A word for Pip, as in “I saw him.”']])
lex('transitive', [
  ['followed', 'Went after someone or something.', 'follow', 'a1'],
  ['helped', 'Made something easier for someone.', 'help', 'a4'],
  ['trapped', 'Caught something so it could not get away.', 'trap', 'b1'],
  ['pulled', 'Moved something closer to you.', 'pull', 'b3'],
  ['pecked', 'Hit something with the hard part of a bird’s mouth.', 'peck', 'b6'],
  ['covered', 'Spread over something and hid it.', 'cover'],
  ['guided', 'Showed someone the way.', 'guide'],
  ['found', 'Saw someone or something you were looking for.', 'find'],
  ['turned', 'Made something move round.', 'turn'],
  ['hid', 'Put something where no one could see it.', 'hide'],
  ['shook', 'Made something move from side to side.', 'shake'],
  ['held', 'Kept something in your hand or mouth.', 'hold'],
  ['feared', 'Felt afraid of something.', 'fear'],
  ['lit', 'Made something bright.', 'light'],
  ['filled', 'Made something full.', 'fill'],
  ['watched', 'Looked at something for a while.', 'watch'],
])
lex('intransitive', [
  ['glowed', 'Gave a soft light.', 'glow', 'a6'],
  ['ticked', 'Made a “tick, tick” sound like a clock.', 'tick'],
  ['rang', 'Made a clear, loud sound like a bell.', 'ring'],
  ['flew', 'Moved through the air.', 'fly'],
])
lex('adjective', [
  ['fresh', 'New or made a short time ago.'],
  ['white', 'The colour of snow.'],
  ['wise', 'Good at knowing what to do.'],
  ['golden', 'The colour of gold.'],
  ['rusty', 'With red or brown marks on old metal.'],
  ['old', 'Around for a long time.'],
  ['bronze', 'Made of a brown metal.'],
  ['dark', 'With very little light.'],
  ['bright', 'Giving off a lot of light.'],
  ['strong', 'With a lot of power.'],
  ['brave', 'Ready to do something even when you feel afraid.'],
  ['frightened', 'Feeling scared.'],
  ['long', 'Taking a lot of time.'],
  ['empty', 'With nothing inside.'],
  ['soft', 'Here it means the light is not too bright.'],
])
lex('modifier', [['winter', 'The coldest season of the year.']])
lex('adverb', [
  ['brightly', 'With a lot of light.', null, 'a7'],
  ['again', 'One more time.'],
  ['loudly', 'With a lot of sound.'],
  ['together', 'With each other.'],
])
lex('article', [
  ['the', 'Use this when we know which one.'],
  ['a', 'Use this for one thing, as in “a cat”.'],
])
lex('number', [['two', 'One more than one.']])
lex('preposition', [['through', 'In one side and out the other.']])

export const storyParts = {
  name: 'name',
  plural: 'noun',
  mass: 'noun',
  single: 'noun',
  subject: 'pronoun',
  object: 'pronoun',
  transitive: 'verb',
  intransitive: 'verb',
  adjective: 'adj.',
  modifier: 'noun',
  adverb: 'adv.',
  article: 'article',
  number: 'number',
  preposition: 'prep.',
}

// The first route is one way of retelling a page. Additional routes record
// equally defensible readings of the picture. They are examples of facts,
// not required text order. See story.mjs for grammatical transformations.
function page(number, info) {
  const routes = info.readings.map((r) => r.split(' / ').map((s) => s.split(' ')))
  const count = routes[0].length,
    width = routes[0][0].length
  const bank = info.words.split(' ')
  const perHit = width * 10
  const id = 'S0' + number
  if (
    bank.length !== count * width ||
    width < 3 ||
    new Set(bank).size !== bank.length ||
    bank.some((w) => !storyWords[w]) ||
    routes.some(
      (r) =>
        r.length !== count ||
        r.some((line) => line.length !== width) ||
        r.flat().sort().join('|') !== bank.slice().sort().join('|')
    ) ||
    info.cues.length !== count ||
    info.pictures.length !== count ||
    info.pictures.some(([key, alt]) => !bank.includes(key) || !alt) ||
    routes.some((plan) =>
      plan.some((line) => info.pictures.filter(([key]) => line.includes(key)).length !== 1)
    )
  )
    throw Error('Check the word inventory in ' + id)
  // A picture is attached to a story event, never to a fixed answer string.
  const pictures = info.pictures.map(([key, alt, ask, focus = 50]) => ({
    key,
    alt,
    ask: ask || info.prompt,
    focus,
  }))
  const extras = (info.extras || []).map(([key, needs, alt, focus = 50]) => ({ key, needs, alt, focus }))
  return { ...info, pictures, extras, number, id, routes, bank, count, width, perHit, hp: count * perHit }
}
export const stories = [
  page(1, {
    title: 'Flying Stars',
    boss: 'Moon Moth',
    prompt: 'It is dark. What can Pip see?',
    text: 'The lights went out. Pip saw some little lights in the trees. He ran after them.',
    alt: 'Pip, a little red fox, runs after fireflies. A big moth is at the gate.',
    after: 'The moth opened the gate. “Our stars are gone! Go to the river, Pip. Your friends need you.”',
    question: 'Put “Fireflies” first. Does the story change?',
    cues: ['Who is running? Start with his name.'],
    pictures: [['followed', 'Pip runs after the little lights in the trees.']],
    spell: 'follow',
    target: [79, 28],
    words: 'fireflies Pip followed',
    readings: ['Pip followed fireflies'],
  }),
  page(2, {
    title: 'On the River',
    boss: 'Green Snake',
    prompt: 'Pip is on the river. Who needs help?',
    text: 'One otter helped Pip. Pip helped another otter out of the water. The lights showed them the way.',
    alt: 'Pip and two otters help each other on the river. Lights shine on the water. A big green snake looks down.',
    after:
      '“You helped each other!” said the snake. “You can go now.” Pip heard a cry for help in the garden.',
    question: 'Put “Otters” first. Who gets help now?',
    cues: [
      'Pip and the otters helped each other. Start with either one.',
      'What gave them light? How bright was it?',
    ],
    pictures: [
      ['helped', 'Pip holds an otter’s paw. A second otter helps them.'],
      ['glowed', 'The lights shine on the river under the bridge.', 'What lights up the river?'],
    ],
    spell: 'protect',
    target: [73, 29],
    words: 'lanterns helped otters brightly Pip glowed',
    readings: [
      'Pip helped otters / lanterns glowed brightly',
      'otters helped Pip / lanterns glowed brightly',
    ],
  }),
  page(3, {
    title: 'The Rose Garden',
    boss: 'Rose Deer',
    prompt: 'Two rabbits can’t get out. What is in the way?',
    text: 'Two rabbits were trapped by vines. Pip pulled a branch. Birds pecked at thorns.',
    alt: 'Two rabbits are caught in the plants. Pip pulls on a branch. Two birds help. A big deer looks at them.',
    after:
      'The rabbits got out. “Thank you!” One gave Pip a white feather. “Look for more like this in the snow.”',
    question: 'Start with “Rabbits”. What words show they could not get out?',
    cues: [
      'What caught the rabbits? Or start with “Rabbits” and use “were trapped by”.',
      'What did Pip pull with his teeth?',
      'Which birds hit the plant with their beaks?',
    ],
    pictures: [
      ['trapped', 'Two rabbits are behind plants with sharp points. They can’t get out.'],
      ['pulled', 'Pip pulls part of the plant with his teeth.', 'How does Pip help the rabbits?'],
      ['pecked', 'Two blue birds hit the sharp points with their beaks.', 'What do the blue birds do?'],
    ],
    spell: 'help',
    target: [73, 30],
    words: 'birds thorns trapped Pip branches rabbits pecked vines pulled',
    readings: [
      'vines trapped rabbits / Pip pulled branches / birds pecked thorns',
      'branches trapped rabbits / Pip pulled vines / birds pecked thorns',
      'thorns trapped rabbits / Pip pulled vines / birds pecked branches',
      'thorns trapped rabbits / Pip pulled branches / birds pecked vines',
      'vines trapped rabbits / Pip pulled thorns / birds pecked branches',
      'branches trapped rabbits / Pip pulled thorns / birds pecked vines',
    ],
  }),
  page(4, {
    title: 'In the Snow',
    boss: 'Snow Owl',
    prompt: 'Pip can’t see the path. Why?',
    text: 'Snow fell on the path. Pip saw white feathers on the ground. Two owls showed him the way.',
    alt: 'Pip follows white feathers in the snow. Two owls fly to a tall building with a clock.',
    after: 'Pip saw a big clock. “The bells stopped,” said an owl. “Then the stars went out.”',
    question: 'What is fresh, the snow or the tracks? Try both.',
    cues: [
      'Look at the marks on the path. What fell on them?',
      'What white things did Pip see on the ground?',
      'Which birds helped Pip? “Him” means Pip here.',
    ],
    pictures: [
      ['tracks', 'Snow falls on the marks in the path. Some are hard to see.', null, 67],
      ['feathers', 'Pip looks at white feathers on the ground.', 'What can Pip see on the ground?', 60],
      ['owls', 'Two white owls fly in front of Pip.', 'Who shows Pip the way?', 34],
    ],
    spell: 'watch',
    target: [77, 12],
    words: 'tracks followed white owls covered Pip him fresh snow guided feathers wise',
    readings: [
      'fresh snow covered tracks / Pip followed white feathers / wise owls guided him',
      'snow covered fresh tracks / Pip followed white feathers / wise owls guided him',
      'fresh snow covered tracks / Pip followed wise owls / white feathers guided him',
    ],
  }),
  page(5, {
    title: 'The Clock Tower',
    boss: 'Gold Lion',
    prompt: 'The clock has stopped. What is in the box?',
    text: 'Pip and the mice found the parts. They made the wheels turn. Tick, tick, tick! Then the bells rang.',
    alt: 'Pip and some mice work on a big clock. A gold lion looks at them.',
    after:
      'The lion gave Pip a note. “I took the stars. I just wanted a little light.” There was a small picture of a dragon on the note.',
    question: 'Try “loudly” with the other sound. What changes?',
    cues: [
      'What did they find? What colour was it?',
      'Look at the round parts. Who made them turn?',
      'What made a “tick, tick” sound?',
      'What made a “ding, dong” sound?',
    ],
    pictures: [
      ['found', 'Pip and the mice find round gold parts with teeth in a box.', null, 58],
      ['turned', 'The mice push two big brown wheels.', 'What goes round and round?'],
      ['ticked', 'Two old clocks are working again.', 'Tick, tick! What makes this sound?'],
      ['rang', 'Two big bells move from side to side.', 'Ding, dong! What makes this sound?'],
    ],
    extras: [
      ['found', ['wheels'], 'Pip and the mice see two brown wheels in the box.', 55],
      ['turned', ['Pip', 'wheels'], 'Pip pushes a large brown wheel.', 44],
      ['turned', ['gears'], 'Pip and the mice turn the gold parts together.', 43],
    ],
    spell: 'find',
    target: [74, 26],
    words:
      'rusty mice again found bells bronze turned gears ticked Pip wheels old clocks rang loudly golden',
    readings: [
      'Pip found golden gears / mice turned rusty wheels / old clocks ticked again / bronze bells rang loudly',
      'mice found golden gears / Pip turned rusty wheels / old clocks ticked again / bronze bells rang loudly',
      'Pip found rusty wheels / mice turned golden gears / old clocks ticked again / bronze bells rang loudly',
      'Pip found golden gears / mice turned rusty wheels / old clocks ticked loudly / bronze bells rang again',
      'Pip found bronze gears / mice turned rusty wheels / old clocks ticked again / golden bells rang loudly',
      'mice found rusty wheels / Pip turned golden gears / old clocks ticked again / bronze bells rang loudly',
      'mice found bronze gears / Pip turned rusty wheels / old clocks ticked again / golden bells rang loudly',
      'Pip found rusty wheels / mice turned bronze gears / old clocks ticked again / golden bells rang loudly',
      'mice found rusty wheels / Pip turned bronze gears / old clocks ticked again / golden bells rang loudly',
    ],
  }),
  page(6, {
    title: 'On the Bridge',
    boss: 'Storm Eagle',
    prompt: 'A storm is here. Where are the stars?',
    text: 'Pip could not see the stars. The bridge moved in the wind. Pip held a rope. Birds flew over him in the rain.',
    alt: 'Pip holds a rope on a bridge in the rain. Small birds fly past a big eagle.',
    after:
      'The rain stopped. Pip heard a little voice. “If I give the stars back, who will stay with me tonight?”',
    question: 'Start with “Through rain”. What do you see first now?',
    cues: [
      'What was in front of the stars? What colours can you see?',
      'Why did the bridge move? Use “a” or “the” before “bridge”.',
      'What did Pip hold? What colour was it?',
      'Which animals flew? Keep “through rain” together.',
    ],
    pictures: [
      ['hid', 'Clouds move in front of the stars.', null, 30],
      ['shook', 'The bridge moves from side to side in the wind.', 'What makes the bridge move?'],
      ['held', 'Pip holds a thick gold rope in his mouth.', 'What does Pip hold on to?', 41],
      ['flew', 'Small white birds fly in the rain.', 'Who is flying in the rain?', 43],
    ],
    spell: 'chase',
    target: [77, 18],
    words:
      'through winds dark birds a rope bright shook golden flew stars held clouds brave the Pip bridge strong rain hid',
    readings: [
      'dark clouds hid bright stars / strong winds shook the bridge / Pip held a golden rope / brave birds flew through rain',
      'dark clouds hid bright stars / strong winds shook a bridge / Pip held the golden rope / brave birds flew through rain',
      'dark clouds hid golden stars / strong winds shook the bridge / Pip held a bright rope / brave birds flew through rain',
      'dark clouds hid golden stars / strong winds shook a bridge / Pip held the bright rope / brave birds flew through rain',
    ],
  }),
  page(7, {
    title: 'A Light for Noa',
    boss: 'Noa the Dragon',
    prompt: 'Pip sees two eyes. Who is under the rock?',
    text: 'Noa was afraid of the dark. Pip stayed. They watched the stars together.',
    alt: 'Pip and a little blue dragon sit by three lights. They look up at the stars.',
    after:
      '“I’ll stay with you,” said Pip. He gave Noa a little lamp. Noa put the stars back in the sky. Now two friends meet here every night.',
    question: 'Why did Noa take the stars? Which line tells you?',
    cues: [
      'How did the little dragon feel when they met?',
      '“It” means Noa. What made Noa afraid?',
      'What was inside the lamps at first? What went in?',
      'What gave the town light? Use “a” or “the” before “valley”.',
      'Who looked at the stars? Try moving “together”.',
    ],
    pictures: [
      ['found', 'Pip looks under a rock. A little blue dragon looks back.'],
      ['feared', 'Noa sits alone in the snow at night.', 'It is cold and dark. How does Noa feel?'],
      ['lanterns', 'Little lights fly into three glass lamps.', 'What goes into the lamps?'],
      ['valley', 'Gold light goes across the town between the mountains.', 'What lights up the town?'],
      ['watched', 'Pip and Noa sit together and look up at the stars.', 'What do the two friends do?', 40],
    ],
    spell: 'follow',
    target: [69, 27],
    words:
      'stars the soft friends lit frightened fireflies valley Pip together long light winter found dragon filled watched golden a two empty nights lanterns it feared',
    readings: [
      'Pip found a frightened dragon / it feared long winter nights / golden fireflies filled empty lanterns / soft light lit the valley / two friends watched stars together',
      'a frightened dragon found Pip / it feared long winter nights / golden fireflies lit empty lanterns / soft light filled the valley / two friends watched stars together',
      'Pip found the frightened dragon / it feared long winter nights / golden fireflies lit empty lanterns / soft light filled a valley / two friends watched stars together',
      'Pip found a frightened dragon / it feared long winter nights / soft light filled empty lanterns / golden fireflies lit the valley / two friends watched stars together',
      'the frightened dragon found Pip / it feared long winter nights / golden fireflies filled empty lanterns / soft light lit a valley / two friends watched stars together',
      'the frightened dragon found Pip / it feared long winter nights / soft light filled empty lanterns / golden fireflies lit a valley / two friends watched stars together',
    ],
  }),
]
export function storyFor(id) {
  return stories.find((s) => s.id === id)
}
