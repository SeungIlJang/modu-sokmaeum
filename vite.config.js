import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 광고 설정(ads), 버전, 사이트 주소(homepage), OTA 설정(liveUpdate)은 package.json 한 곳에서 읽는다.
// 사이트 주소와 OTA 버전 부분은 시리즈 앱(modu-palja)의 vite 설정에서 가져왔다.
const { ads, version, homepage, liveUpdate } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
// 앱이 새 웹 번들을 받아 올 사이트 주소. 앱 안(https://localhost)에서도 이 주소의 ota/latest.json을 읽는다.
const siteUrl = (process.env.SITE_URL || homepage).replace(/\/?$/, '/')

function otaVersion() {
  let outDir
  return {
    name: 'ota-version',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir) },
    // 앱에 들어가는 파일 전체의 지문. 같은 소스면 같은 버전이라 새로 설치한 앱이 자기 자신을 다시 받지 않는다.
    closeBundle() {
      const shipped = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter(entry => entry.isFile())
        .map(entry => relative(outDir, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
        .filter(path => !/^ota\//.test(path) && path !== 'ota-version.json')
        .sort()
      const hash = createHash('sha256')
      for (const path of shipped) hash.update(path).update(readFileSync(join(outDir, path)))
      writeFileSync(join(outDir, 'ota-version.json'), JSON.stringify({ version: hash.digest('hex').slice(0, 16), nativeApi: liveUpdate.nativeApi, built: new Date().toISOString() }) + '\n')
    }
  }
}

export default defineConfig({
  base: './',
  define: { __ADS__: JSON.stringify(ads), __APP_VERSION__: JSON.stringify(version), __SITE_URL__: JSON.stringify(siteUrl) },
  plugins: [vue(), otaVersion()]
})
