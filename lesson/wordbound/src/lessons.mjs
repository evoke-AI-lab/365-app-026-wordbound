import { cards, creatures, actions } from './cards.mjs'
import { schoolLevels } from './school.mjs'

// Damage rewards the intended meaning, separately from whether the sentence
// fits the exercise. The first three tests are always actor, verb, receiver.
function rules(actor, verb, target, ...more) {
  return [['actor', actor, 10], ['verb', verb, 10], ['target', target, 10], ...more]
}
function lesson(id, title, focus, goal, kind, hand, bonuses, hint, transfer) {
  return { id, title, focus, goal, kind, hand: hand.split(' '), hits: [bonuses], hint, transfer }
}
function arena(id, title, focus, kind, hand, first, second, hint, transfer) {
  return {
    id,
    title,
    focus,
    kind,
    hand: hand.split(' '),
    hits: [first, second],
    goal: '兩句共用一手牌，每張只能用一次。',
    hint,
    transfer,
  }
}
export const levels = [
  lesson(
    'W01',
    '月下追逐',
    '主語、動詞、賓語',
    '狐狸追趕兔子。',
    'basic',
    'rabbit protects fox chases cat helps',
    rules('fox', 'chase', 'rabbit'),
    '先找做動作的角色，把動詞放在兩個角色中間。',
    '把狐狸和兔子對調，現在輪到誰逃跑？'
  ),
  lesson(
    'W02',
    '森林守護者',
    '動詞的意思',
    '狐狸或貓頭鷹都可以保護小貓。',
    'basic',
    'owl watches cat protects follows fox',
    rules('fox|owl', 'protect', 'cat'),
    '前面是保護者，後面是被保護的角色。試分辨觀察和保護。',
    '保留同一個動詞，還有哪一句一樣強？'
  ),
  lesson(
    'W03',
    '結伴同行',
    '主語與動詞一致',
    '一群小狗跟着狐狸。',
    'basic',
    'follows dogs fox watch cat follow',
    rules('dogs', 'follow', 'fox'),
    '先數做動作的角色。一般現在式中，複數主語用動詞原形。',
    '如果只有一隻小狗，動詞會怎樣變？'
  ),
  lesson(
    'W04',
    '勇氣徽章',
    '形容詞與主語',
    '勇敢的小貓幫助小狗。',
    'describe',
    'small _fox helps dog the protects _cat brave',
    rules('cat', 'help', 'dog', ['actorAdj', 'brave', 10]),
    '把獨立的 the、形容詞和沒有 the 的名詞排在一起。',
    '勇敢的是哪一隻動物？用英文讀出整個主語。'
  ),
  lesson(
    'W05',
    '打瞌睡的朋友',
    '形容詞與賓語',
    '兔子找到睏倦的貓頭鷹。',
    'describe',
    'the _owl finds small rabbit raven sleepy _dog',
    rules('rabbit', 'find', 'owl', ['targetAdj', 'sleepy', 10]),
    '先找「誰找到」。把描述放在牠找到的那隻動物之前。',
    '把睏倦的動物改為做動作的角色，意思怎樣變？'
  ),
  lesson(
    'W06',
    '無聲的腳步',
    '副詞的位置',
    '狐狸悄悄地跟着小狗。',
    'manner',
    'quickly owl follows dog fox watches quietly slowly',
    rules('fox', 'follow', 'dog', ['manner', 'quietly', 10]),
    '副詞可以放在句尾、句首或主要動詞前。不要分開動詞和賓語。',
    '保留全部用字，把副詞移到另外兩個位置。'
  ),
  lesson(
    'W07',
    '失去的力量',
    'can 與動詞原形',
    '小狗不能保護渡鴉。',
    'modal',
    'can protects raven watch dog cannot protect rabbit',
    rules('dog', 'protect', 'raven', ['mode', 'cannot', 10]),
    'can 或 cannot 放在主語之後，後面接動詞原形。',
    '只換一張牌，讓小狗恢復能力。'
  ),
  lesson(
    'W08',
    '林間觀察',
    '現在進行式',
    '一群貓頭鷹正在觀察狐狸。',
    'continuous',
    'is owls following fox are watching watches cat',
    rules('owls', 'watch', 'fox', ['aspect', 'now', 10]),
    '正在做的事可以用 is 或 are 加動詞的 -ing 形式。先看主語是單數還是複數。',
    '改成小貓正在觀察狐狸，還要換哪一張牌？'
  ),
  lesson(
    'W09',
    '昨日的足跡',
    '時間與動詞變化',
    '渡鴉昨天找到了兔子。',
    'time',
    'finds rabbit yesterday raven helped daily found owl',
    rules('raven', 'find', 'rabbit', ['time', 'yesterday', 10]),
    '昨天的動作要用過去式。時間可以放在句首或句尾。',
    '如果牠每天都找到兔子，哪兩張牌要一起換？'
  ),
  lesson(
    'W10',
    '誰在提問',
    '一般疑問句',
    '一群小貓會幫助小狗嗎？',
    'question',
    'does cats help watches dog do helps owl',
    rules('cats', 'help', 'dog', ['mood', 'question', 10]),
    '用 Do 或 Does 開始，接主語和動詞原形。問號會自動加上。',
    '改問一隻貓頭鷹，哪個詞要改、哪個詞不用改？'
  ),
  lesson(
    'W11',
    '鏡中倒影',
    '被動語態',
    '一群兔子受到狐狸保護。',
    'passive',
    'is rabbits watchedBy cat protectedBy are fox chasedBy',
    rules('fox', 'protect', 'rabbits', ['voice', 'passive', 10]),
    '先出被保護的角色。is 或 are 跟第一個名詞組配對，by 後面才是做動作的角色。',
    '換成主動句，做動作的角色會移到哪裏？'
  ),
  lesson(
    'W12',
    '藏起來的主角',
    '關係子句',
    '兔子跟着狐狸。這隻狐狸保護小貓。',
    'relative',
    'cat that protects owl rabbit follows fox helps',
    rules('fox', 'protect', 'cat', ['relativeActor', 'rabbit', 10], ['relativeVerb', 'follow', 10]),
    '用 that 接第二個角色和牠的動作，描述第一個角色。收起這三張再讀主句。',
    'Which animal protects the cat? 遮住 that 開始的三張牌，讀出主句。'
  ),
  arena(
    'A01',
    '留給誰的兔子',
    '分配角色',
    'basic',
    'rabbit protects owl cat chases fox',
    rules('fox', 'chase', 'rabbit'),
    [
      ['actor', 'owl', 10],
      ['verb', 'protect', 10],
      ['target', 'rabbit', 20],
    ],
    '兩擊都想用兔子。比較把兔子留給不同句子的總傷害。',
    '如果第一擊拿到 40 點，第二擊還能打多少？甚麼時候值得留牌？'
  ),
  arena(
    'A02',
    '誰來帶隊',
    '單複數與選牌',
    'basic',
    'dogs helps rabbit owl watch cats',
    [
      ['actor', 'dogs|cats', 20],
      ['verb', 'watch', 10],
      ['target', 'rabbit', 10],
    ],
    [
      ['actor', 'owl', 10],
      ['verb', 'help', 10],
      ['target', 'cats', 20],
    ],
    '一張動詞配單數，另一張配複數。先想想哪一張複數牌要留給第二句。',
    '兩隻不同的角色，哪一隻放在 helps 前才合理？'
  ),
  arena(
    'A03',
    '無聲的追擊',
    '副詞與選牌',
    'manner',
    'quietly cat follows fox rabbit quickly watches raven',
    [
      ['actor', 'cat', 10],
      ['verb', 'follow', 10],
      ['target', 'fox', 10],
      ['manner', 'quietly', 10],
    ],
    [
      ['actor', 'raven', 10],
      ['verb', 'watch', 10],
      ['target', 'rabbit', 10],
      ['manner', 'quietly', 20],
    ],
    '有一張副詞牌能在兩擊加分。比較兩次的獎勵，再決定用在哪一句。',
    '不改意思，把其中一句的副詞移到句首。'
  ),
  arena(
    'A04',
    '時光之門',
    '時態與選牌',
    'time',
    'found daily cat protects fox yesterday owl dog',
    [
      ['actor', 'fox', 10],
      ['verb', 'find', 10],
      ['target', 'dog', 20],
      ['time', 'daily', 10],
    ],
    [
      ['actor', 'owl', 10],
      ['verb', 'protect', 10],
      ['target', 'dog', 10],
      ['time', 'yesterday', 10],
    ],
    '時間和動詞要配對。不是每一項加成都能同時拿到，比較兩種安排。',
    '如果把兩個時間換位，還能保留原來的兩個動詞嗎？'
  ),
]

// Reusable short codes contain only vocabulary IDs, never student information.
export function makeLesson(a, v, o) {
  const nouns = creatures.map((c) => c[0]),
    verbs = actions.map((c) => c[0])
  if (!nouns.includes(a) || !nouns.includes(o) || !verbs.includes(v) || a === o) return null
  const extra = nouns.filter((n) => n !== a && n !== o)[(nouns.indexOf(a) + verbs.indexOf(v)) % 4]
  const hand = [
    o,
    actions[(verbs.indexOf(v) + 1) % 6][1],
    a,
    actions[verbs.indexOf(v)][1],
    extra,
    actions[(verbs.indexOf(v) + 3) % 6][1],
  ]
  const offset = (nouns.indexOf(a) + nouns.indexOf(o) + verbs.indexOf(v)) % 6
  return lesson(
    `C-${a}-${v}-${o}`,
    '自訂對決',
    '主語、動詞、賓語',
    cards[a].zh + cards[v].zh + cards[o].zh + '。',
    'basic',
    [...hand.slice(offset), ...hand.slice(0, offset)].join(' '),
    rules(a, v, o),
    levels[0].hint,
    '把兩個角色對調，再解釋原句和新句的分別。'
  )
}
export function getLevel(id) {
  const known = levels.find((x) => x.id === id) || schoolLevels.find((x) => x.id === id)
  if (known) return known
  const m = /^C-([a-z]{1,12})-([a-z]{1,12})-([a-z]{1,12})$/.exec(id)
  return m ? makeLesson(m[1], m[2], m[3]) : null
}
