// 문구와 숫자는 전부 src/data의 JSON에 있다. 형식은 docs/DATA_SHAPE.md.
import types from '../data/types.json'
import daily from '../data/situations-common.json'
import relationship from '../data/situations-relationship.json'
import exclusive from '../data/situations-exclusive.json'
import conditions from '../data/conditions.json'
import principles from '../data/principles.json'
import config from '../data/game-config.json'
import genderTraits from '../data/gender-traits.json'

// 공통 상황은 두 벌이다: 일상(situations-common)과 연애 장면(situations-relationship). 하루를 만들 때 섞어 쓴다.
const common = [...daily, ...relationship]

export { types, common, exclusive, conditions, principles, config, genderTraits }
// 모습 번호와 성별. looks[0]은 남자 모습, looks[1]은 여자 모습.
export const GENDERS = ['m', 'f']
export const traitRulesFor = lookIndex => genderTraits[GENDERS[lookIndex]].rules
export const typeById = id => types.find(type => type.id === id)
// 내 유형과의 비교(한 번 계산하면 기억해 둔다).
import { compareTypes } from './engine.js'
const compared = new Map()
export function compareWith(myType, partnerType, lookIndex) {
  const key = `${myType}>${partnerType}>${lookIndex}`
  if (!compared.has(key)) compared.set(key, compareTypes(myType, partnerType, common, exclusive, config, traitRulesFor(lookIndex)))
  return compared.get(key)
}
export const LETTERS = ['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P']
