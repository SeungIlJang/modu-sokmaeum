// 도감과 설정. 기기 안(localStorage)에만 둔다. 밖으로 보내지 않는다.
import { reactive } from 'vue'
import { betterGrade, bondGain, bondStage, dateKey, previousDateKey } from '../game/engine.js'
import { config } from '../game/data.js'

const KEY = 'sokmaeum.v1'
// myGender: 내 성별 'm' | 'f'. myType: 내 유형(네 글자) 또는 null(모름). setupDone: 처음 설정을 마쳤는지(성별까지 정했는지).
// types[유형]: best(최고 등급), grades(본 엔딩), hidden(숨겨진 엔딩), bond(관계 점수), days(보낸 하루 수), seen(본 선택지 id), specials(보낸 특별한 날 id)
// daily: 오늘의 도전 기록. date(마지막으로 성공한 날), streak(연속 성공 일수), wins(성공한 날 수)
const empty = () => ({ seenIntro: false, theme: 'system', setupDone: false, myGender: null, myType: null, types: {}, principles: {}, daily: { date: null, streak: 0, wins: 0 } })

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!saved || typeof saved !== 'object') return empty()
    const merged = { ...empty(), ...saved, types: { ...saved.types }, principles: { ...saved.principles }, daily: { ...empty().daily, ...saved.daily } }
    // 성별을 받기 전에 저장된 기록이면 설정을 다시 받는다.
    if (!merged.myGender) merged.setupDone = false
    return merged
  } catch {
    return empty()
  }
}

export const book = reactive(read())

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(book)) } catch { /* 저장하지 못해도 이번 실행 동안은 남아 있다 */ }
}

const blank = () => ({ best: null, grades: [], hidden: false, bond: 0, days: 0, seen: [], specials: [] })
function entry(typeId) {
  // 예전에 저장된 기록에는 없는 칸이 있을 수 있어 채워 넣는다.
  book.types[typeId] = { ...blank(), ...book.types[typeId] }
  return book.types[typeId]
}

export const typeRecord = typeId => ({ ...blank(), ...book.types[typeId] })
export const stageOf = typeId => bondStage(typeRecord(typeId).bond, config)
export const seenCount = typeId => typeRecord(typeId).seen.length

// 속마음을 본 선택지를 적어 둔다(모으기).
export function recordSeen(typeId, choiceId) {
  const record = entry(typeId)
  if (record.seen.includes(choiceId)) return
  record.seen.push(choiceId)
  save()
}

// 하루가 끝났을 때: 본 엔딩 등급과, +2를 받은 글자의 원리를 연다. 관계 점수를 쌓는다.
// bonus: 오늘의 도전 성공 같은 덤 점수. specialId: 특별한 날이었다면 그 id.
// 돌려주는 값: { gain, before, after, stageUp }(stageUp은 이번에 새로 오른 단계, 없으면 null).
export function recordDay(typeId, gradeId, letters, { bonus = 0, specialId = null } = {}) {
  const record = entry(typeId)
  if (!record.grades.includes(gradeId)) record.grades.push(gradeId)
  record.best = betterGrade(record.best, gradeId, config)
  for (const letter of letters) {
    book.principles[letter] = Math.min(config.principlesPerLetter, (book.principles[letter] ?? 0) + 1)
  }
  const before = record.bond, was = bondStage(before, config)
  const gain = bondGain(gradeId, config) + bonus
  record.bond = before + gain
  record.days += 1
  if (specialId && !record.specials.includes(specialId)) record.specials.push(specialId)
  const now = bondStage(record.bond, config)
  save()
  return { gain, before, after: record.bond, stageUp: now.id > was.id ? now : null }
}

// 오늘의 도전을 오늘 이미 성공했는지.
export const dailyDone = (key = dateKey()) => book.daily.date === key
// 오늘의 도전 성공을 적는다. 어제도 성공했으면 연속 일수가 이어진다. 오늘 처음 성공했을 때만 true.
export function recordDaily(key = dateKey()) {
  if (book.daily.date === key) return false
  book.daily.streak = book.daily.date === previousDateKey(key) ? book.daily.streak + 1 : 1
  book.daily.date = key
  book.daily.wins += 1
  save()
  return true
}
// 화면에 보여 줄 연속 일수. 어제도 오늘도 성공하지 않았으면 끊긴 것이다.
export const dailyStreak = (key = dateKey()) =>
  (book.daily.date === key || book.daily.date === previousDateKey(key) ? book.daily.streak : 0)

export function openHidden(typeId) {
  entry(typeId).hidden = true
  save()
}

export function saveProfile(myGender, myType) {
  book.myGender = myGender
  book.myType = myType
  book.setupDone = true
  book.seenIntro = true
  save()
}

// 캐릭터 선택에서 먼저 골라 둘 상대 모습. looks[0]은 남자 모습, looks[1]은 여자 모습. 내 성별의 반대를 먼저 보여 주고, 바꿀 수 있다.
export const defaultLook = () => (book.myGender === 'm' ? 1 : 0)

export function markIntroSeen() {
  book.seenIntro = true
  save()
}

export function applyTheme(theme = book.theme) {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
}

export function setTheme(theme) {
  book.theme = theme
  applyTheme(theme)
  save()
}

export function resetBook() {
  Object.assign(book, empty(), { seenIntro: true, theme: book.theme, setupDone: book.setupDone, myGender: book.myGender, myType: book.myType })
  save()
}
