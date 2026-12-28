export const cream = '#FFF6F0',
  red = '#C83E23',
  plum = '#3A2A4D',
  peach = '#FCE0D6',
  gold = '#FFBD59',
  ink = '#2A2230',
  lilac = '#D9C2F5'
export const rect = (x, y, w, h, r, c) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
export const oval = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`
export const path = (d, c) => `<path d="${d}" fill="${c}"/>`
export const line = (d, c, w) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
export const group = (transform, body) => `<g transform="${transform}">${body}</g>`
export const star = (x, y, s, c) =>
  group(`translate(${x} ${y}) scale(${s})`, path('M0 -1Q.15 -.15 1 0Q.15 .15 0 1Q-.15 .15 -1 0Q-.15 -.15 0 -1', c))
export const heart = (x, y, s, c) =>
  group(
    `translate(${x} ${y}) scale(${s})`,
    path('M0 1C-.3 .75 -1 .3 -1 -.28C-1 -.96 -.3 -1 0 -.55C.3 -1 1 -.96 1 -.28C1 .3 .3 .75 0 1', c)
  )
