// 게임 규칙. 화면이나 저장소를 모르는 순수 함수만 둔다(검증 스크립트와 테스트가 그대로 쓴다).
// 숫자는 전부 src/data/game-config.json에서 받는다. 규칙 설명은 docs/GAME_RULES.md.

export const SLOTS = ['morning', 'noon', 'afternoon', 'evening', 'night']
export const SLOT_NAMES = { morning: '오전', noon: '낮', afternoon: '오후', evening: '저녁', night: '밤' }
export const AXES = ['EI', 'SN', 'TF', 'JP']

// 유형의 네 글자 중 그 축의 글자. letterFor('ISTJ', 'JP') === 'J'
export const letterFor = (typeId, axis) => typeId[AXES.indexOf(axis)]

export function shuffle(list, rng = Math.random) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

const pick = (list, rng) => list[Math.floor(rng() * list.length)]

// 한 시간대·한 축의 공통 상황 후보들. 상황 묶음이 여러 벌이면 여러 개가 나온다.
export const candidatesFor = (common, slot, axis) => common.filter(item => item.slot === slot && item.axis === axis)

// 전용 상황 하나와 축 배치가 정해졌을 때의 하루(시간대 순서의 상황 5개).
// axes: 전용 상황이 들어간 시간대를 뺀 네 시간대에 순서대로 들어갈 축.
// picks: 그 네 시간대마다 후보 중 몇 번째를 쓸지(없으면 첫 번째).
export function layoutDay(special, axes, common, picks = []) {
  const free = SLOTS.filter(slot => slot !== special.slot)
  return SLOTS.map(slot => {
    if (slot === special.slot) return special
    const found = candidatesFor(common, slot, axes[free.indexOf(slot)])
    return found[(picks[free.indexOf(slot)] ?? 0) % found.length]
  })
}

// 전용 상황 하나로 만들 수 있는 모든 하루: 축 순서 24가지 × 시간대마다 후보 고르기.
export function allLayouts(special, common) {
  const free = SLOTS.filter(slot => slot !== special.slot)
  return axisOrders().flatMap(order => {
    const options = free.map((slot, i) => candidatesFor(common, slot, order[i]))
    const combos = options.reduce((list, found) => list.flatMap(head => found.map(item => [...head, item])), [[]])
    return combos.map(chosen => SLOTS.map(slot => slot === special.slot ? special : chosen[free.indexOf(slot)]))
  })
}

// 하루 만들기: 전용 상황 하나를 뽑아 제 시간대에 넣고, 나머지 네 시간대에 네 축을 하나씩 무작위로 놓는다.
// 시간대·축마다 후보가 여럿이면 그중 하나를 무작위로 고른다.
// 선택지 순서도 섞는다. 컨디션과 그 힌트 문장도 여기서 정한다(condition을 주면 그 컨디션으로 고정).
// exclusive에는 지금 쓸 수 있는 전용 상황만 넘긴다(관계 단계로 열린 것).
export function buildDay({ typeId, common, exclusive, conditions, condition: fixed = null }, rng = Math.random) {
  const special = pick(exclusive.filter(item => item.type === typeId), rng)
  const picks = AXES.map(() => Math.floor(rng() * common.length))
  const situations = layoutDay(special, shuffle(AXES, rng), common, picks)
    .map(item => ({ ...item, choices: shuffle(item.choices, rng) }))
  const condition = fixed ?? pick(conditions, rng)
  return { typeId, condition, hint: pick(condition.hints, rng), situations }
}

// 특별한 날: 정해진 다섯 장면을 시간대 순서대로 보낸다. 컨디션은 없고, 선택지 순서만 섞는다.
export function buildSpecialDay(typeId, special, rng = Math.random) {
  const situations = SLOTS.map(slot => special.situations.find(item => item.slot === slot))
    .map(item => ({ ...item, choices: shuffle(item.choices, rng) }))
  return { typeId, condition: null, hint: special.intro, situations }
}

// 관계 단계. 하루가 끝날 때마다 등급만큼 점수가 쌓이고, 점수가 기준을 넘으면 단계가 오른다.
const byMin = config => [...config.bond.stages].sort((a, b) => a.min - b.min)
export const bondStage = (points, config) => byMin(config).filter(stage => points >= stage.min).pop()
export const nextBondStage = (points, config) => byMin(config).find(stage => stage.min > points) ?? null
export const bondGain = (gradeId, config) => config.bond.gain[gradeId] ?? 0
// 단계로 열리는 것(전용 상황, 특별한 날)이 지금 단계에서 열려 있는지. stage가 없으면 처음부터 열려 있다.
export const unlockedAt = (item, stageId) => (item.stage ?? 1) <= stageId

// 날짜로 정해지는 무작위. 같은 날에는 같은 값이 나온다(오늘의 도전에 쓴다).
export function hashSeed(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0
  return h
}
export function seededRng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const dateKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
export function previousDateKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return dateKey(new Date(y, m - 1, d - 1))
}

// 오늘의 도전: 그날의 상대 유형, 컨디션, 목표. 하루의 상황도 같은 씨앗으로 만든다.
export function dailyChallenge(key, { types, conditions, config }) {
  const rng = seededRng(hashSeed(`daily:${key}`))
  const type = pick(types, rng), condition = pick(conditions, rng), goal = pick(config.daily.goals, rng)
  return { key, typeId: type.id, condition, goal, seed: hashSeed(`day:${key}`) }
}

// 도전 목표를 이뤘는지. summary: { affinity, minus(감점받은 횟수), undoUsed(되돌린 횟수), early(조기 종료) }
export function goalMet(goal, summary, config) {
  const grade = gradeFor(summary.affinity, config).id
  if (goal.id === 'grade-s') return grade === 's'
  if (goal.id === 'no-minus') return !summary.early && summary.minus === 0
  if (goal.id === 'no-undo') return summary.undoUsed === 0 && ['s', 'a'].includes(grade)
  if (goal.id === 'high') return summary.affinity >= goal.affinity
  return false
}

// 선택 하나의 결과. 공통 상황은 상대 유형이 그 축에서 가진 글자의 문구와 점수를 쓴다.
// 컨디션이 그 축이면 점수를 곱한다. 전용 상황에는 컨디션을 적용하지 않는다.
// 상대 모습의 성별 성향(traitRules: gender-traits.json의 그 성별 rules)이 있으면, 선택지의 태그와 맞는 규칙 하나의 점수를 더한다.
// 성향 점수에는 컨디션을 곱하지 않는다.
export function resolveChoice(typeId, situation, choice, condition, config, traitRules = null) {
  const trait = traitRules?.find(rule => choice.tags?.includes(rule.tag)) ?? null
  const extra = trait?.score ?? 0
  if (situation.type) {
    return { reply: choice.reply, inner: choice.inner, score: choice.score, points: choice.score + extra, letter: null, boosted: false, styled: false, trait }
  }
  const letter = letterFor(typeId, choice.axis)
  const variant = choice.variants[letter]
  const boosted = Boolean(condition?.axis) && condition.axis === choice.axis && variant.score !== 0
  const override = variant.override?.[typeId]
  return {
    reply: override ?? variant.reply,
    inner: variant.inner,
    score: variant.score,
    points: variant.score * (boosted ? config.conditionMultiplier : 1) + extra,
    trait,
    letter,
    boosted,
    // override로 직접 쓴 답장에는 말투를 덧붙이지 않는다.
    styled: !override
  }
}

export const applyPoints = (affinity, points, config) =>
  Math.min(config.maxAffinity, Math.max(config.minAffinity, affinity + points * config.affinityPerPoint))

export const endsEarly = (affinity, config) => affinity <= config.earlyEndAt

export const gradeFor = (affinity, config) =>
  [...config.grades].sort((a, b) => b.min - a.min).find(grade => affinity >= grade.min)

// 등급을 좋은 순서로 비교한다. 도감의 "최고 등급"에 쓴다.
export function betterGrade(a, b, config) {
  const order = [...config.grades].sort((x, y) => y.min - x.min).map(grade => grade.id)
  if (!a) return b
  if (!b) return a
  return order.indexOf(a) <= order.indexOf(b) ? a : b
}

// "오후 3:00" → "오후 3시", "오전 10:58" → "오전 10시 58분". 조기 종료 문구에 쓴다.
export function spokenTime(time) {
  const match = /^(오전|오후)\s*(\d{1,2}):(\d{2})$/.exec(time ?? '')
  if (!match) return time ?? ''
  const minute = Number(match[3])
  return `${match[1]} ${Number(match[2])}시${minute ? ` ${minute}분` : ''}`
}

// 한 하루에서 고를 수 있는 모든 길(3^5)을 따라가 최고, 최저, 무작위 선택의 평균 호감도를 낸다.
// 호감도가 조기 종료 기준 이하가 되면 그 자리에서 끝난다. 검증 스크립트가 쓴다.
export function exploreDay(typeId, situations, condition, config, traitRules = null) {
  let best = -Infinity, worst = Infinity
  const walk = (index, affinity) => {
    if (index === situations.length || endsEarly(affinity, config)) {
      best = Math.max(best, affinity)
      worst = Math.min(worst, affinity)
      return affinity
    }
    const situation = situations[index]
    let sum = 0
    for (const choice of situation.choices) {
      const { points } = resolveChoice(typeId, situation, choice, condition, config, traitRules)
      sum += walk(index + 1, applyPoints(affinity, points, config))
    }
    return sum / situation.choices.length
  }
  const average = walk(0, config.startAffinity)
  return { best, worst, average }
}

// "내 유형답게" 골랐을 때 이 하루가 어떻게 끝나는지. 내 유형과 상대 유형을 견주는 데 쓴다.
// 공통 상황에서는 내 글자에게 점수가 제일 높은 선택지(내가 받고 싶은 말)를 고른다고 본다. 같은 점수가 여럿이면 고르게 나눈다.
// 전용 상황에는 글자가 없으므로 세 선택지를 고르게 나눈다.
export function myWayAffinity(myType, partnerType, situations, condition, config, traitRules = null) {
  const walk = (index, affinity) => {
    if (index === situations.length || endsEarly(affinity, config)) return affinity
    const situation = situations[index]
    let picks = situation.choices
    if (!situation.type) {
      const scores = situation.choices.map(choice => choice.variants[letterFor(myType, choice.axis)].score)
      const top = Math.max(...scores)
      picks = situation.choices.filter((choice, i) => scores[i] === top)
    }
    return picks.reduce((sum, choice) => sum + walk(index + 1, applyPoints(affinity, resolveChoice(partnerType, situation, choice, condition, config, traitRules).points, config)), 0) / picks.length
  }
  return walk(0, config.startAffinity)
}

// 내 유형과 상대 유형의 비교. 평범한 날의 가능한 하루 전부를 내 방식대로 보냈을 때의 평균 호감도와, 같은 글자·다른 글자.
export function compareTypes(myType, partnerType, common, exclusive, config, traitRules = null) {
  const days = exclusive.filter(item => item.type === partnerType).flatMap(special => allLayouts(special, common))
  const average = days.reduce((sum, situations) => sum + myWayAffinity(myType, partnerType, situations, null, config, traitRules), 0) / days.length
  const axes = AXES.map((axis, i) => ({ axis, mine: myType[i], theirs: partnerType[i], same: myType[i] === partnerType[i] }))
  return { affinity: Math.round(average), same: axes.filter(item => item.same).length, axes }
}

// 네 축을 네 자리에 놓는 모든 순서(24가지).
export function axisOrders(list = AXES) {
  if (list.length <= 1) return [list]
  return list.flatMap((item, i) => axisOrders([...list.slice(0, i), ...list.slice(i + 1)]).map(rest => [item, ...rest]))
}
