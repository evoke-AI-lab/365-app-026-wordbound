// What can pupils point to in each illustration? These are relationships,
// not answer sentences. Names, word forms and the order of phrases are
// handled in describe.mjs. A slash means that either idea fits the picture.
//
// Each action is "who verb [what]". Places can also name the thing they
// go with. The last column supplies optional, reusable tiles in My words.
function scene(cast, actions, places, ways, tiles, aliases = {}) {
  const groups = (text) =>
    text
      ? text.split(';').map((s) =>
          s
            .trim()
            .split(' ')
            .map((group) => group.split('/'))
        )
      : []
  return {
    cast: new Map(
      Object.entries(cast).map(([name, words]) => [name, new Set(words.split(' ').filter(Boolean))])
    ),
    actions: groups(actions),
    places: groups(places),
    ways: groups(ways),
    tiles: tiles.split(';').map((list) => list.split('|')),
    aliases: new Map(Object.entries(aliases)),
  }
}
const foxCoat = 'small little young red orange brown clever brave kind friendly quick fast happy furry cute'
const tinyLights = 'small little tiny golden yellow bright shining glowing beautiful magic many'
const nightSky = 'dark blue night starry beautiful purple'
const whiteSnow = 'cold fresh white soft deep new falling'
const snowHills = 'high big tall snowy white cold dark'
const brightStars = 'small tiny bright white golden shining beautiful many'
const scaredDragon = 'small little young blue dark purple scared frightened sad lonely cold afraid cute'
const garden = {
  vine: 'long green dark brown sharp thorny thick strong twisted rose',
  thorn: 'sharp long big small brown dark',
  branch: 'long brown big dark thorny thick sharp strong broken',
  garden: 'rose beautiful green big',
  rose: 'red pink beautiful small big',
  flower: 'red pink beautiful small big',
  gate: 'black tall big old',
}
const river = {
  water: 'blue dark cold deep bright',
  river: 'blue cold dark big long deep',
  bridge: 'old stone long tall',
  moon: 'bright white big full',
  sky: nightSky,
  night: 'dark beautiful',
  light: 'bright yellow golden warm',
  lantern: 'golden bright yellow warm small beautiful',
  town: 'bright old beautiful',
}
const snowy = {
  snow: whiteSnow,
  mountain: snowHills,
  ground: 'snowy cold white',
  sky: nightSky,
  path: 'white snowy long narrow cold',
  hill: snowHills,
}
const tower = {
  tower: 'old tall clock',
  clock: 'old big round golden large two',
  window: 'large high tall big',
  light: 'soft warm golden bright',
  room: 'old big',
}
const gears = {
  gear: 'big small little golden bronze old round metal shiny yellow',
  box: 'wooden brown old open big',
  mouse: 'two little small grey gray brown cute',
  pip: foxCoat,
}
const wheels = {
  wheel: 'two big large brown rusty old round wooden metal',
  machine: 'big old green',
  mouse: gears.mouse,
  pip: foxCoat,
}
const storm = {
  sky: nightSky,
  rain: 'heavy cold hard falling',
  wind: 'strong cold big',
  storm: 'big dark strong bad',
  mountain: snowHills,
  cloud: 'big heavy thick dark black grey gray purple rain storm',
  night: 'dark cold stormy',
  lightning: 'bright white purple',
  lightningbolt: 'bright white purple',
}
const bridgeStorm = {
  ...storm,
  bridge: 'old small wooden long wet narrow rope',
  rope: 'long bright yellow thick strong golden big',
  water: 'cold deep dark',
  castle: 'small old bright tall',
  rock: 'big dark',
  river: 'dark deep long',
}
const ending = {
  night: 'dark cold beautiful winter long starry',
  moon: 'bright white full big',
  sky: nightSky,
  mountain: snowHills,
  star: brightStars,
  town: 'small little beautiful bright quiet',
  valley: 'dark green big beautiful quiet',
  light: 'bright soft golden warm yellow beautiful',
  flower: 'purple white small beautiful',
  lamp: 'bright golden small yellow warm',
}
const riverPlaces = 'on/in/over/near/by/above river/water;at night;under/near/by bridge/moon;in sky/town'
const gardenPlaces =
  'in/inside garden;among/in/behind/near/by rose/flower;near/by/behind gate;in/among/behind/under/between vine/branch/thorn;on branch/vine;next_to/beside rose/flower'
const snowPlaces =
  'in/on/through/under snow;on/along/over path;on/near/above ground;in/between/over/near mountain/hill;in sky'
const towerPlaces = 'in/inside tower/room;near/by window;in light'
const stormPlaces =
  'in/through/against rain/storm/wind;at night;over/above/between mountain;in/across sky;under cloud'
const endPlaces =
  'in/over/above/near valley/town;at night;in/across sky;under/near/by moon/star;over/above/between mountain;near/by/among flower'
const foxNames = { he: 'pip', him: 'pip', it: 'pip' }
const flyingLights = { light: 'firefly', bug: 'firefly' }
const lamps = { lantern: 'lamp' }
const valleyNames = { village: 'town', city: 'town' }
const finalNames = {
  ...valleyNames,
  ...lamps,
  he: 'pip',
  him: 'pip',
  it: 'noa',
  they: 'friend',
  them: 'friend',
}

export const pictureScenes = [
  [
    scene(
      {
        pip: foxCoat,
        firefly: tinyLights,
        moth: 'big blue bright golden beautiful large',
        moon: 'bright white big full',
        tree: 'big tall old green',
        forest: 'dark green beautiful big',
        flower: 'blue purple little small',
        gate: 'old stone big',
        path: 'stone long',
        night: 'dark beautiful',
        star: brightStars,
        sky: nightSky,
        scarf: 'blue green long',
        light: 'golden bright',
      },
      'pip follow/chase/see/watch/look_at/find/run_after firefly;pip see/look_at/run_to/meet moth;pip see/watch/look_at/look_up_at moon/star;pip see/look_at tree/flower/forest/gate/path/sky;pip run/jump/walk/look/go;pip wear/have scarf;firefly fly/glow/shine/dance;firefly light/show path/forest;moon/star shine/glow; moth fly/wait/glow/watch; moth watch/see pip',
      'in/through forest/tree;above/over tree/forest;under/by/near moon/tree;at night/gate;in/across sky;near/by/among flower/tree;on/along path;through/near/by gate;in_front_of/over/above/near/by pip/moth;near/after/behind firefly;pip with scarf;towards/to gate/moth',
      'run/run_after/run_to/jump/follow/chase/walk quickly/fast/happily;fly/glow/shine brightly/softly/slowly;fly high/together',
      'Pip|fox|fireflies|moon;followed|chased|saw|glowed;little|red|bright|golden|quickly;through the forest|at night|under the moon',
      { ...foxNames, ...flyingLights, wood: 'forest', they: 'firefly', them: 'firefly' }
    ),
  ],
  [
    scene(
      {
        ...river,
        pip: foxCoat,
        help: '',
        otter: 'two small little wet brown friendly kind young happy',
        raft: 'wooden brown small',
        paw: 'small wet brown',
        scarf: 'blue green',
        friend: 'two little good kind',
      },
      'pip help/save/rescue/pull/hold/see/find/meet/reach_for otter;otter help/save/hold/see/pull/reach_for pip;pip/otter hold/touch/grab paw;pip/otter stand/sit/reach;otter swim/climb;pip/otter need help;pip/otter/friend help each_other;lantern/moon/light shine/glow',
      riverPlaces +
        ';on/near/by raft;next_to/beside pip/otter;out_of/from river/water;into river/water;onto raft;pip with paw;otter from pip;pip from otter',
      'help/pull/reach/hold carefully/quickly/together;swim fast/quickly;shine/glow brightly',
      'Pip|otters|otter|fox;helped|rescued|held|swam;two|little|brown|kind|wet;on the raft|in the river|out of the water',
      { ...foxNames, they: 'otter', them: 'otter', boat: 'raft' }
    ),
    scene(
      river,
      'lantern/light/moon glow/shine;lantern/light light/shine_on river/water/bridge;light dance/move;water/river shine/glow/reflect lantern/light/moon;bridge cross river;lantern stand/sit/float;moon shine_on river/water',
      riverPlaces + ';across/along river/water;over/above bridge;near/by lantern',
      'glow/shine/light brightly/softly;float slowly',
      'lanterns|lights|river|moon;glowed|shone|lit|shine;brightly|softly|golden|warm;on the water|under the bridge|at night',
      { lamp: 'lantern', they: 'lantern', it: 'moon' }
    ),
  ],
  [
    scene(
      {
        ...garden,
        help: '',
        rabbit: 'two small little young white cute scared frightened brown pink sad trapped stuck',
        ear: 'two long pink big',
        trouble: '',
        way: '',
      },
      'vine/thorn/branch trap/catch/hold/cover/surround/block rabbit;rabbit hide/sit/wait/look/cry/stand/cannot_escape/try_escape;rabbit need help;rabbit cannot_escape/try_escape thorn/vine/branch;rabbit have ear;rose/flower grow',
      gardenPlaces +
        ';between/among/in_front_of rose/flower;rabbit with ear;rabbit in trouble;vine/thorn/branch in way;rabbit from/out_of/of thorn/vine/branch',
      'sit/wait/hide quietly/together;cry loudly',
      'rabbits|vines|branches|thorns;trapped|caught|were trapped|sat;two|small|white|thorny|scared;by|in the garden|behind the branches',
      { they: 'rabbit', them: 'rabbit', it: 'rabbit' }
    ),
    scene(
      {
        ...garden,
        pip: foxCoat,
        scarf: 'blue green long',
        teeth: 'white sharp small',
        mouth: 'small',
        rabbit: 'two little white',
      },
      'pip pull/grab/bite/hold/tug/tug_at/move branch/vine/thorn;pip help/save/free/rescue/try_help/try_free/try_save/try_rescue rabbit;pip wear/have scarf;pip run/stand',
      gardenPlaces + ';pip with teeth/mouth/scarf;pip in mouth;away_from gate/rose/rabbit',
      'pull/tug/hold/bite hard/carefully/quickly/strongly;pull/tug/move away/back;help bravely',
      'Pip|fox|branch|branches|vines;pulled|bit|held|tugged;red|brave|long|thorny|hard;with his teeth|in the garden|near the roses',
      { ...foxNames, they: 'rabbit', them: 'rabbit' }
    ),
    scene(
      {
        ...garden,
        bird: 'two blue small little white brave beautiful',
        beak: 'sharp small black',
        wing: 'blue small',
      },
      'bird peck/peck_at/hit/break/bite/pull branch/thorn/vine;bird fly/sit/work/stand/land;bird have beak/wing',
      gardenPlaces + ';bird with beak/wing;above/over/near branch/thorn;above/over flower/rose',
      'peck/peck_at/hit/work/fly together/quickly/hard',
      'birds|thorns|vines|branches;pecked|pecked at|hit|sat;two|blue|sharp|small|together;with their beaks|in the garden|near the roses',
      { they: 'bird', them: 'bird', it: 'bird' }
    ),
  ],
  [
    scene(
      {
        ...snowy,
        track: 'fresh small little dark deep new hidden',
        pip: foxCoat,
        tree: 'green tall white snowy',
        berry: 'small red',
        foot: 'small',
      },
      'snow cover/hide/bury/fill track/path/ground/tree;snow block path;pip cannot_see/cannot_find path/track;snow fall/snow;track fade/disappear/lead;tree stand',
      snowPlaces + ';near/by/under/between tree;on tree;pip because_of snow',
      'fall slowly/softly/quietly/quickly;cover/hide slowly/quickly/completely;disappear slowly',
      'snow|tracks|footprints|path;covered|hid|fell|were covered;white|fresh|soft|slowly|small;by|on the path|in the snow|under the trees',
      { he: 'pip', him: 'pip', it: 'snow', they: 'track', them: 'track' }
    ),
    scene(
      {
        ...snowy,
        pip: foxCoat,
        feather: 'white small soft long blue light beautiful',
        scarf: 'blue green long',
      },
      'pip see/find/follow/look_at/watch/smell/sniff/touch feather;pip walk/run/look/search;pip wear scarf;feather guide pip;feather lie/fall; snow cover ground',
      snowPlaces + ';near/by/behind feather;in_front_of/near pip;pip with scarf',
      'follow/look_at/watch/walk slowly/carefully/closely;fall softly/slowly',
      'Pip|fox|feathers|feather;found|saw|followed|looked at;soft|white|little|red|carefully;on the ground|in the snow|on the path',
      foxNames
    ),
    scene(
      {
        ...snowy,
        pip: foxCoat,
        owl: 'two white wise big beautiful brave',
        tower: 'tall bright old clock',
        scarf: 'blue green long',
        way: 'long',
        castle: 'big bright',
      },
      'pip follow/see/look_at/watch owl;owl guide/lead/help/show_way pip;owl fly;pip look/walk/stand;pip wear scarf',
      snowPlaces +
        ';over snow;in_front_of/above/over/near pip;behind/after/near owl;to/towards/near/by tower/castle;pip with scarf',
      'fly high/together/away/quickly;guide/help/lead together;follow carefully/slowly',
      'owls|Pip|him|fox;guided|helped|flew|followed;two|white|wise|high|together;over the snow|in front of Pip|to the tower',
      { ...foxNames, bird: 'owl', they: 'owl', them: 'owl' }
    ),
  ],

  [
    scene(
      { ...tower, ...gears, table: 'old brown wooden', cloth: 'white old soft' },
      'pip/mouse find/see/look_at/discover/watch/uncover gear/box;pip/mouse open box;pip/mouse pull/lift cloth;gear shine;box hold gear',
      towerPlaces + ';in/inside/near/by box;under cloth;pip with mouse;mouse with pip;on table',
      'find/open/uncover/look_at/pull together/carefully;shine brightly',
      'Pip|mice|gears|box;found|saw|opened|shone;small|golden|round|two|together;in the box|in the tower|under the cloth',
      { ...foxNames, they: 'mouse' }
    ),
    scene(
      { ...tower, ...wheels },
      'mouse turn/spin/push/move wheel;wheel turn/spin/move;mouse climb/run/stand/work',
      towerPlaces + ';in/on/near/by machine;on/near/by/behind wheel',
      'turn/spin/move quickly/slowly/again/fast/round;turn/push/work together/hard',
      'mice|wheels|mouse|wheel;turned|pushed|spun|moved;two|rusty|big|brown|together;in the tower|on the machine|by the window',
      { it: 'wheel', they: 'mouse', them: 'wheel' }
    ),
    scene(
      {
        ...tower,
        hand: 'two black long small',
        pendulum: 'golden long big',
        sound: 'ticking quiet soft loud',
      },
      'clock tick/work/move/start/ring;hand turn/move;pendulum swing/move;clock have hand/pendulum;clock make sound',
      towerPlaces + ';on/inside/in clock;between clock',
      'tick/work/start/move/ring again/together/slowly;tick/ring loudly/softly;turn/move/swing again/slowly/quickly',
      'clocks|clock|hands|pendulum;ticked|worked|moved|swung;two|old|big|again|loudly;in the tower|on the clock|by the window',
      { it: 'clock', they: 'clock', noise: 'sound' }
    ),
    scene(
      {
        ...tower,
        bell: 'two big golden bronze old large metal brown',
        sound: 'ringing loud beautiful',
        sky: 'bright clear blue beautiful',
        mountain: snowHills,
      },
      'bell ring/move/swing/hang/shine;bell make sound',
      towerPlaces + ';above/over mountain;under/in sky',
      'ring loudly;ring/swing/move again/together;shine brightly',
      'bells|bell;rang|swung|moved|shone;two|big|bronze|loudly|again;in the tower|above the mountains|by the window',
      { it: 'bell', they: 'bell', noise: 'sound' }
    ),
    // Alternate art from the same chapter's card puzzle.
    scene(
      { ...tower, ...wheels, box: gears.box },
      'pip/mouse find/see/look_at/discover/watch/uncover wheel/box;pip/mouse open box;box hold wheel',
      towerPlaces + ';in/inside/near/by box;pip with mouse;mouse with pip',
      'find/open/uncover/look_at together/carefully',
      'Pip|mice|wheels|box;found|saw|opened|looked at;big|brown|rusty|two|together;in the box|in the tower|by the window',
      { ...foxNames, they: 'mouse' }
    ),
    scene(
      { ...tower, ...wheels },
      'pip turn/spin/push/move wheel;wheel turn/spin/move;pip work',
      towerPlaces + ';in/on/near/by machine;on/near/by/behind wheel',
      'turn/spin/move quickly/slowly/again/fast/round;turn/push/work hard',
      'Pip|fox|wheel|wheels;turned|pushed|spun|moved;big|brown|rusty|red|hard;in the tower|on the machine|by the window',
      foxNames
    ),
    scene(
      { ...tower, ...gears, machine: wheels.machine },
      'pip/mouse turn/spin/push/move gear;gear turn/spin/move;pip/mouse work',
      towerPlaces + ';in/on/near/by machine;on/near/by/behind gear;pip with mouse;mouse with pip',
      'turn/spin/move quickly/slowly/again/fast/round;turn/push/work together/hard',
      'Pip|mice|gears|gear;turned|pushed|spun|moved;big|golden|bronze|together|hard;in the tower|on the machine|by the window',
      { ...foxNames, they: 'mouse' }
    ),
  ],
  [
    scene(
      { ...storm, star: brightStars + ' hidden', tree: 'dark tall green' },
      'cloud/storm hide/cover/block star/sky;star shine/glow;rain fall;cloud move;wind blow;lightning flash',
      stormPlaces + ';behind/between/above cloud;above/over tree',
      'shine/glow brightly/softly;fall/blow hard/heavily;move quickly/slowly;hide/cover almost/completely',
      'clouds|stars|rain|storm;hid|covered|shone|fell;dark|bright|golden|thick|heavily;in the sky|at night|behind the clouds',
      { they: 'star', it: 'storm' }
    ),
    scene(
      bridgeStorm,
      'storm/wind shake/move/rock/make_move/make_swing/make_shake/make_rock bridge/rope;bridge sway/swing/shake/move;wind blow;rain fall;lightning flash;bridge cross river',
      stormPlaces + ';on/near bridge;over/across/above river/water;near/towards castle;between rock',
      'shake/sway/move/rock strongly/hard/fast/quickly;blow/fall heavily/hard/strongly',
      'wind|winds|bridge|storm;shook|moved|blew|was shaken;strong|old|wooden|long|hard;by|in the storm|over the river',
      { it: 'bridge', they: 'wind' }
    ),
    scene(
      {
        ...bridgeStorm,
        pip: foxCoat,
        scarf: 'green blue long',
        teeth: 'sharp white small',
        mouth: 'small',
      },
      'pip hold/grab/bite/pull/hold_onto rope;pip stand/run/walk;pip cross bridge;pip wear scarf;rain fall;lightning flash',
      stormPlaces + ';on/over/across bridge;pip with teeth/mouth/scarf;pip in mouth;between rock',
      'hold/hold_onto/grab/bite tightly/tight/firmly;pull hard;run/walk/cross bravely/slowly/quickly/carefully;fall heavily/hard',
      'Pip|fox|rope|rain;held|fell|bit|held on to;brave|golden|thick|tightly|strong;in his mouth|on the bridge|in the rain',
      foxNames
    ),
    scene(
      {
        ...storm,
        bird: 'small little white brave five fast beautiful',
        wing: 'long white big',
        sun: 'bright golden',
      },
      'bird fly/glide/soar;bird have wing;rain fall;wind blow;sun shine',
      stormPlaces + ';above/under/between cloud;towards/to sun;over/above/through cloud',
      'fly/glide/soar quickly/fast/high/together/bravely;fall/blow heavily/hard;shine brightly',
      'birds|bird|rain;flew|soared|fell|are flying;brave|white|little|high|together;through the rain|over the mountains|in the sky',
      { it: 'bird', they: 'bird', swallow: 'bird' }
    ),
  ],
  [
    scene(
      {
        ...ending,
        pip: foxCoat,
        noa: scaredDragon,
        rock: 'big large dark grey gray',
        cave: 'small dark',
        scarf: 'blue green',
        eye: 'two big golden yellow',
      },
      'pip find/see/meet/help/watch/look_at/discover noa;noa find/see/meet/watch/look_at pip;pip/noa watch/look_at/see/meet each_other;noa hide/sit/look;pip stand/look;pip wear scarf;noa have eye;pip see eye',
      endPlaces +
        ';near/under/behind/by rock;in/inside/near/by cave;next_to/beside/near pip/noa;noa with eye;pip with scarf',
      'hide/sit quietly/alone;look_at/watch carefully/closely;meet together',
      'Pip|Noa|dragon|fox;found|met|saw|hid;little|blue|scared|frightened|brave;under the rock|in the cave|at night',
      finalNames
    ),
    scene(
      {
        ...ending,
        noa: scaredDragon + ' alone',
        snow: whiteSnow,
        rock: 'big cold dark',
        dark: 'cold',
        tree: 'old dark',
        winter: 'long cold',
      },
      'noa fear night/dark/winter;noa hide/sit/sleep/shiver/cry/rest/look; snow fall; moon/star shine/glow',
      endPlaces +
        ';in/on/under snow;in dark/winter;on/above/under rock;near/by/under tree;of dark/night/winter',
      'sit/hide/sleep/rest/cry alone/quietly/sadly;shiver badly;shine/glow brightly/softly;fall softly/slowly',
      'Noa|dragon|nights|it;felt|was|feared|sat;scared|cold|alone|long|winter;in the snow|at night|of the dark',
      { ...finalNames, he: 'noa', him: 'noa' }
    ),
    scene(
      {
        ...ending,
        wall: 'old stone',
        table: 'old wooden',
        firefly: tinyLights + ' many',
        lamp: 'three bright empty golden yellow round glass open warm beautiful glowing',
      },
      'firefly/light fill/light/enter lamp;firefly fly/glow/shine;lamp hold firefly/light;lamp glow/shine;light shine/glow',
      endPlaces + ';in/into/inside/near/above/around lamp;on wall/table',
      'fly/enter together/quickly/slowly;glow/shine brightly/softly',
      'fireflies|lanterns|lamps|light;filled|lit|flew|glowed;golden|three|empty|bright|glass;into the lamps|in the lanterns|at night',
      { ...lamps, they: 'firefly', bug: 'firefly', it: 'lamp' }
    ),
    scene(
      {
        ...ending,
        firefly: tinyLights,
        house: 'small little bright many',
        bridge: 'old stone long',
        river: 'blue long beautiful',
        lamp: 'bright golden yellow warm many',
      },
      'light/firefly/lamp/moon light/fill town/valley/house; town/valley/lamp/light/star/moon/house glow/shine; river flow; bridge cross river',
      endPlaces + ';across/through/around valley/town;over/near/by river/bridge;in/near house',
      'glow/shine brightly/softly;flow slowly',
      'light|lights|valley|town;lit|filled|shone|glowed;soft|bright|golden|warm|beautiful;at night|in the valley|under the moon',
      { ...lamps, ...valleyNames, it: 'town', they: 'light' }
    ),
    scene(
      {
        ...ending,
        pip: foxCoat,
        noa: 'little small young blue happy friendly purple cute',
        friend: 'two good best happy little small',
        star: brightStars + ' long shooting falling',
        scarf: 'green blue long',
        wall: 'stone old',
      },
      'friend/pip/noa watch/see/look_at/look_up_at/enjoy star/sky/moon;friend/pip/noa sit/look/smile;friend/pip/noa watch/see star;pip wear scarf;star shine/fall/fly/move;moon/lamp shine/glow',
      endPlaces +
        ';on/near/by wall;next_to/beside/near/with pip/noa;near/by lamp;across/through sky;pip with scarf;friend/pip/noa next_to/beside/near each_other',
      'watch/see/look_at/look_up_at/sit/look/smile together/happily/quietly;shine/glow brightly/softly;move/fly/fall quickly',
      'Pip|Noa|friends|stars;watched|saw|looked at|sat;two|happy|bright|together|shooting;in the sky|at night|under the moon',
      finalNames
    ),
  ],
]

export function sceneAt(s, art) {
  return pictureScenes[s.number - 1]?.[art]
}
