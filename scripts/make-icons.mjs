// 앱 아이콘과 스플래시 원본(PNG)을 public/assets/app-mark.svg에서 만든다. `npm run icons`.
// 만든 뒤 `npx capacitor-assets generate --android`(또는 --ios)로 플랫폼별 크기를 만든다.
import { mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = fileURLToPath(new URL('..', import.meta.url))
const mark = readFileSync(`${root}public/assets/app-mark.svg`)
const BG = '#FFF6F0'
mkdirSync(`${root}assets`, { recursive: true })

// 아이콘: 1024 정사각형. 적응형 아이콘의 앞면은 가운데 66%만 보이므로 그림을 줄여 넣는다.
const foreground = await sharp(mark, { density: 300 }).resize(640, 640).png().toBuffer()
await sharp(mark, { density: 300 }).resize(1024, 1024).png().toFile(`${root}assets/icon-only.png`)
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: foreground, gravity: 'center' }]).png().toFile(`${root}assets/icon-foreground.png`)
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: BG } }).png().toFile(`${root}assets/icon-background.png`)

// 스플래시: 2732 정사각형 가운데에 그림
const splashMark = await sharp(mark, { density: 300 }).resize(720, 720).png().toBuffer()
for (const name of ['splash', 'splash-dark']) {
  await sharp({ create: { width: 2732, height: 2732, channels: 4, background: BG } })
    .composite([{ input: splashMark, gravity: 'center' }]).png().toFile(`${root}assets/${name}.png`)
}
console.log('assets/ 에 아이콘과 스플래시 원본을 만들었습니다.')
