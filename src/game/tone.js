// 유형별 말투. 공통 상황의 답장은 글자별로 한 벌만 쓰고, 여기서 유형의 말투를 덧입힌다.
// tone: { ending: { up, down }, emoji: { up, down }, length: 'short' | 'normal' | 'long', habit }
// - ending: 답장이 마침표로 끝날 때 그 마침표를 바꿔 쓴다. 점수가 0 이상이면 up, 음수면 down.
// - emoji: 답장 끝에 붙인다. 같은 기준으로 up/down. 빈 글자면 안 붙인다.
// - length: short는 첫 문장만 남긴다(단답). long은 말버릇을 매번 보여 준다. normal은 두 번에 한 번쯤.
// - habit: 말풍선 아래에 붙는 몸짓이나 버릇 한 줄.
// 덧입힌 결과가 어색한 문구는 데이터의 override 칸에 그 유형용 답장을 직접 쓴다(그때는 이 함수를 거치지 않는다).

// 마침표·물음표·느낌표에서만 문장을 나눈다. 말줄임표(…)는 문장 안의 쉼으로 본다.
const SENTENCE = /[^.!?]+[.!?]+/g

function hash(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0
  return h
}

export function styleReply(reply, tone, score, key = reply) {
  if (!tone) return { text: reply, habit: '' }
  const mood = score < 0 ? 'down' : 'up'
  let text = reply.trim()
  if (tone.length === 'short') {
    const sentences = text.match(SENTENCE)
    if (sentences?.length > 1) text = sentences[0].trim()
  }
  const ending = tone.ending?.[mood]
  if (ending !== undefined && /[^.]\.$/.test(text)) text = text.slice(0, -1) + ending
  const emoji = tone.emoji?.[mood]
  if (emoji) text += ` ${emoji}`
  const showHabit = tone.habit && (tone.length === 'long' || hash(key) % 2 === 0)
  return { text, habit: showHabit ? tone.habit : '' }
}
