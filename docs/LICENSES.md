# 사용 자료와 라이선스

## 직접 만든 것

문구와 캐릭터는 모두 직접 제작했다.

- 상황, 선택지, 답장, 속마음, 엔딩, 숨겨진 엔딩, 원리, 컨디션 힌트, 유형 별명: 이 프로젝트에서 새로 썼다. 다른 곳의 유형 유머 글이나 검사 사이트의 유형 별명·설명을 옮기지 않았다.
- 캐릭터: 얼굴형·머리 모양·표정·색을 조합하는 SVG를 코드로 그렸다(`src/game/avatar.js`). 외부 그림, 아이콘 세트, 다른 서비스의 캐릭터나 색 체계를 쓰지 않았다.
- 앱 아이콘(`public/assets/app-mark.svg`), 공유 카드(`src/utils/shareCard.js`): 직접 그렸다.

## 글꼴

글꼴 파일을 앱에 넣지 않았다. 기기에 들어 있는 글꼴을 쓴다(Android는 기기 기본 한글 글꼴, iOS는 Apple SD Gothic Neo).

## 라이브러리

| 이름 | 출처 | 라이선스 | 사용 위치 |
|---|---|---|---|
| Vue 3 | https://github.com/vuejs/core | MIT | 화면 |
| vue-router | https://github.com/vuejs/router | MIT | 화면 이동 |
| Vite | https://github.com/vitejs/vite | MIT | 빌드. 앱에는 들어가지 않음 |
| @vitejs/plugin-vue | https://github.com/vitejs/vite-plugin-vue | MIT | 빌드. 앱에는 들어가지 않음 |
| Capacitor (@capacitor/core, android, ios, cli) | https://github.com/ionic-team/capacitor | MIT | 앱 셸 |
| @capacitor/app | https://github.com/ionic-team/capacitor-plugins | MIT | 앱 기본 동작 |
| @capacitor/share, @capacitor/filesystem | https://github.com/ionic-team/capacitor-plugins | MIT | 엔딩 카드 공유, 공유 이미지 임시 저장 |
| @capacitor-community/admob | https://github.com/capacitor-community/admob | MIT | 보상형 광고 |
| @capgo/capacitor-updater | https://github.com/Cap-go/capacitor-updater | MPL-2.0 | 앱의 웹 번들 업데이트(OTA). 수정 없이 사용. 통계 전송은 끔 |
| @capacitor/assets | https://github.com/ionic-team/capacitor-assets | MIT | 아이콘 생성 준비. 앱에는 들어가지 않음 |
| TypeScript | https://github.com/microsoft/TypeScript | Apache-2.0 | Capacitor 설정 파일(`capacitor.config.ts`) 읽기. 앱 코드는 JavaScript |

Google Mobile Ads SDK는 `@capacitor-community/admob`이 Android·iOS 빌드에 끌어온다. Google의 SDK 약관을 따른다.

## 시리즈 앱에서 가져온 코드

같은 저장소 묶음의 `modu-palja`에서 다음 파일을 가져와 이 앱에 맞게 고쳤다: `src/services/rewardGate.js`, `src/services/rewardedAd.js`, `src/services/nativeShare.js`, `src/utils/reward.js`, `src/utils/platform.js`, `src/utils/shareMethod.js`. 공유 카드의 그리기 방식도 그 앱을 따랐다.
