// 공유용 엔딩 카드(1080×1350). 시리즈 앱(modu-palja) shareCard.js의 그리기 방식(캔버스, 둥근 상자, 파일 만들기)을 따랐다.
// 카드에는 유형의 네 글자, 엔딩 한 줄, 호감도, 컨디션, 앱 이름만 들어간다.
import { avatarSvg } from '../game/avatar.js'

const SANS = "'Pretendard','Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif"
const COLORS = { paper: '#FFF6F0', surface: '#FFFFFF', ink: '#2A2230', muted: '#6F6576', accent: '#C83E23', track: '#F3DDD2', inner: '#3A2A4D', innerInk: '#F7EEFF' }

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath()
  context.moveTo(x + radius, y)
  context.arcTo(x + width, y, x + width, y + height, radius)
  context.arcTo(x + width, y + height, x, y + height, radius)
  context.arcTo(x, y + height, x, y, radius)
  context.arcTo(x, y, x + width, y, radius)
  context.closePath()
}

// 띄어쓰기 단위로 줄을 나눈다.
function wrapLines(context, text, maxWidth) {
  const lines = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && context.measureText(next).width > maxWidth) { lines.push(line); line = word } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('캐릭터 그림을 불러오지 못했습니다.'))
    image.src = src
  })
}

// card: { typeId, lookName, nickname, avatar, expression, ending, affinity, gradeLabel, conditionLabel, conditionName, earlyLine }
export async function drawEndingCard(card) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const c = canvas.getContext('2d')
  c.fillStyle = COLORS.paper
  c.fillRect(0, 0, 1080, 1350)
  roundedRect(c, 48, 48, 984, 1254, 56)
  c.fillStyle = COLORS.surface
  c.fill()
  c.strokeStyle = COLORS.track
  c.lineWidth = 4
  c.stroke()
  c.textAlign = 'center'
  c.textBaseline = 'middle'

  // 캐릭터(둥글게 잘라 그린다)
  const avatar = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(avatarSvg(card.avatar, card.expression).replace('width="120" height="120"', 'width="480" height="480"'))}`)
  c.save()
  c.beginPath()
  c.arc(540, 270, 150, 0, Math.PI * 2)
  c.clip()
  c.drawImage(avatar, 390, 120, 300, 300)
  c.restore()
  c.beginPath()
  c.arc(540, 270, 150, 0, Math.PI * 2)
  c.strokeStyle = COLORS.accent
  c.lineWidth = 8
  c.stroke()

  c.fillStyle = COLORS.muted
  c.font = `600 36px ${SANS}`
  c.fillText(`${card.lookName} · ${card.nickname}`, 540, 466)
  c.fillStyle = COLORS.ink
  c.font = `800 80px ${SANS}`
  c.fillText(`${card.typeId}와의 하루`, 540, 548)

  // 엔딩 한 줄(속마음 말풍선 색)
  c.font = `800 54px ${SANS}`
  const lines = wrapLines(c, card.ending, 780).slice(0, 3)
  const boxTop = 612
  const boxHeight = 96 + lines.length * 70
  roundedRect(c, 110, boxTop, 860, boxHeight, 44)
  c.fillStyle = COLORS.inner
  c.fill()
  c.fillStyle = COLORS.innerInk
  lines.forEach((line, i) => c.fillText(line, 540, boxTop + boxHeight / 2 + (i - (lines.length - 1) / 2) * 70))

  // 호감도
  const barY = boxTop + boxHeight + 72
  c.textAlign = 'left'
  c.fillStyle = COLORS.ink
  c.font = `700 40px ${SANS}`
  c.fillText(`호감도 ${card.affinity}`, 130, barY)
  c.textAlign = 'right'
  c.fillStyle = COLORS.accent
  c.fillText(card.gradeLabel, 950, barY)
  roundedRect(c, 130, barY + 36, 820, 30, 15)
  c.fillStyle = COLORS.track
  c.fill()
  if (card.affinity > 0) {
    roundedRect(c, 130, barY + 36, Math.max(30, 820 * card.affinity / 100), 30, 15)
    c.fillStyle = COLORS.accent
    c.fill()
  }

  c.textAlign = 'center'
  c.fillStyle = COLORS.muted
  c.font = `600 36px ${SANS}`
  c.fillText(`${card.conditionLabel ?? '오늘의 컨디션'} · ${card.conditionName}`, 540, barY + 124)
  if (card.earlyLine) c.fillText(card.earlyLine, 540, barY + 172)

  c.fillStyle = COLORS.accent
  c.font = `800 40px ${SANS}`
  c.fillText('모두의 속마음', 540, 1222)
  c.fillStyle = COLORS.muted
  c.font = `500 30px ${SANS}`
  c.fillText('16유형과 하루', 540, 1266)
  return canvas
}

export async function endingCardFile(card) {
  const canvas = await drawEndingCard(card)
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
  return new File([blob], 'sokmaeum-ending.png', { type: 'image/png' })
}
