// 지금 진행 중인 하루. 메모리에만 둔다(앱을 끄면 하루는 사라지고 도감만 남는다).
import { reactive } from 'vue'
import { applyPoints, buildDay, buildSpecialDay, dailyChallenge, dateKey, endsEarly, goalMet, gradeFor, resolveChoice, seededRng, spokenTime, unlockedAt } from '../game/engine.js'
import { common, conditions, config, exclusive, traitRulesFor, typeById, types } from '../game/data.js'
import { dailyDone, recordDaily, recordDay, recordSeen, stageOf } from './book.js'

export const day = reactive({
  active: false,
  typeId: null,
  lookIndex: 0,
  condition: null,
  hint: '',
  situations: [],
  index: 0,
  affinity: config.startAffinity,
  // 지금 상황에서 고른 선택과 그 결과. 아직 안 골랐으면 null.
  picked: null,
  result: null,
  before: config.startAffinity,
  undoLeft: config.undoPerDay,
  // 넘어간(확정된) 상황에서 +2를 받은 글자들. 되돌린 선택은 들어가지 않는다.
  learned: [],
  ended: false,
  early: false,
  endedAt: '',
  // 하루의 종류: 'normal'(평범한 날), 'special'(특별한 날), 'daily'(오늘의 도전)
  mode: 'normal',
  special: null,
  challenge: null,
  // 감점받은 횟수(확정된 선택만). 도전 목표 판정에 쓴다.
  minus: 0,
  // 하루가 끝났을 때의 결과: { bond: { gain, before, after, stageUp }, challenge: { met, first } | null }
  outcome: null
})

// 오늘의 도전(날짜로 정해진다).
export const todayChallenge = () => dailyChallenge(dateKey(), { types, conditions, config })

// 하루 준비. special을 주면 특별한 날, challenge를 주면 오늘의 도전, 둘 다 없으면 평범한 날.
// 평범한 날의 전용 상황은 관계 단계로 열린 것 중에서 뽑는다. 도전은 누구에게나 같은 하루가 나오도록 처음부터 열린 것만 쓴다.
export function prepareDay(typeId, lookIndex, { special = null, challenge = null } = {}) {
  const stage = stageOf(typeId).id
  const built = special
    ? buildSpecialDay(typeId, special)
    : challenge
      ? buildDay({ typeId, common, exclusive: exclusive.filter(item => !item.stage), conditions, condition: challenge.condition }, seededRng(challenge.seed))
      : buildDay({ typeId, common, exclusive: exclusive.filter(item => unlockedAt(item, stage)), conditions })
  Object.assign(day, {
    active: true, typeId, lookIndex,
    condition: built.condition, hint: built.hint, situations: built.situations,
    index: 0, affinity: config.startAffinity, picked: null, result: null, before: config.startAffinity,
    undoLeft: config.undoPerDay, learned: [], ended: false, early: false, endedAt: '',
    mode: special ? 'special' : challenge ? 'daily' : 'normal', special, challenge, minus: 0, outcome: null
  })
}

export const currentSituation = () => day.situations[day.index]
export const currentType = () => typeById(day.typeId)
export const currentLook = () => currentType()?.looks[day.lookIndex]
export const currentGrade = () => gradeFor(day.affinity, config)

export function choose(choice) {
  if (day.picked) return
  const result = resolveChoice(day.typeId, currentSituation(), choice, day.condition, config, traitRulesFor(day.lookIndex))
  day.before = day.affinity
  day.picked = choice
  day.result = { ...result, delta: applyPoints(day.affinity, result.points, config) - day.affinity }
  day.affinity = applyPoints(day.affinity, result.points, config)
  // 속마음을 본 선택은 되돌려도 모은 것으로 남는다.
  recordSeen(day.typeId, choice.id)
}

// 이 선택 뒤에 하루가 끝나는지(마지막 상황이거나 조기 종료).
export const willEnd = () => Boolean(day.picked) && (endsEarly(day.affinity, config) || day.index === day.situations.length - 1)

// 직전 선택 되돌리기. 호감도를 고르기 전으로 돌리고 같은 상황을 다시 고르게 한다.
export function undo() {
  if (!day.picked || day.undoLeft < 1) return false
  day.affinity = day.before
  day.picked = null
  day.result = null
  day.undoLeft -= 1
  return true
}

// "다음": 선택을 확정한다. 하루가 끝나면 도감에 적고 true를 돌려준다.
export function advance() {
  if (!day.picked) return false
  if (day.result.letter && day.result.score >= config.principleUnlockScore) day.learned.push(day.result.letter)
  if (day.result.delta < 0) day.minus += 1
  if (willEnd()) {
    day.early = endsEarly(day.affinity, config)
    day.endedAt = spokenTime(currentSituation().time)
    day.ended = true
    // 오늘의 도전: 목표를 이뤘고 오늘 처음이면 덤 점수를 준다.
    let challenge = null
    if (day.mode === 'daily') {
      const met = goalMet(day.challenge.goal, { affinity: day.affinity, minus: day.minus, undoUsed: config.undoPerDay - day.undoLeft, early: day.early }, config)
      const first = met && !dailyDone(day.challenge.key)
      if (first) recordDaily(day.challenge.key)
      challenge = { met, first }
    }
    const bond = recordDay(day.typeId, currentGrade().id, day.learned, { bonus: challenge?.first ? config.daily.bondBonus : 0, specialId: day.special?.id ?? null })
    day.outcome = { bond, challenge }
    return true
  }
  day.index += 1
  day.picked = null
  day.result = null
  return false
}
