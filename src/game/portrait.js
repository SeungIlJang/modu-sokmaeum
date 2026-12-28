import {
  rect as r,
  oval as o,
  path as p,
  line as l,
  group as g,
  star,
  cream as C,
  red as R,
  plum as P,
  peach as B,
  gold as Y,
  ink as I,
  lilac as L,
} from './drawing.js'

const join = (items, draw) => items.map(draw).join('')
const pair = (draw) => join([-1, 1], draw)
const mint = '#76B6A5',
  coral = '#FD876C'
const styles = {
  istj: ['#334865', '#356052', 'side', 'bob'],
  isfj: ['#DE9B36', '#7FA68C', 'soft', 'long'],
  infj: ['#624569', '#AD8ACD', 'wave', 'low'],
  intj: ['#424052', '#424052', 'neat', 'sleek'],
  istp: ['#9395A5', '#737582', 'mess', 'pony'],
  isfp: ['#FFF2D9', '#F3A181', 'fluff', 'flow'],
  infp: ['#B399DD', '#B399DD', 'curl', 'bangs'],
  intp: ['#879056', '#879056', 'mess', 'bun'],
  estp: ['#E8553B', '#E8553B', 'crop', 'high'],
  esfp: ['#FFBE39', '#FFBE39', 'wave', 'flip'],
  enfp: ['#77BBE2', '#77BBE2', 'fluff', 'braid'],
  entp: ['#267D79', '#267D79', 'sweep', 'asym'],
  estj: ['#35456A', '#35456A', 'neat', 'knot'],
  esfj: ['#E88045', '#E88045', 'side', 'flip'],
  enfj: ['#DB614F', '#DB614F', 'soft', 'half'],
  entj: ['#553764', '#553764', 'sweep', 'high'],
}
function hair(style, c) {
  let back = o(60, 45, 33, 32, c)
  if (['long', 'flow', 'half', 'bangs', 'sleek', 'flip', 'bob'].includes(style)) {
    back += r(26, 42, 68, style === 'bob' ? 39 : style === 'sleek' ? 52 : 70, 10, c)
    if (['flow', 'flip', 'half'].includes(style))
      back += pair((k) => o(60 + 32 * k, 74, 10, 18, c) + o(60 + 30 * k, 56, 9, 15, c))
  }
  if (style === 'wave') back += pair((k) => o(60 + k * 29, 55, 7, 15, c))
  if (style === 'braid')
    back += pair(
      (k) =>
        join([0, 1, 2, 3], (i) => o(60 + k * (29 + i * 1.4), 68 + i * 10, 9 - i, 8, c)) +
        r(60 + k * 34 - 6, 99, 12, 5, 2, coral)
    )
  if (['low', 'knot', 'pony'].includes(style)) back += o(88, 73, 15, style === 'knot' ? 14 : 22, c)
  if (['high', 'pony', 'half'].includes(style))
    back += p('M70 26C105 -2 102 58 110 78Q86 78 85 42Z', c) + o(82, 23, 5, 6, coral)
  if (style === 'bun') back += o(63, 15, 16, 13, c) + r(51, 21, 26, 5, 2, Y)
  let front = p('M28 54Q20 16 57 12Q91 9 92 52Q82 47 76 29Q61 45 28 54', c)
  if (['long', 'sleek', 'knot', 'low', 'braid', 'half'].includes(style))
    front = p('M28 62Q18 13 60 13Q99 11 93 62Q84 52 81 43Q67 38 60 26Q55 39 38 44Q35 58 28 62', c)
  if (['bob', 'bangs', 'bun', 'soft'].includes(style))
    front = p('M28 58Q17 13 60 12Q101 12 92 58L83 39Q74 43 61 42L56 32L55 42H36Z', c)
  if (['neat', 'crop'].includes(style)) front = p('M29 57Q19 10 59 14Q100 12 91 57L82 37Q58 43 38 36Z', c)
  if (style === 'sweep')
    front = p('M29 54Q17 32 32 21L26 12Q44 16 61 9Q76 5 85 22Q100 22 91 54L80 33Q57 43 38 33Z', c)
  if (style === 'asym') front += p('M83 23Q67 39 25 58L31 39', c)
  if (style === 'mess')
    front += p(
      'M30 46L16 42L31 31L23 20L44 21L49 6L60 16L82 8L80 19L98 24L89 38L98 46L81 41L67 27L65 43L52 36L40 47Z',
      c
    )
  if (['curl', 'fluff', 'wave', 'flow', 'flip'].includes(style)) {
    const curly = style === 'curl'
    front = join(
      [
        [33, 39],
        [39, 28],
        [50, 22],
        [62, 21],
        [74, 22],
        [83, 30],
        [87, 41],
      ],
      ([x, y], i) => o(x, y, curly ? 10 : 13, curly ? 11 : 14, c)
    )
    front += curly
      ? join([37, 51, 65, 79], (x, i) => o(x, 38 - (i % 2) * 4, 10, 10, c))
      : o(style === 'fluff' ? 56 : 46, 33, 19, 10, c)
    if (style === 'wave') front += o(28, 53, 7, 11, c)
  }
  return [back, front + l('M40 27Q45 22 51 22', '#FFFFFF22', 4) + o(57, 21, 2, 2, '#FFFFFF22')]
}
function clothes(id, t, s, f) {
  let b = p('M13 124Q14 83 48 81H72Q106 83 107 124', t) + r(51, 72, 18, 18, 8, s)
  if (['istj', 'intj', 'entp', 'entj', 'esfj', 'estj', 'isfp'].includes(id)) {
    b += p('M44 82L60 109L76 82L69 80Q60 92 51 80', C)
    if (id === 'estj' || (id === 'istj' && !f)) b += p('M48 78L60 86L50 95L41 83M72 78L60 86L70 95L79 83', C)
    else b += p('M44 81L35 90L43 93L39 98L60 114M76 81L85 90L77 93L81 98L60 114', '#ffffff36')
  } else b += l('M48 83Q60 99 72 83', '#ffffff62', 4)
  if (id === 'infj' && !f) b += r(46, 77, 28, 14, 4, t)
  if (id === 'istp' || id === 'estp')
    b += p('M60 95Q20 90 34 76L60 86L86 76Q100 90 60 95', '#ffffff60') + l('M60 95V120', C, 2)
  if (id === 'estp') b += l('M33 87Q39 97 40 117', P, 10) + r(33, 95, 12, 8, 2, Y)
  return b
}
function accessory(id, s, t) {
  const held = (item, x = 79, y = 91, a = 10) =>
    g(`translate(${x} ${y}) rotate(${a})`, item + (id === 'istp' ? '' : o(13, 13, 7, 6, s)))
  const book = (c) => r(-14, -13, 28, 39, 3, c) + r(-11, -10, 25, 3, 1, C) + r(-10, -6, 2, 28, 1, '#ffffff60')
  switch (id) {
    case 'istj':
      return (
        held(book('#B87D55')) +
        l('M36 110L55 99', s, 10) +
        l('M42 101L47 111', I, 5) +
        o(44, 105, 5, 5, Y) +
        o(44, 105, 3.5, 3.5, C)
      )
    case 'isfj':
      return held(r(-10, -12, 20, 41, 5, mint) + r(-10, -15, 20, 9, 3, P) + r(-10, -4, 20, 3, 1, C), 76, 93, -8)
    case 'infj':
      return held(book('#CE7C55') + p('M3 -7H14V4', B), 71, 96, 12)
    case 'intj':
      return held(
        r(-19, -14, 38, 40, 4, I) +
          r(-16, -11, 32, 32, 2, '#8DB5BF') +
          l('M-10 4L0 -6M-8 10L5 -3', '#ffffff66', 3),
        69,
        95,
        9
      )
    case 'istp':
      return (
        held(
          r(-2, -28, 4, 27, 1, '#607382') +
            r(-3, -30, 6, 7, 1, P) +
            r(-6, -6, 12, 26, 4, coral) +
            r(-8, -7, 16, 5, 2, R),
          88,
          89,
          20
        ) + o(84, 101, 7, 7, s)
      )
    case 'isfp':
      return (
        l('M31 59Q28 90 54 109', C, 2) +
        o(31, 59, 4, 5, C) +
        o(79, 99, 8, 7, s) +
        p('M79 94Q66 91 70 79Q86 80 79 94', coral)
      )
    case 'infp':
      return (
        held(book('#7C548D') + r(15, -12, 4, 29, 1, Y) + p('M15 -12L17 -18L19 -12', I), 60, 97, -10) +
        l('M32 102L51 108M88 101L68 108', t, 12) +
        o(53, 108, 6, 5, s) +
        o(66, 108, 6, 5, s)
      )
    case 'intp':
      return g(
        'translate(8 12) scale(.91)',
        o(95, 21, 14, 17, C) + l('M88 16C89 6 105 9 101 18Q99 21 95 23V25', mint, 5) + o(95, 32, 3, 3, mint)
      )
    case 'esfp':
      return join([23, 17, 98, 102, 15, 91], (x, i) =>
        g(
          `translate(${x} ${[26, 59, 35, 56, 42, 19][i]}) rotate(${i * 51})`,
          r(-2, -4, 4, 8, 1, [coral, P, mint][i % 3])
        )
      )
    case 'enfp':
      return pair(
        (k) =>
          star(60 + k * 43, k > 0 ? 42 : 31, 9, Y) +
          star(60 + k * 44, k > 0 ? 59 : 51, 5, coral) +
          star(60 + k * 31, 18, 4, C)
      )
    case 'estj':
      return held(
        r(-16, -13, 32, 42, 3, '#AD674C') +
          r(-13, -10, 26, 36, 1, C) +
          r(-7, -16, 14, 7, 2, P) +
          join([0, 8, 16], (y) => l(`M-9 ${y}l2 2 4 -5`, mint, 2)),
        73,
        96
      )
    case 'esfj':
      return held(
        l('M-10 0Q-10 -30 10 -23Q16 -20 10 0', P, 3) +
          r(-16, -12, 14, 19, 2, Y) +
          r(1, -17, 14, 21, 1, mint) +
          r(-20, -5, 40, 33, 4, C),
        78,
        98,
        9
      )
    case 'enfj':
      return l('M85 110L97 47', P, 3) + p('M97 46L114 57L94 64', R) + o(87, 98, 7, 6, s)
    case 'entj':
      return held(book('#D79658') + r(6, -13, 3, 37, 1, R), 78, 94, -7)
    default:
      return ''
  }
}
export function portrait(spec, mood) {
  const [id, gender] = spec.design.split('-'),
    f = gender === 'f'
  const style = styles[id],
    t = style[+f],
    s = spec.skin
  const [back, front] = hair(style[f ? 3 : 2], spec.hairColor)
  const glasses = id === 'intj' || (id === 'estj' && f)
  const happy = mood === 'happy',
    sulk = mood === 'sad' || mood === 'angry'
  const eyes = pair((k) =>
    g(
      `translate(${60 + 12 * k} 55)`,
      (happy ? l('M-4 0Q0 -6 4 0', I, 2.9) : o(0, 0, 2.8, 3.4, I)) +
        (mood === 'angry'
          ? l('M' + -4 * k + ' -5L' + 5 * k + ' -11', I, 3)
          : sulk
          ? l(`M${-4 * k} -6L${4 * k} -9`, I, 2.4)
          : id === 'entp' && k === 1
          ? l('M-4 -9Q1 -14 5 -10', I, 2.2)
          : '') +
        o(6 * k, 8, 5, 3, happy ? '#FC917A' : '#EE806C70') +
        (glasses ? l('M-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', P, 1.6) : '')
    )
  )
  const mouth = l(
    happy
      ? 'M53 65Q60 74 67 65'
      : sulk
      ? 'M55 69Q60 64 65 69'
      : id === 'entp'
      ? 'M54 66Q62 69 67 63'
      : 'M55 66Q60 69 65 66',
    I,
    2.5
  )
  const head =
    pair((k) => o(60 + k * 28, 57, 6, 7, s)) +
    r(32, 22, 56, 58, spec.face === 'square' ? 19 : 26, s) +
    front +
    eyes +
    (glasses ? l('M57 54H63', P, 1.6) : '') +
    mouth
  const tilt = { isfp: -5, infp: 4, entp: -6, estp: 5, esfp: -4, intp: 5 }[id] || 0
  const body = g(`rotate(${tilt} 60 75)`, head)
  // Keep long hair behind the collar.
  return (
    o(60, 60, 60, 60, spec.bg) +
    g(`rotate(${tilt} 60 75)`, back) +
    clothes(id, t, s, f) +
    body +
    accessory(id, s, t)
  )
}
