import { portrait } from './portrait.js'

// design이 없는 기존 공유 카드에는 이전 조합식 모습을 유지한다.
// spec: { face, hair, skin, hairColor, top, bg, extra }
// expression: 'base' | 'happy' | 'sad' | 'angry'
// 화면(Avatar.vue)과 공유 카드(shareCard.js)가 같은 함수를 쓴다.

export const FACES = ['round', 'soft', 'square', 'long']
export const HAIRS = ['short', 'part', 'spiky', 'curly', 'bob', 'long', 'bun', 'cap']
export const EXPRESSIONS = ['base', 'happy', 'sad', 'angry']
const INK = '#2A2230'

const face = {
  round: skin => `<ellipse cx="60" cy="66" rx="30" ry="30" fill="${skin}"/>`,
  soft: skin => `<ellipse cx="60" cy="66" rx="27" ry="32" fill="${skin}"/>`,
  square: skin => `<rect x="31" y="36" width="58" height="60" rx="22" fill="${skin}"/>`,
  long: skin => `<ellipse cx="60" cy="67" rx="25" ry="34" fill="${skin}"/>`
}

const FRINGE = 'M29 60 Q28 26 60 26 Q92 26 91 60 Q80 42 60 41 Q40 42 29 60Z'
const SIDE = 'M28 62 Q26 24 62 25 Q93 26 92 62 Q86 44 68 39 Q50 52 28 62Z'

// 얼굴 뒤에 그리는 머리
const hairBack = {
  bob: c => `<path d="M24 60 Q24 22 60 22 Q96 22 96 60 L96 86 Q96 94 88 94 L32 94 Q24 94 24 86Z" fill="${c}"/>`,
  long: c => `<path d="M23 60 Q23 20 60 20 Q97 20 97 60 L100 112 L20 112Z" fill="${c}"/>`,
  bun: c => `<circle cx="60" cy="17" r="12" fill="${c}"/>`
}

// 얼굴 위에 그리는 머리
const hairFront = {
  short: c => `<path d="${FRINGE}" fill="${c}"/>`,
  part: c => `<path d="${SIDE}" fill="${c}"/>`,
  spiky: c => `<path d="M29 60 L33 30 L43 42 L49 21 L60 39 L71 21 L77 42 L87 30 L91 60 Q60 38 29 60Z" fill="${c}"/>`,
  curly: c => [[31, 56], [36, 43], [47, 33], [60, 29], [73, 33], [84, 43], [89, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}"/>`).join(''),
  bob: c => `<path d="${FRINGE}" fill="${c}"/>`,
  long: c => `<path d="${SIDE}" fill="${c}"/>`,
  bun: c => `<path d="${FRINGE}" fill="${c}"/>`,
  cap: (c, top) => `<path d="M30 58 Q32 50 60 49 Q88 50 90 58 Q60 50 30 58Z" fill="${c}"/><path d="M28 52 Q28 20 60 20 Q92 20 92 52 Q60 44 28 52Z" fill="${top}"/><rect x="27" y="46" width="66" height="9" rx="4.5" fill="${INK}" opacity=".22"/><circle cx="60" cy="18" r="6" fill="${top}"/>`
}

const stroke = (d, width = 3) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const eyes = `<circle cx="48" cy="67" r="3.3" fill="${INK}"/><circle cx="72" cy="67" r="3.3" fill="${INK}"/>`
const blush = `<ellipse cx="42" cy="76" rx="6" ry="3.6" fill="#FF8F7A" opacity=".55"/><ellipse cx="78" cy="76" rx="6" ry="3.6" fill="#FF8F7A" opacity=".55"/>`

const expressions = {
  base: () => eyes + stroke('M53 80 Q60 85 67 80'),
  happy: () => stroke('M43 68 Q48 62 53 68') + stroke('M67 68 Q72 62 77 68') + blush
    + `<path d="M50 78 Q60 92 70 78Z" fill="${INK}"/><path d="M55 84 Q60 89 65 84Z" fill="#FF8F7A"/>`,
  sad: () => eyes + stroke('M42 60 L53 57', 2.6) + stroke('M67 57 L78 60', 2.6) + stroke('M53 85 Q60 79 67 85')
    + '<path d="M79 71 q4 6 0 9 q-4 -3 0 -9Z" fill="#7CC4F0"/>',
  angry: () => eyes + stroke('M42 56 L54 61', 3.2) + stroke('M66 61 L78 56', 3.2) + stroke('M53 85 Q60 80 67 85')
    + '<path d="M88 30 l6 -4 M90 36 l7 0 M86 26 l3 -6" stroke="#D9482B" stroke-width="3" stroke-linecap="round" fill="none"/>'
}

const extras = {
  glasses: () => `<circle cx="48" cy="67" r="8.5" fill="none" stroke="${INK}" stroke-width="2.2"/><circle cx="72" cy="67" r="8.5" fill="none" stroke="${INK}" stroke-width="2.2"/><path d="M56.5 67 H63.5" stroke="${INK}" stroke-width="2.2"/>`,
  freckles: () => [[43, 73], [47, 75], [73, 75], [77, 73]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#B5714C"/>`).join(''),
  none: () => ''
}

export function avatarSvg(spec, expression = 'base') {
  if (spec.design) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">${portrait(spec, expression)}</svg>`
  }
  const hair = hairFront[spec.hair] ? spec.hair : 'short'
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">',
    `<rect width="120" height="120" fill="${spec.bg}"/>`,
    hairBack[hair]?.(spec.hairColor) ?? '',
    `<path d="M18 122 Q20 97 60 97 Q100 97 102 122Z" fill="${spec.top}"/>`,
    `<rect x="52" y="88" width="16" height="14" rx="6" fill="${spec.skin}"/>`,
    (face[spec.face] ?? face.round)(spec.skin),
    hairFront[hair](spec.hairColor, spec.top),
    (extras[spec.extra] ?? extras.none)(),
    (expressions[expression] ?? expressions.base)(),
    '</svg>'
  ].join('')
}

// 호감도 변화에 맞는 표정
export const expressionFor = score => (score > 0 ? 'happy' : score === 0 ? 'base' : score <= -2 ? 'angry' : 'sad')
