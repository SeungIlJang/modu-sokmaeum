// 이름 뒤에 '와'/'과'를 받침에 맞게 붙인다. 한글이 아니면 '와'.
export function withWa(word) {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  const hasFinal = code >= 0 && code <= 11171 && code % 28 !== 0
  return `${word}${hasFinal ? '과' : '와'}`
}
