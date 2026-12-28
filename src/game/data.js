// 문구와 숫자는 전부 src/data의 JSON에 있다. 형식은 docs/DATA_SHAPE.md.
import types from '../data/types.json'
import daily from '../data/situations-common.json'
import relationship from '../data/situations-relationship.json'
import exclusive from '../data/situations-exclusive.json'
import conditions from '../data/conditions.json'
import principles from '../data/principles.json'
import config from '../data/game-config.json'
import genderTraits from '../data/gender-traits.json'
import specialDays from '../data/special-days.json'

// 공통 상황은 두 벌이다: 일상(situations-common)과 연애 장면(situations-relationship). 하루를 만들 때 섞어 쓴다.
const common = [...daily, ...relationship]

export { types, common, exclusive, conditions, principles, config, genderTraits, specialDays }
// 모습 번호와 성별. looks[0]은 남자 모습, looks[1]은 여자 모습.
export const GENDERS = ['m', 'f']
export const traitRulesFor = lookIndex => genderTraits[GENDERS[lookIndex]].rules
export const typeById = id => types.find(type => type.id === id)
// 내 유형과의 비교(한 번 계산하면 기억해 둔다).
import { compareTypes } from './engine.js'
const compared = new Map()
export function compareWith(myType, partnerType, lookIndex) {
  const key = `${myType}>${partnerType}>${lookIndex}`
  // 견주기는 처음부터 열려 있는 전용 상황으로만 계산한다(단계가 올라도 숫자가 바뀌지 않게).
  if (!compared.has(key)) compared.set(key, compareTypes(myType, partnerType, common, exclusive.filter(item => !item.stage), config, traitRulesFor(lookIndex)))
  return compared.get(key)
}
export const LETTERS = ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P']

// 한 유형과 모을 수 있는 장면 전부(묶음별). 속마음 모으기 화면과 개수 세기에 쓴다.
export const scenesFor = typeId => [
  { id: 'own', name: `${typeId}만의 장면`, situations: exclusive.filter(item => item.type === typeId) },
  { id: 'daily', name: '일상', situations: daily },
  { id: 'relationship', name: '연애 장면', situations: relationship },
  ...specialDays.map(special => ({ id: special.id, name: `특별한 날 · ${special.name}`, stage: special.stage, situations: special.situations }))
]
const totals = new Map()
export function choiceTotal(typeId) {
  if (!totals.has(typeId)) totals.set(typeId, scenesFor(typeId).reduce((n, group) => n + group.situations.reduce((m, item) => m + item.choices.length, 0), 0))
  return totals.get(typeId)
}
