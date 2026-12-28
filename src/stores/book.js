// 도감과 설정. 기기 안(localStorage)에만 둔다. 밖으로 보내지 않는다.
import { reactive } from 'vue'
import { betterGrade } from '../game/engine.js'
import { config } from '../game/data.js'

const KEY = 'sokmaeum.v1'
// myGender: 내 성별 'm' | 'f'. myType: 내 유형(네 글자) 또는 null(모름). setupDone: 처음 설정을 마쳤는지(성별까지 정했는지).
const empty = () => ({ seenIntro: false, theme: 'system', setupDone: false, myGender: null, myType: null, types: {}, principles: {} })

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!saved || typeof saved !== 'object') return empty()
    const merged = { ...empty(), ...saved, types: { ...saved.types }, principles: { ...saved.principles } }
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

const entry = typeId => (book.types[typeId] ??= { best: null, grades: [], hidden: false })

export const typeRecord = typeId => book.types[typeId] ?? { best: null, grades: [], hidden: false }

// 하루가 끝났을 때: 본 엔딩 등급과, +2를 받은 글자의 원리를 연다.
export function recordDay(typeId, gradeId, letters) {
  const record = entry(typeId)
  if (!record.grades.includes(gradeId)) record.grades.push(gradeId)
  record.best = betterGrade(record.best, gradeId, config)
  for (const letter of letters) {
    book.principles[letter] = Math.min(config.principlesPerLetter, (book.principles[letter] ?? 0) + 1)
  }
  save()
}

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
