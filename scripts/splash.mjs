import { save } from './save-svg.mjs'
import { rect as r, oval as o, path as p, group as g, heart, cream as C, red as R, plum as P } from '../src/game/drawing.js'
// 스플래시 원본은 정사각 2732로 만든다(capacitor-assets가 이 크기에서 기기별 크기를 잘라 낸다).
// 그림은 1080x1920 기준 좌표로 그려 두었으므로, 가운데(540, 985)가 캔버스 한가운데에 오도록 옮기고 키운다.
const SIZE = 2732, SCALE = 1.6
const center = body => g(`translate(${SIZE / 2 - 540 * SCALE} ${SIZE / 2 - 985 * SCALE}) scale(${SCALE})`, body)
const coral = '#FF8E70'
for (const dark of [false, true]) {
  const front = dark ? coral : R
  await save(
    'assets/splash' + (dark ? '-dark' : ''),
    SIZE,
    SIZE,
    r(0, 0, SIZE, SIZE, 0, dark ? '#1C1820' : C) +
      center(
      o(604, 909, 91, 75, P) +
      o(551, 910, 53, 53, P) +
      o(663, 917, 48, 48, P) +
      o(673, 990, 15, 15, P) +
      o(690, 1020, 8, 8, P) +
      heart(609, 900, 30, C) +
      r(370, 933, 218, 136, 64, front) +
      p('M424 1056Q425 1076 408 1096Q403 1106 418 1103Q458 1099 479 1062', front)
      )
  )
}
