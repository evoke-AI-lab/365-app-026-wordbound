// Cards in a hand are unique. Nouns include the article unless the learner
// supplies a separate "the" and adjective. Art indices refer to 3×2 sheets.
export const cards = Object.create(null)
function add(id, en, zh, pos, sheet, cell, props = {}) {
  if (cards[id]) throw Error('Duplicate card ' + id)
  cards[id] = Object.freeze({ id, en, zh, pos, sheet, cell, ...props })
}
export const creatures = [
  ['cat', 'cats', '小貓'],
  ['fox', 'foxes', '狐狸'],
  ['owl', 'owls', '貓頭鷹'],
  ['rabbit', 'rabbits', '兔子'],
  ['dog', 'dogs', '小狗'],
  ['raven', 'ravens', '渡鴉'],
]
export const actions = [
  ['chase', 'chases', 'chased', 'chasing', '追趕'],
  ['protect', 'protects', 'protected', 'protecting', '保護'],
  ['help', 'helps', 'helped', 'helping', '幫助'],
  ['follow', 'follows', 'followed', 'following', '跟着'],
  ['find', 'finds', 'found', 'finding', '找到'],
  ['watch', 'watches', 'watched', 'watching', '觀察'],
]
for (const [cell, [id, many, zh]] of creatures.entries()) {
  add(id, 'the ' + id, zh, 'n', 'creatures', cell, { root: id, number: 'sg' })
  add(many, 'the ' + many, '一群' + zh, 'n', 'creatures', cell, { root: id, number: 'pl' })
  add('_' + id, id, zh, 'bare', 'creatures', cell, { root: id, number: 'sg' })
}
for (const [cell, [base, third, past, ing, zh]] of actions.entries()) {
  for (const [id, form] of [
    [base, 'base'],
    [third, 'third'],
    [past, 'past'],
    [ing, 'ing'],
  ]) {
    add(id, id, zh, 'v', 'actions', cell, { root: base, form })
  }
  add(past + 'By', past + ' by', '被…' + zh, 'pass', 'actions', cell, { root: base, form: 'pass' })
}
for (const [cell, [id, zh]] of [
  ['brave', '勇敢的'],
  ['small', '細小的'],
  ['sleepy', '睏倦的'],
  ['quickly', '迅速地'],
  ['quietly', '悄悄地'],
  ['slowly', '慢慢地'],
].entries()) {
  add(id, id, zh, cell < 3 ? 'adj' : 'adv', 'modifiers', cell)
}
for (const [id, en, zh, pos, cell] of [
  ['the', 'the', '這個／那個', 'art', 2],
  ['can', 'can', '能夠', 'modal', 0],
  ['cannot', 'cannot', '不能', 'modal', 1],
  ['is', 'is', 'be 動詞・單數', 'be', 2],
  ['are', 'are', 'be 動詞・複數', 'be', 2],
  ['yesterday', 'yesterday', '昨天', 'time', 3],
  ['daily', 'every day', '每天', 'time', 4],
  ['does', 'does', '問句・單數', 'do', 5],
  ['do', 'do', '問句・複數', 'do', 5],
  ['that', 'that', '引出補充描述', 'rel', 2],
])
  add(id, en, zh, pos, 'magic', cell)

export const parts = {
  n: '名詞組',
  bare: '名詞',
  v: '動詞',
  adj: '形容詞',
  adv: '副詞',
  modal: '情態動詞',
  be: 'be 動詞',
  art: '冠詞',
  pass: '被動語態',
  time: '時間',
  do: '助動詞',
  rel: '關係代名詞',
}
export const forms = {
  third: '第三人稱單數',
  base: '原形',
  past: '過去式',
  ing: '-ing 形式',
  pass: '過去分詞 + by',
}
export function explainCard(c) {
  if (c.pos === 'n') return c.number === 'pl' ? '複數名詞組' : '單數名詞組'
  return forms[c.form] || parts[c.pos]
}
