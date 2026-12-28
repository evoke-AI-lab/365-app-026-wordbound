import { cards } from './cards.mjs'

// Only the six agreed vocabulary pairs are carried into a teacher-made copy.
// An immutable, pre-play DOM snapshot excludes scores, class codes and turns.
export const exampleVocabulary = [
  ['baker', '麵包師'],
  ['farmer', '農夫'],
  ['pilot', '機師'],
  ['thanks', '感謝'],
  ['visits', '探訪'],
  ['greets', '問候'],
]
export const schoolLevels = []
export function validateVocabulary(input) {
  if (!Array.isArray(input) || input.length !== 6) throw Error('需要三個角色和三個動作。')
  const words = new Set(),
    meanings = new Set()
  return input.map((pair, i) => {
    if (!Array.isArray(pair) || pair.length !== 2 || pair.some((x) => typeof x !== 'string'))
      throw Error('請檢查第 ' + (i + 1) + ' 行的英文和中文。')
    const en = pair[0].trim().toLowerCase(),
      zh = pair[1].trim()
    if (!/^[a-z]{2,9}$/.test(en) || en === 'the')
      throw Error('第 ' + (i + 1) + ' 行請填 2 至 9 個英文字母，不用填 the。')
    if (i >= 3 && !en.endsWith('s'))
      throw Error('第 ' + (i + 1) + ' 行請填第三人稱單數的動詞，例如 helps。')
    if (!/^[\u3400-\u9fff]{1,5}$/.test(zh)) throw Error('第 ' + (i + 1) + ' 行請填 1 至 5 個中文字。')
    if (words.has(en) || meanings.has(zh))
      throw Error('每張牌的英文和中文都要有分別，請檢查第 ' + (i + 1) + ' 行。')
    words.add(en)
    meanings.add(zh)
    return [en, zh]
  })
}
export function installVocabulary(input) {
  if (schoolLevels.length) throw Error('請另存新版本後再開啟。')
  const vocabulary = validateVocabulary(input)
  vocabulary.forEach(([en, zh], i) => {
    const id = 'local' + i
    cards[id] = Object.freeze({
      id,
      zh,
      en: i < 3 ? 'the ' + en : en,
      custom: true,
      initial: en[0].toUpperCase(),
      root: id,
      pos: i < 3 ? 'n' : 'v',
      number: i < 3 ? 'sg' : undefined,
      form: i < 3 ? undefined : 'third',
    })
  })
  for (let v = 3; v < 6; v++)
    for (let a = 0; a < 3; a++)
      for (let o = 0; o < 3; o++) {
        if (a === o) continue
        const num = schoolLevels.length + 1,
          offset = (a + 2 * o + v) % 6
        const deck = [4, 2, 3, 0, 1, 5].map((_, i, order) => 'local' + order[(i + offset) % 6])
        schoolLevels.push({
          id: 'T' + String(num).padStart(2, '0'),
          title: '課堂字庫',
          focus: '角色與動作',
          kind: 'basic',
          hand: deck,
          goal: vocabulary[a][1] + vocabulary[v][1] + vocabulary[o][1] + '。',
          hits: [
            [
              ['actor', 'local' + a, 10],
              ['verb', 'local' + v, 10],
              ['target', 'local' + o, 10],
            ],
          ],
          hint: '先選做動作的角色，然後出動詞牌，最後選接受動作的角色。',
          transfer: '對調角色，讀出兩句英文。哪個詞告訴你誰做了這件事？',
        })
      }
  return vocabulary
}
export function unpackVocabulary(content) {
  if (!content || content.length > 768) throw Error('課堂字庫格式不符。')
  return validateVocabulary(JSON.parse(decodeURIComponent(content)))
}
export function schoolPage(template, input) {
  const vocabulary = validateVocabulary(input)
  const html = template.cloneNode(true)
  html
    .querySelector('meta[name="class-deck"]')
    .setAttribute('content', encodeURIComponent(JSON.stringify(vocabulary)))
  return '<!doctype html>\n' + html.outerHTML
}
