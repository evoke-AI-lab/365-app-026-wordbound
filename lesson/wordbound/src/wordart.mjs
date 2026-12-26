// A tile is a picture, independent of capitalisation or its place in a sentence.
// Read rows left to right. Slashes group words that carry the same visual clue.
// The two original sheets retain their exact locations and paintings.
export const wordSheets = {
  talea: [
    'pip|followed/follow|fireflies/firefly',
    'otters|helped/help|lanterns',
    'glowed/glow|brightly|rose',
  ],
  taleb: [
    'vines/vine|trapped/trap|rabbits',
    'pulled/pull|branches|birds',
    'pecked/peck|thorns/thorn|feathers',
  ],
  rose: [
    'roses|white/rabbit|two/2|three/3',
    'with his teeth/teeth|held/hold|tugged/tug|branch',
    'scared|bird|beaks/beak|thorny',
    'red|blue|in the garden/garden|kind',
  ],
  time: [
    'mice|mouse|box|tower',
    'gears|gear|wheels|wheel',
    'clocks|clock|hands|pendulum',
    'bells|bell|rope|bridge',
  ],
  weather: [
    'moon|clouds/cloud|stars|storm',
    'snow|tracks|footprints|path',
    'owls/owl|rain|winds|shooting',
    'noa|valley|lamps|town',
  ],
  helpers: [
    'a/one/1/star|an|the|pencil',
    'is|are|was|were',
    'and|by|with|his/him/he',
    'their/they|in|on|near/at',
  ],
  woods: [
    'forest/trees/tree/through the forest|river|otter|raft',
    'chased/chase/ran|saw/see|swam/swim|rescued/rescue',
    'fresh|wet|lamp/lantern|warm',
    'little|brown|nights/night|water',
  ],
  moving: [
    'covered/cover|found/find|guided/guide|flew/fly',
    'turned/turn|pushed/push|spun/spin|opened/open',
    'ticked/tick|rang/ring|swung/swing|shook/shake/shaken',
    'hid/hide|filled/fill|watched/watch|blew/blow',
  ],
  details: [
    'shoot|softly|wise|golden',
    'rusty|old|bronze|dark/of the dark',
    'bright|strong|brave|frightened',
    'empty|winter|loudly|friends',
  ],
  more: [
    'slowly|quickly|carefully|high',
    'big|round|thick|heavily',
    'wooden|tightly|cold|alone',
    'glass|beautiful|happy|time',
  ],
  places: [
    'through|under|behind|front',
    'over/above|out|into|to',
    'window|cloth|machine|mountains',
    'sky|rock|cave|ground',
  ],
  verbs: [
    'fox|sat/sit|caught/catch|were trapped',
    'pecked at|hit|fell/fall|hidden',
    'soared/soar|moved/move|worked/work|again',
    'met/meet|felt/feel|are flying/flying|looked at/looked/look',
  ],
  framing: [
    'at night|under the moon|on the water|on the raft',
    'in the river|out of the water|under the bridge|behind the branches',
    'near the roses|with their beaks|on the path|in the snow',
    'under the trees|on the ground|over the snow|in front of pip',
  ],
  light: [
    'dragon|it|together|lights',
    'shone|shine|small|sharp',
    'were covered|wind|was shaken|held on to',
    'through the rain|over the mountains|of|pendant',
  ],
  clues: [
    'long|hard|bit/bite|feather',
    'in the storm|light|into the lamps|in the lanterns',
    'in the valley|bluebird|wet owl|gentle',
    'steady|soft|lit|reflections',
  ],
  journey: [
    'to the tower|in the box|in the tower|under the cloth',
    'on the machine|by the window|on the clock|above the mountains',
    'in the sky|behind the clouds|over the river|in his mouth/mouth',
    'on the bridge|in the rain|under the rock/feared/fear|in the cave',
  ],
}

const wordPictures = new Map()
for (const [sheet, rows] of Object.entries(wordSheets)) {
  for (const [y, row] of rows.entries()) {
    const cells = row.split('|')
    if (cells.length !== rows.length) throw Error('Incomplete word art row in ' + sheet)
    for (const [x, names] of cells.entries()) {
      const tile = { sheet, cell: y * rows.length + x }
      for (const word of names.split('/')) {
        if (!word || wordPictures.has(word)) throw Error('Invalid picture key ' + word)
        wordPictures.set(word, tile)
      }
    }
  }
}
export function wordTile(word) {
  return wordPictures.get(word.trim().toLowerCase())
}
export function wordPainting(word, extra = '') {
  const tile = wordTile(word)
  if (!tile) throw Error('Missing picture card for ' + word)
  return `<i class="word-art art-${tile.sheet} cell-${tile.cell}${extra ? ' ' + extra : ''}" aria-hidden="true"></i>`
}

export function wordAsset(sheet) {
  return sheet === 'talea' || sheet === 'taleb' ? sheet : 'vocab-' + sheet
}

// Use the same inset on the game board, dragged card, worksheets and lesson player.
// Centre the square on its own cell, including when the thumbnail is a short strip.
export function cardPictureCSS(source, words) {
  const included = words ? new Set(words.map((w) => wordTile(w).sheet)) : null
  const css = [`.word-art{pointer-events:none;display:block;position:relative;isolation:isolate;overflow:hidden;container-type:size;background-repeat:no-repeat;background-color:#112334}
.word-art::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max(100cqw,100cqh);aspect-ratio:1;background:inherit;border:0;border-radius:0}`]
  for (const [sheet, rows] of Object.entries(wordSheets)) {
    if (included && !included.has(sheet)) continue
    const side = rows.length
    const size = side * 106
    const offset = (i) => ((i * 106 + 3) / (size - 100)) * 100
    const cls = '.word-art.art-' + sheet
    css.push(`${cls}{background-image:${source(wordAsset(sheet))};background-size:${size}% ${size}%}`)
    for (let n = 0; n < side ** 2; n++)
      css.push(`${cls}.cell-${n}{background-position:${offset(n % side).toFixed(4)}% ${offset(Math.floor(n / side)).toFixed(4)}%}`)
  }
  return css.join('\n')
}
