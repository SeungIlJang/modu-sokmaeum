<script setup>
import { ref } from 'vue'
import { book, resetBook, setTheme } from '../stores/book.js'
import VersionLine from '../components/VersionLine.vue'

const version = __APP_VERSION__
const privacyUrl = `${__SITE_URL__}privacy.html`
const themes = [{ id: 'system', label: '기기 설정' }, { id: 'light', label: '밝게' }, { id: 'dark', label: '어둡게' }]
const askReset = ref(false)
const licenses = [
  { name: 'Vue 3', license: 'MIT' },
  { name: 'vue-router', license: 'MIT' },
  { name: 'Vite', license: 'MIT' },
  { name: 'Capacitor', license: 'MIT' },
  { name: '@capacitor/share, @capacitor/filesystem, @capacitor/app', license: 'MIT' },
  { name: '@capacitor-community/admob', license: 'MIT' },
  { name: '@capgo/capacitor-updater', license: 'MPL-2.0' }
]

function reset() {
  resetBook()
  askReset.value = false
}
</script>

<template>
  <section class="page">
    <h1 class="page-title">정보</h1>

    <section class="card">
      <h2>놀이 안내</h2>
      <ol class="guide">
        <li>처음에 내 성별과 내 유형을 정해요.</li>
        <li>상대 유형 하나를 고르고, 남자 모습과 여자 모습 중 하나를 골라요.</li>
        <li>모습에 따라 몇몇 선택의 점수와 속마음이 달라져요.</li>
        <li>오전부터 밤까지 상황 다섯 개가 나와요. 상황마다 셋 중 하나를 골라요.</li>
        <li>고르면 상대의 답장이 오고, 조금 뒤에 속마음과 호감도 변화가 공개돼요.</li>
        <li>호감도는 50에서 시작해요. 20 이하가 되면 그 시각에 하루가 끝나요.</li>
        <li>되돌리기는 하루에 한 번, 방금 한 선택을 다시 고를 수 있어요.</li>
        <li>같은 유형도 다시 하면 상황과 컨디션이 달라져요.</li>
        <li>하루를 보낼수록 그 유형과의 사이가 깊어지고, 새 장면과 특별한 날이 열려요.</li>
        <li>홈의 '오늘의 도전'은 매일 바뀌어요. 고른 말의 속마음은 도감에 모여요.</li>
      </ol>
      <router-link to="/guide?from=info" class="button small">사용법 자세히 보기</router-link>
    </section>

    <section class="card">
      <h2>꼭 알아 두세요</h2>
      <p>이 앱은 정식 성격유형 검사와 관련이 없는 놀이입니다. 유형별 반응은 앱이 정한 놀이 규칙이며, 실제 사람을 유형으로 판단할 수 없습니다.</p>
      <p>성별에 따른 성향도 앱이 정한 놀이 규칙입니다. 실제 사람은 성별로 나뉘지 않습니다.</p>
      <p class="hint">기록은 이 기기 안에만 저장돼요. 광고를 보여 주는 도구 외에는 어떤 정보도 밖으로 보내지 않아요. 앱은 켜질 때 새 버전이 있는지 확인하고 있으면 받아 오는데, 이때도 내 기록이나 기기 정보는 보내지 않아요.</p>
      <a class="button small" :href="privacyUrl" target="_blank" rel="noopener">개인정보처리방침 보기</a>
    </section>

    <section class="card">
      <h2>내 설정</h2>
      <p>내 성별: <b>{{ { m: '남자', f: '여자' }[book.myGender] }}</b> · 내 유형: <b>{{ book.myType ?? '정하지 않음' }}</b></p>
      <router-link to="/me" class="button small">바꾸기</router-link>
    </section>

    <section class="card">
      <h2>화면</h2>
      <div class="segmented" role="radiogroup" aria-label="화면 밝기">
        <button v-for="theme in themes" :key="theme.id" type="button" role="radio" :aria-checked="book.theme === theme.id" :class="{ on: book.theme === theme.id }" @click="setTheme(theme.id)">{{ theme.label }}</button>
      </div>
    </section>

    <section class="card">
      <h2>라이선스</h2>
      <p class="hint">문구와 캐릭터는 모두 이 앱에서 직접 만들었어요. 글꼴은 기기에 들어 있는 글꼴을 써요.</p>
      <ul class="licenses">
        <li v-for="item in licenses" :key="item.name"><span>{{ item.name }}</span><b>{{ item.license }}</b></li>
      </ul>
    </section>

    <section class="card">
      <h2>도감 기록</h2>
      <button v-if="!askReset" class="button small" type="button" @click="askReset = true">도감 기록 지우기</button>
      <template v-else>
        <p class="hint">엔딩 기록, 숨겨진 엔딩, 배운 원리가 모두 지워져요.</p>
        <div class="row">
          <button class="button small danger" type="button" @click="reset">지우기</button>
          <button class="button small" type="button" @click="askReset = false">그만두기</button>
        </div>
      </template>
    </section>

    <p class="hint center">모두의 속마음 · 16유형과 하루 · 버전 {{ version }}</p>
    <VersionLine />
  </section>
</template>
