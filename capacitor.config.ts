import type { CapacitorConfig } from '@capacitor/cli'

// 광고 플러그인(@capacitor-community/admob)은 AdMob 앱 ID가 없으면 앱이 켜지자마자 꺼진다.
// 개발 중에는 Google이 공개한 테스트용 앱 ID를 넣어 둔다(android/app/src/main/res/values/strings.xml의 admob_app_id).
// 배포 전에 그 값을 실제 앱 ID로 바꾸고, package.json의 ads.testing을 false로 바꾼 뒤 광고 단위 ID를 채운다.
const config: CapacitorConfig = {
  appId: 'com.moduseries.sokmaeum',
  appName: '모두의 속마음',
  webDir: 'dist',
  backgroundColor: '#FFF6F0',
  server: { androidScheme: 'https' },
  // iOS 1.0은 광고 없이 낸다(실제 AdMob 앱 ID·광고 단위가 아직 없다). AdMob 플러그인을 iOS 빌드에서 빼면
  // rewardedAd.js의 available()이 false가 되어, OTA로 어떤 번들이 와도 광고 없이 보상을 바로 준다.
  // iOS에 광고를 넣을 때는 이 목록을 지우고 Info.plist의 GADApplicationIdentifier를 실제 값으로 바꾼다.
  ios: { includePlugins: ['@capacitor/app', '@capacitor/filesystem', '@capacitor/share', '@capgo/capacitor-updater'] },
  plugins: {
    // OTA: 앱이 켜질 때 src/services/liveUpdate.js가 직접 새 번들을 확인한다(자동 업데이트 끔).
    // statsUrl을 비워야 플러그인이 기기 ID·버전을 Capgo 서버(plugin.capgo.app/stats)로 보내지 않는다.
    // "기록을 밖으로 보내지 않는다"는 안내가 이 설정에 기대고 있다.
    CapacitorUpdater: { autoUpdate: false, statsUrl: '' }
  }
}

export default config
