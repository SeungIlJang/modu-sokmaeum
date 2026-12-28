# 데이터 형식

문구와 숫자는 전부 `src/data`의 JSON에 있다. 코드에는 문구와 숫자를 직접 쓰지 않는다.
고친 뒤에는 `npm run validate`로 확인한다.

## types.json — 유형 16개

```json
{
  "id": "ISTJ",
  "nickname": "걸어 다니는 달력",
  "annoying": "얄미운 점 한 줄",
  "lovable": "사랑스러운 점 한 줄",
  "tone": {
    "ending": { "up": ".", "down": "." },
    "emoji": { "up": "", "down": "" },
    "length": "short",
    "habit": "(시계를 본다)"
  },
  "looks": [
    { "name": "한결", "avatar": { "face": "square", "hair": "part", "skin": "#F6C7A0", "hairColor": "#2E2A33", "top": "#3D4A6B", "bg": "#DCE6F5", "extra": "glasses" } },
    { "name": "지안", "avatar": { "...": "..." } }
  ],
  "endings": { "s": "...", "a": "...", "b": "...", "c": "..." },
  "hiddenEnding": ["메모장 첫 줄", "둘째 줄", "셋째 줄", "넷째 줄"],
  "exclusive": ["x-istj-1", "x-istj-2"]
}
```

- `nickname`: 이 앱에서 직접 지은 별명.
- `profile`: 유형 설명서. `contact`(연락), `conflict`(다툴 때), `affection`(애정 표현), `money`(돈), `plans`(약속)에 한 줄씩.
- `annoying`, `lovable`: 캐릭터 선택 화면과 엔딩 화면에 항상 함께 나온다.
- `tone`: 공통 상황의 답장에 덧입히는 말투(`src/game/tone.js`).
  - `ending.up` / `ending.down`: 답장이 마침표로 끝날 때 그 마침표 자리에 쓰는 글자. 점수가 0 이상이면 `up`, 음수면 `down`. 빈 글자면 마침표를 뗀다.
  - `emoji.up` / `emoji.down`: 답장 끝에 붙이는 이모티콘. 빈 글자면 붙이지 않는다.
  - `length`: `short`는 첫 문장만 남긴다(단답). `normal`은 그대로. `long`은 그대로 두고 말버릇을 매번 보여 준다.
  - `habit`: 말풍선 아래에 작게 붙는 버릇 한 줄. `short`·`normal`은 두 번에 한 번쯤, `long`은 매번 나온다.
- `looks`: 모습 2종. 내용은 같고 그림과 이름만 다르다. 첫째는 남자 모습, 둘째는 여자 모습이다(성별 성향과 캐릭터 선택의 기본 모습이 이 순서를 쓴다).
  - `avatar.face`: `round` `soft` `square` `long`
  - `avatar.hair`: `short` `part` `spiky` `curly` `bob` `long` `bun` `cap`
  - `avatar.extra`: `none` `glasses` `freckles`
  - `skin`, `hairColor`, `top`(옷), `bg`(배경): 색 값. 표정 4종(기본·기쁨·시무룩·화남)은 코드가 그린다(`src/game/avatar.js`).
- `endings`: 등급(`s` `a` `b` `c`)별 엔딩 한 줄.
- `hiddenEnding`: "다음 날 아침, 상대의 메모장". 서너 줄.
- `exclusive`: 이 유형의 전용 상황 id 2개. `situations-exclusive.json`과 맞아야 한다.

## situations-common.json, situations-relationship.json — 공통 상황 20개씩 두 벌

묶음마다 시간대 5개 × 축 4개. 시간대마다 축별로 하나씩 있어야 한다. 형식은 두 파일이 같다.

- `situations-common.json`: 일상 장면. id는 `c-<시간대>-<축>`.
- `situations-relationship.json`: 연애 장면. id는 `r-<시간대>-<축>`. 상황마다 `topic`이 있다: `contact`(연락), `conflict`(다툼), `affection`(애정 표현), `money`(돈), `plans`(약속). 주제마다 4개씩, 네 축에 하나씩.

`src/game/data.js`가 두 벌을 합쳐 `common`으로 내보낸다. 묶음을 더 늘리려면 같은 형식의 파일을 만들어 `data.js`와 검증 스크립트의 `SETS`에 더한다.

```json
{
  "id": "c-morning-jp",
  "slot": "morning",
  "axis": "JP",
  "time": "오전 10:58",
  "text": "상황 글",
  "choices": [
    {
      "id": "c-morning-jp-a",
      "label": "선택지",
      "axis": "JP",
      "variants": {
        "J": { "reply": "겉으로 하는 말", "inner": "속마음", "score": -1 },
        "P": { "reply": "겉으로 하는 말", "inner": "속마음", "score": 2, "override": { "ENFP": "이 유형만 쓰는 답장" } }
      }
    }
  ]
}
```

- `slot`: `morning` `noon` `afternoon` `evening` `night`
- `axis`: `EI` `SN` `TF` `JP`. 상황의 `axis`는 하루를 짤 때 쓰고, 점수는 선택지의 `axis`로 계산한다(보통 같다).
- `time`: `오전 H:MM` 또는 `오후 H:MM`. 조기 종료 문구가 이 값을 읽는다.
- `variants`: 선택지 축의 두 글자 각각에 `reply`, `inner`, `score`(-2~+2 정수).
- `override`(선택): 말투를 덧입힌 결과가 어색한 유형만 답장을 직접 쓴다. 이때는 말투를 덧입히지 않는다.

## situations-exclusive.json — 전용 상황 96개 (유형마다 6개)

1~2번은 처음부터 나온다. 3~4번에는 `"stage": 2`, 5~6번에는 `"stage": 3`이 있고, 그 유형과의 관계 단계가 그 숫자 이상일 때 나온다.

유형마다 2개. 글자 변형이 없고 컨디션도 적용하지 않는다. 답장은 그 유형의 말투로 직접 쓴다.

```json
{
  "id": "x-istj-1",
  "type": "ISTJ",
  "slot": "noon",
  "time": "오후 12:05",
  "text": "상황 글",
  "choices": [
    { "id": "x-istj-1-a", "label": "선택지", "reply": "겉으로 하는 말", "inner": "속마음", "score": -1 }
  ]
}
```

## special-days.json — 특별한 날 3종

```json
{
  "id": "trip", "name": "여행 가는 날", "stage": 2,
  "intro": "오늘은 둘이 떠나는 1박 여행. 기차는 9시에 떠난다.",
  "situations": [ /* 시간대마다 하나씩 다섯 개. 형식은 공통 상황과 같다(id는 d-<날>-<시간대>). */ ]
}
```

- `stage`: 이 단계부터 고를 수 있다(2 이상).
- `intro`: 시작 화면에 나오는 한 줄.
- 장면마다 `axis`가 있고, 선택지의 `variants`에 그 축의 두 글자별 답장, 속마음, 점수를 쓴다.

## gender-traits.json — 성별 성향

```json
{
  "m": { "label": "남자 모습", "rules": [{ "tag": "praise", "name": "인정받고 싶은 마음", "score": 1, "inner": "덧붙는 속마음 한 줄" }] },
  "f": { "label": "여자 모습", "rules": [{ "tag": "notice", "name": "사소한 것의 힘", "score": 1, "inner": "..." }] }
}
```

선택지(공통·전용 모두)에 `"tags": ["praise"]`처럼 태그를 달면, 상대 모습의 규칙 중 태그가 맞는 것의 `score`(+1 또는 -1)가 더해지고 `inner`가 속마음 아래에 붙는다. 한 선택지가 한 성별의 규칙 둘에 걸리면 안 된다.

## conditions.json — 오늘의 컨디션 5종

```json
{ "id": "schedule", "name": "일정이 꽉 찬 날", "axis": "JP", "hints": ["힌트 1", "힌트 2", "힌트 3"] }
```

- `axis`: 점수를 2배로 만들 축. 평범한 날은 `null`.
- `hints`: 하루 시작 화면에 셋 중 하나가 나온다. 컨디션 이름을 직접 말하지 않게 쓴다.

## principles.json — 배운 원리

글자 8개(`E` `I` `S` `N` `T` `F` `J` `P`)마다 문장 3개의 배열. 앞에서부터 열린다.

## game-config.json — 숫자

| 키 | 뜻 |
|---|---|
| `startAffinity` | 시작 호감도 |
| `affinityPerPoint` | 점수 1점당 호감도 |
| `minAffinity`, `maxAffinity` | 호감도 범위 |
| `earlyEndAt` | 이 값 이하가 되면 하루가 끝남 |
| `conditionMultiplier` | 컨디션 축의 점수 배수 |
| `undoPerDay` | 하루에 쓸 수 있는 되돌리기 횟수 |
| `principlesPerLetter` | 글자당 원리 문장 수 |
| `principleUnlockScore` | 원리가 열리는 점수 |
| `revealDelayMs` | 답장 뒤 속마음이 나오기까지의 시간 |
| `grades` | 등급 구간(`id`, `min`, `label`) |
| `limits` | 글자 수 제한(검증 스크립트가 씀) |
| `balance` | 균형 기준(검증 스크립트가 씀) |

## 글자 수 제한 (`limits`)

| 대상 | 제한 |
|---|---|
| 상황 글 | 60자 (360px 화면에서 3줄 이내) |
| 선택지 | 20자 |
| 답장 | 40자 |
| 속마음 | 50자, 2문장 이내 |

## 관계 단계와 오늘의 도전 (`game-config.json`)

```json
"bond": {
  "gain": { "s": 4, "a": 3, "b": 2, "c": 1 },
  "stages": [ { "id": 1, "min": 0, "name": "알아 가는 사이" }, { "id": 2, "min": 6, "name": "편해진 사이" } ]
},
"daily": {
  "bondBonus": 3,
  "goals": [ { "id": "grade-s", "label": "천생연분(S)으로 끝내기" }, { "id": "high", "label": "호감도 90 이상으로 끝내기", "affinity": 90 } ]
}
```

- `bond.gain`: 하루가 끝났을 때 등급별로 받는 관계 점수.
- `bond.stages`: 단계. `id`는 1부터 차례대로, `min`은 그 단계가 되는 점수.
- `daily.goals`의 `id`는 `grade-s`, `no-minus`, `no-undo`, `high` 중 하나(판정은 `engine.js`의 `goalMet`).
- `types.json`의 유형마다 `bondLines`(네 줄): 2~5단계가 될 때 하는 한마디.

## 기기에 저장하는 것 (`localStorage`의 `sokmaeum.v1`)

- `types[유형]`: `best`, `grades`, `hidden`, `bond`(관계 점수), `days`(보낸 하루 수), `seen`(속마음을 본 선택지 id), `specials`(보낸 특별한 날 id)
- `daily`: `date`(마지막으로 도전에 성공한 날), `streak`(연속 일수), `wins`(성공한 날 수)
