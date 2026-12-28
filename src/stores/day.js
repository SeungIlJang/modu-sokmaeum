// 지금 진행 중인 하루. 메모리에만 둔다(앱을 끄면 하루는 사라지고 도감만 남는다).
import { reactive } from 'vue'
import { applyPoints, buildDay, endsEarly, gradeFor, resolveChoice, spokenTime } from '../game/engine.js'
import { common, conditions, config, exclusive, traitRulesFor, typeById } from '../game/data.js'
import { recordDay } from './book.js'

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
  endedAt: ''
})

export function prepareDay(typeId, lookIndex) {
  const built = buildDay({ typeId, common, exclusive, conditions })
  Object.assign(day, {
    active: true, typeId, lookIndex,
    condition: built.condition, hint: built.hint, situations: built.situations,
    index: 0, affinity: config.startAffinity, picked: null, result: null, before: config.startAffinity,
    undoLeft: config.undoPerDay, learned: [], ended: false, early: false, endedAt: ''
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
  if (willEnd()) {
    day.early = endsEarly(day.affinity, config)
    day.endedAt = spokenTime(currentSituation().time)
    day.ended = true
    recordDay(day.typeId, currentGrade().id, day.learned)
    return true
  }
  day.index += 1
  day.picked = null
  day.result = null
  return false
}
