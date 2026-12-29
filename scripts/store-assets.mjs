// 플레이 스토어 공통 이미지를 store/android/ 에 만든다: 512 아이콘, 1024x500 대표 이미지, 1080x2160 화면 캡처.
// 개발 서버(npm run dev)가 떠 있어야 하고, 이 PC에 Edge 나 Chrome 이 있어야 한다.
// 쓰는 법: SITE=http://localhost:5173/ node scripts/store-assets.mjs
// App Store(6.3형 1206x2622): OUT=store/ios-6.3 SHOT_W=402 SHOT_H=874 SITE=... node scripts/store-assets.mjs (화면 캡처만 만든다)
// 화면 캡처는 꾸민 그림이 아니라 앱을 실제로 눌러서 나온 화면이다(선택은 무작위, 좋은 등급이 나올 때까지 다시 한다).
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const SITE = process.env.SITE ?? 'http://localhost:5173/'
const TYPE = process.env.TYPE ?? 'ENFP'
const root = fileURLToPath(new URL('..', import.meta.url))
const out = process.env.OUT ? join(root, process.env.OUT) : join(root, 'store', 'android')
const EXTRAS = !process.env.OUT // 아이콘과 대표 이미지는 플레이 스토어용
const SHOT_W = Number(process.env.SHOT_W ?? 360), SHOT_H = Number(process.env.SHOT_H ?? 720)
mkdirSync(out, { recursive: true })

// 1. 아이콘: 앱 아이콘과 같은 정사각 그림(모서리는 스토어가 깎는다).
if (EXTRAS) await sharp(join(root, 'assets', 'icon-only.png')).resize(512, 512).flatten({ background: '#FFF6F0' }).png().toFile(join(out, 'icon-512.png'))
if (EXTRAS) console.log('icon-512.png')

// 2. 화면 없는 브라우저를 DevTools 프로토콜로 움직인다.
const exe = [process.env.BROWSER, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(path => path && existsSync(path))
if (!exe) throw new Error('Edge 나 Chrome 을 찾지 못했습니다')
const port = 9335
const proc = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'store-assets-'))}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
let target
for (let i = 0; i < 50 && !target; i++) {
  await wait(200)
  target = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).then(list => list.find(t => t.type === 'page')).catch(() => null)
}
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }))
let seq = 0
const pending = new Map()
ws.addEventListener('message', event => {
  const message = JSON.parse(event.data)
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id) }
})
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq
  pending.set(id, message => (message.error ? reject(new Error(`${method}: ${message.error.message}`)) : resolve(message.result)))
  ws.send(JSON.stringify({ id, method, params }))
})
const run = async expression => {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
  return result.value
}
const shoot = async (name, width = SHOT_W, height = SHOT_H, scale = 3) => {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: scale > 1 })
  await wait(700)
  const { data } = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(join(out, name), Buffer.from(data, 'base64'))
  console.log(name)
}
const go = async hash => { await run(`location.hash = ${JSON.stringify(hash)}; window.scrollTo(0, 0)`); await wait(700) }
// 글자가 들어 있는 버튼이나 링크를 누른다.
const click = async (selector, text = '') => {
  const ok = await run(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find(e => e.textContent.includes(${JSON.stringify(text)}) && !e.disabled); el?.click(); return Boolean(el) })()`)
  if (!ok) throw new Error(`누를 것을 찾지 못함: ${selector} ${text}`)
  await wait(500)
}
const startDay = async () => {
  await go(`#/type/${TYPE}`)
  await click('button.primary', '하루 보내기')
  await click('a.primary', '하루 시작')
}
// 선택지 하나를 무작위로 고르고 속마음이 나올 때까지 기다린다. 호감도 변화를 돌려준다.
const pickOne = async () => {
  for (let i = 0; i < 40 && !(await run(`document.querySelectorAll('.choice').length`)); i++) await wait(150)
  await run(`(() => { const list = document.querySelectorAll('.choice'); list[Math.floor(Math.random() * list.length)].click() })()`)
  for (let i = 0; i < 40; i++) {
    await wait(150)
    const delta = await run(`document.querySelector('.delta b')?.textContent ?? null`)
    if (delta !== null) return Number(delta)
  }
  throw new Error('속마음이 나오지 않음')
}

try {
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: SHOT_W, height: SHOT_H, deviceScaleFactor: 3, mobile: true })
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: 'light' }] })
  await send('Page.navigate', { url: SITE })
  await wait(2500)
  // 사용법과 내 설정을 마친 상태에서 시작한다(밝은 화면).
  await run(`localStorage.setItem('sokmaeum.v1', JSON.stringify({ seenIntro: true, setupDone: true, theme: 'light', myGender: 'f', myType: 'INFJ', types: {}, principles: [] })); location.reload()`)
  await wait(2500)

  // 좋은 등급의 엔딩이 나올 때까지 하루를 실제로 보낸다. 기록(관계 단계, 모은 속마음)도 이때 쌓인다.
  let grade = ''
  for (let tries = 0; tries < 30 && !['S', 'A'].includes(grade); tries++) {
    await startDay()
    while ((await run(`location.hash`)) === '#/play') {
      await pickOne()
      await click('.after .primary')
    }
    grade = await run(`document.querySelector('.grade-mark')?.textContent.trim() ?? ''`)
    console.log('하루', tries + 1, '등급', grade)
  }
  await go('#/ending')
  await shoot('phone-4-ending.png')

  await go('#/')
  await shoot('phone-1-home.png')

  await go(`#/type/${TYPE}`)
  await shoot('phone-2-type.png')

  await go(`#/book/${TYPE}`)
  await shoot('phone-5-collection.png')

  // 놀이 화면: 첫 상황에서 호감도가 오른 장면.
  for (let tries = 0; tries < 30; tries++) {
    await startDay()
    if ((await pickOne()) > 0) break
  }
  await wait(900)
  // 상황 글부터 보이게 대화를 맨 위로 올린다.
  await run(`document.querySelector('.chat').scrollTo({ top: 0, behavior: 'instant' })`)
  await shoot('phone-3-play.png')

  // 3. 대표 이미지: 앱 마크와 이름.
  if (EXTRAS) {
  const mark = await run(`fetch('./assets/app-mark.svg').then(r => r.text())`)
  await run(`(() => {
    document.head.innerHTML = '<style>html,body{margin:0}body{width:1024px;height:500px;display:flex;align-items:center;gap:52px;padding:0 80px;box-sizing:border-box;background:#FFF6F0;color:#2A2230;font-family:"Malgun Gothic","Apple SD Gothic Neo",sans-serif;overflow:hidden}svg{width:320px;height:320px;flex:none;border-radius:72px}h1{font-size:84px;margin:0 0 14px;letter-spacing:-.05em;font-weight:900;white-space:nowrap}h1 b{color:#C83E23}p{font-size:34px;margin:0;color:#6F6576;font-weight:700;line-height:1.4}</style>'
    document.body.innerHTML = ${JSON.stringify(mark.trim())} + '<div><h1>모두의 <b>속마음</b></h1><p>16유형과 하루<br>겉으로 하는 말, 속으로 하는 말</p></div>'
  })()`)
  await wait(600)
  await shoot('feature-graphic.png', 1024, 500, 1)
  }
} finally {
  ws.close()
  proc.kill()
}
