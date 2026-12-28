# 모두의 속마음 - 16유형과 하루

16가지 성격유형 중 하나를 애인으로 골라 하루(상황 5개)를 보내는 선택형 모바일 놀이.
고르면 상대의 답장이 나오고, 이어서 속마음이 공개되며 호감도가 바뀐다. 하루가 끝나면 공유용 엔딩 카드가 나온다.
서버와 로그인이 없고 기기 안에서만 동작한다.

- 앱 ID: `com.moduseries.sokmaeum`
- Vue 3 + Vite + vue-router + Capacitor (Android, iOS). JavaScript만 쓴다.

## 실행

Node 22.12 이상이 필요하다.

```
npm install
npm run dev        # 브라우저에서 확인 (광고 없이 보상을 바로 준다)
npm test           # 규칙 테스트
npm run validate   # 문구·균형 검증
npm run build      # dist 만들기
npx cap sync android
cd android && ./gradlew assembleDebug
```

## 폴더

| 위치 | 내용 |
|---|---|
| `src/data` | 문구와 숫자 전부(JSON). 형식은 `docs/DATA_SHAPE.md` |
| `src/game` | 규칙(`engine.js`), 말투(`tone.js`), 캐릭터 그리기(`avatar.js`) |
| `src/stores` | 진행 중인 하루(`day.js`, 메모리), 도감(`book.js`, 기기 저장) |
| `src/services` | 보상형 광고(`rewardGate.js`, `rewardedAd.js`, `useReward.js`), 기기 공유(`nativeShare.js`) |
| `src/utils` | 공유 카드 그리기(`shareCard.js`) 등 |
| `src/views` | 화면 7개 |
| `scripts/validate-content.mjs` | 문구·균형 검증 |
| `docs` | 데이터 형식, 게임 규칙, 라이선스, 스토어 설명 초안 |

## 광고 ID를 넣는 곳

개발 중에는 Google의 테스트 광고만 나온다. 배포 전에 두 곳을 채운다.

1. `package.json`의 `ads`: `testing`을 `false`로 바꾸고 `android.rewarded`, `ios.rewarded`에 보상형 광고 단위 ID를 넣는다. 비워 두면 그 플랫폼은 광고 없이 보상을 준다.
2. AdMob 앱 ID: Android는 `android/app/src/main/res/values/strings.xml`의 `admob_app_id`(지금은 Google 테스트용 앱 ID). iOS는 `Info.plist`의 `GADApplicationIdentifier`.

## 표현 규칙

- 앱 이름, 화면, 문구, 공유 카드 어디에도 특정 검사의 이름을 쓰지 않는다. "16유형", "성격유형"으로 쓴다. `npm run validate`가 확인한다.
- 문구는 성별이 드러나지 않게 쓰고 호칭은 "자기"로 통일한다.
- 문구를 쓸 때의 기준은 `docs/GAME_RULES.md`와 `docs/DATA_SHAPE.md`를 본다.

## OTA 업데이트

스토어 심사를 다시 받지 않고 화면·문구·규칙(웹 번들)을 바꿀 수 있다. 시리즈 앱(modu-palja)과 같은 방식이다.

- 앱이 켜질 때 `package.json`의 `homepage` 주소에서 `ota/latest.json`을 읽는다. 지금 번들과 버전이 다르고 `liveUpdate.nativeApi`가 같으면 zip을 받아 SHA-256을 확인한 뒤 바꾼다(`src/services/liveUpdate.js`, `@capgo/capacitor-updater`, 자동 업데이트 끔).
- 홈·도감·정보 화면에 있으면 바로 적용하고, 하루를 보내는 중이면 다음 실행 때 적용한다. 실패해도 지금 번들이 그대로 돈다.
- 정보 화면 맨 아래에 지금 번들 버전과 업데이트 상태가 나온다.
- 배포: `main`에 올리면 `.github/workflows/deploy.yml`이 테스트·검증 후 GitHub Pages에 사이트와 `ota/`를 올린다. 손으로 할 때는 `npm run build` 뒤 `npm run ota:publish -- dist <사이트 폴더>`.
- 플러그인을 더하거나 빼는 등 네이티브 쪽이 바뀌면 `liveUpdate.nativeApi`를 올리고 스토어에 새 앱을 낸다. 숫자가 다른 번들은 받지 않는다.
- 플러그인의 통계 전송은 껐다(`capacitor.config.ts`의 `statsUrl: ''`). 업데이트 확인은 파일을 받아 오기만 하고 기록이나 기기 정보를 보내지 않는다.

직접 해야 하는 일: GitHub 저장소를 만들고 Pages를 켠다. 주소가 `https://seungiljang.github.io/modu-sokmaeum/`가 아니면 `package.json`의 `homepage`를 고친다. 그 전에는 앱이 "최신 버전 정보를 받지 못했습니다"라고만 표시하고 그대로 동작한다.

## 처음 사용법

처음 실행하면 사용법 일곱 장(`src/views/GuideView.vue`, `/guide`)을 보여 주고 이어서 내 성별과 내 유형을 받는다. 유형을 정하면 그 유형 설명(`src/views/MyTypeView.vue`, `/me/type`)을 보여 준 뒤 홈으로 간다. 건너뛸 수 있고, 정보 화면의 "사용법 자세히 보기"로 다시 볼 수 있다.
