import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { applyTheme } from './stores/book.js'
import { loadVersion } from './stores/update.js'
import { isStoreApp } from './utils/platform.js'
import './styles/tokens.css'
import './styles/app.css'

applyTheme()
// 정보 화면이 지금 버전을 보여 준다. 앱에서는 OTA로 새 웹 번들을 받는다(시리즈 앱과 같은 방식).
const version = loadVersion()
if (isStoreApp(window)) {
  Promise.all([import('./services/liveUpdate.js'), version]).then(([{ startLiveUpdate }, own]) => startLiveUpdate(own)).catch(() => {})
}
createApp(App).use(router).mount('#app')
