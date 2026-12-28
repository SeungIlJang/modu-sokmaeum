import { mkdirSync, readFileSync } from 'node:fs'
import { save } from './save-svg.mjs'
import './splash.mjs'
import {
  rect as r,
  oval as o,
  path as p,
  line as l,
  group as g,
  star,
  heart,
  cream as C,
  red as R,
  plum as P,
  peach as B,
  gold as Y,
  lilac as L,
} from '../src/game/drawing.js'
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const coral = '#FF8E70',
  rose = '#EBAB92',
  mauve = '#88769C',
  steam = '#ECA58C'
const out = 'public/assets/'
function mug(x, dir, c) {
  return g(
    `translate(${x} 303) scale(${dir} 1)`,
    l('M-54 -28C-126 -55 -120 39 -57 32', c, 19) +
      p('M-66 -57H66V12Q66 75 15 75H-15Q-66 75 -66 12Z', c) +
      o(0, -57, 66, 15, c) +
      o(0, -57, 56, 10, B) +
      o(0, -54, 51, 7, '#835043') +
      l('M-48 -21V6Q-48 21 -42 28', '#ffffff55', 8) +
      heart(4, 11, 17, C)
  )
}
for (let i = 1; i <= 5; i++) {
  const d = [0, 137, 121, 78, 65, 65][i]
  let vapor = ''
  if (i === 3) vapor = l('M173 214C131 141 243 179 214 98M339 214C381 141 269 179 298 98', steam, 17)
  if (i >= 4)
    vapor =
      l('M190 216Q182 196 218 183T256 145M322 216Q330 196 294 183T256 145', steam, 16) +
      (i === 4
        ? o(256, 123, 74, 33, steam) + o(245, 107, 41, 42, steam) + o(285, 111, 28, 28, steam)
        : heart(256, 108, 65, steam) + star(145, 122, 24, Y) + star(351, 75, 19, Y) + star(373, 151, 12, coral))
  const cookies =
    i === 2
      ? o(256, 380, 71, 16, L) +
        o(256, 372, 72, 14, B) +
        [232, 279, 252]
          .map((x, j) => {
            const y = j === 2 ? 344 : 361
            return (
              o(x, y + 5, 24, 12, '#B66842') +
              o(x, y, 24, 12, Y) +
              o(x - 10, y, 4, 3, P) +
              o(x + 6, y - 4, 3, 3, P) +
              o(x + 10, y + 4, 3, 3, P)
            )
          })
          .join('')
      : ''
  await save(
    out + 'stage-' + i,
    512,
    512,
    vapor + o(256, 375, d + 86, 18, '#AD819736') + mug(256 - d, 1, R) + mug(256 + d, -1, P) + cookies
  )
}
const cloud = (x, y, s) =>
  g(
    `translate(${x} ${y}) scale(${s})`,
    r(-100, -19, 200, 30, 15, C) + o(-35, -20, 33, 33, C) + o(12, -31, 44, 42, C) + o(53, -14, 26, 25, C)
  )
const hills =
  p('M0 295Q190 159 397 270T817 246T1200 226V420H0', rose) +
  p('M0 260Q169 200 420 298T822 290T1200 270V409H0', '#CA8991')
const birds = l('M609 121q16 -2 24 11q6 -18 23 -21M682 96q10 -1 16 7q5 -12 15 -13', P, 5)
function bag(x, y, w, h, c) {
  return g(
    `translate(${x} ${y})`,
    l('M-22 0V-52H22V0', P, 8) +
      r(-29, -60, 58, 15, 7, P) +
      [-1, 1].map((k) => o(k * w * 0.32, h, 10, 13, P)).join('') +
      r(-w / 2, 0, w, h, 22, c) +
      r(-w / 2, 0, w * 0.77, h, 22, '#FFFFFF20') +
      repeat(3, (j) => r(-w * 0.32 + j * w * 0.2, 24, 8, h - 48, 4, '#0000001c')) +
      g('rotate(-14)', r(6, 30, 30, 40, 6, Y) + o(21, 38, 4, 4, c))
  )
}
const platform =
  r(0, 0, 1200, 600, 0, B) +
  o(507, 182, 86, 86, '#FFF3BC') +
  cloud(277, 158, 0.89) +
  cloud(831, 137, 0.6) +
  hills +
  birds +
  r(0, 314, 1200, 88, 0, P) +
  repeat(16, (i) => r(i * 80, 329, 50, 40, 9, '#FFDDB2')) +
  r(0, 380, 1200, 220, 0, C) +
  r(0, 385, 1200, 15, 0, Y) +
  repeat(27, (i) => r(i * 46, 406, 32, 7, 3, rose)) +
  p('M0 0H918L840 49H0Z', P) +
  r(0, 48, 843, 12, 6, R) +
  l('M103 61V448M103 197L238 61', P, 32) +
  o(103, 448, 71, 10, B) +
  r(65, 412, 76, 36, 6, P) +
  l('M314 47V98', P, 10) +
  o(314, 136, 55, 55, R) +
  o(314, 136, 44, 44, C) +
  l('M314 110V136L334 146', P, 7) +
  o(950, 484, 206, 19, B) +
  bag(1012, 260, 150, 210, P) +
  bag(864, 315, 147, 158, R) +
  g('rotate(-9 864 314)', r(808, 290, 116, 36, 4, C) + r(890, 290, 11, 36, 0, coral) + o(826, 308, 7, 7, Y))
await save(out + 'trip', 1200, 600, platform)
const plate = (x) =>
  o(x, 456, 167, 43, rose) +
  o(x, 447, 167, 41, C) +
  o(x, 445, 125, 27, B) +
  o(x, 449, 120, 23, '#FFEEE6') +
  g(`translate(${x - 192} 412) rotate(23)`, r(0, 0, 10, 80, 5, P) + o(5, 0, 12, 19, P))
const dinner =
  r(0, 0, 1200, 600, 0, P) +
  o(386, 112, 55, 55, '#FFDF9D') +
  o(407, 92, 50, 50, P) +
  repeat(24, (i) => star(130 + i * 41, ((i * 83) % 170) + 19, 4 + (i % 7), C)) +
  repeat(17, (i) =>
    g(
      `translate(${i * 76} ${190 + ((i * 67) % 106)})`,
      r(0, 0, 78, 208, 6, i % 2 ? mauve : '#65547D') +
        repeat(6, (j) => r(14 + (j % 3) * 20, 20 + Math.floor(j / 3) * 33, 10, 17, 3, j % 3 ? Y : B))
    )
  ) +
  repeat(3, (i) => r(230 + i * 370, 0, 20, 390, 0, '#291F3B')) +
  p('M0 0H223Q207 187 101 245L159 413H0M1200 0H977Q993 187 1099 245L1041 413H1200', R) +
  r(0, 238, 117, 28, 12, Y) +
  r(1083, 238, 117, 28, 12, Y) +
  p('M0 364H1200V600H0', B) +
  p('M495 364H705L803 600H397', coral) +
  plate(285) +
  plate(943) +
  o(600, 382, 87, 16, R) +
  o(600, 373, 86, 15, Y) +
  r(568, 249, 64, 124, 8, C) +
  o(600, 249, 32, 8, '#FFCE94') +
  o(600, 205, 115, 115, '#FFB34C31') +
  p('M609 158Q607 177 620 195C649 246 557 246 581 198Z', Y) +
  o(600, 216, 10, 15, C) +
  r(747, 312, 113, 75, 7, R) +
  r(739, 297, 129, 23, 6, coral) +
  r(793, 298, 19, 89, 0, Y) +
  l('M802 295C710 286 764 225 802 295C841 231 895 284 802 295', Y, 10)
await save(out + 'anniv', 1200, 600, dinner)
const tree = (x, y, s, c) =>
  g(
    `translate(${x} ${y}) scale(${s})`,
    o(0, -260, 121, 177, c) +
      o(-81, -200, 87, 99, c) +
      o(73, -222, 92, 121, c) +
      l('M0 0V-310M0 -162L-79 -240M0 -215L57 -270', P, 16)
  )
const park =
  r(0, 0, 1200, 600, 0, '#E4DCEF') +
  o(800, 129, 81, 81, '#FFDA88') +
  cloud(937, 128, 1.15) +
  cloud(656, 165, 0.83) +
  p('M740 174L275 545H714L821 174M856 173L825 548H963', '#FFF6D890') +
  birds +
  repeat(14, (i) => o(i * 98, 354, 95, 62 + ((i * 47) % 77), i % 2 ? '#A5BBA7' : '#BCD0B0')) +
  r(0, 356, 1200, 244, 0, C) +
  tree(124, 433, 1.14, '#76988C') +
  tree(1100, 426, 1.06, '#759989') +
  tree(244, 389, 0.71, '#E7A16E') +
  o(600, 473, 341, 21, B) +
  repeat(2, (i) => l(`M${392 + i * 416} 469V252`, P, 19)) +
  repeat(3, (i) => r(324, 248 + i * 42, 552, 35, 9, '#C47751')) +
  r(303, 377, 594, 28, 10, '#935257') +
  r(303, 372, 594, 15, 7, '#EF9867') +
  [501, 698]
    .map((x, i) =>
      g(
        `translate(${x} 318)`,
        p('M-23 0H23L17 60H-17', C) + r(-21, 14, 42, 26, 2, i ? P : R) + r(-27, -5, 54, 9, 4, P)
      )
    )
    .join('') +
  [143, 963, 1054]
    .map((x, i) => o(x, 514 - i * 20, 117 - i * 11, 15, '#DADFE8') + o(x - 28, 510 - i * 20, 36, 3, C))
    .join('') +
  repeat(9, (i) =>
    g(
      `translate(${i < 5 ? 60 + i * 63 : 570 + i * 72} ${474 + ((i * 47) % 107)}) rotate(${i * 55})`,
      p('M-16 0Q0 -17 16 0Q0 17 -16 0', i % 2 ? R : Y)
    )
  ) +
  star(188, 510, 14, Y) +
  star(1007, 482, 15, Y)
await save(out + 'makeup', 1200, 600, park)

import { portrait } from '../src/game/portrait.js'
mkdirSync('assets/characters', { recursive: true })
const types = JSON.parse(readFileSync('src/data/types.json', 'utf8'))
for (const { looks } of types)
  for (const { avatar } of looks) {
    const clip = '<clipPath id="circle"><circle cx="60" cy="60" r="60"/></clipPath>'
    const faces = ['base', 'happy', 'sad']
      .map((mood, i) =>
        g(
          `translate(${512 * i} 0) scale(${512 / 120})`,
          '<g clip-path="url(#circle)">' + portrait(avatar, mood) + '</g>'
        )
      )
      .join('')
    await save('assets/characters/' + avatar.design, 1536, 512, clip + faces)
  }
