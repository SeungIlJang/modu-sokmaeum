<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Avatar from '../components/Avatar.vue'
import { typeById } from '../game/data.js'
import { book, defaultLook } from '../stores/book.js'

// 내 유형을 고른 직후에 보여 주는 내 유형 설명. 홈의 내 설정 줄에서도 다시 볼 수 있다.
// 문구는 상대 유형을 소개할 때 쓰는 것과 같은 데이터(types.json)다.
const router = useRouter()
const type = computed(() => typeById(book.myType))
// 내 성별에 맞는 모습(상대 기본 모습의 반대쪽).
const look = computed(() => type.value.looks[defaultLook() === 0 ? 1 : 0])
const letters = {
  E: ['같이 있으면 충전', '사람들과 어울리며 힘을 얻어요.'], I: ['혼자 있으면 충전', '혼자만의 시간에 힘을 얻어요.'],
  S: ['사실과 경험', '눈앞의 사실과 겪어 본 일을 믿어요.'], N: ['가능성과 상상', '아직 없는 것, 그 너머의 뜻을 먼저 봐요.'],
  T: ['원인과 해결', '문제가 생기면 원인과 답부터 찾아요.'], F: ['마음과 공감', '문제가 생기면 마음부터 살펴요.'],
  J: ['미리 정하기', '정해 두어야 마음이 놓여요.'], P: ['열어 두기', '열려 있어야 숨이 쉬어져요.']
}
// 유형 문구는 상대를 소개하는 말투('당신')로 쓰여 있다. 내 설명으로 보여 줄 때는 '상대'로 바꿔 읽는다.
const mine = text => text.replaceAll('당신', '상대')
const facets = [['contact', '연락'], ['conflict', '다툴 때'], ['affection', '애정 표현'], ['money', '돈'], ['plans', '약속']]
</script>

<template>
  <section v-if="type" class="page with-dock my-type-page">
    <header class="type-head">
      <span class="eyebrow">내 유형 · {{ type.id }}</span>
      <h1 class="page-title">{{ type.nickname }}</h1>
    </header>
    <div class="my-type-avatar"><Avatar :spec="look.avatar" :size="112" /></div>

    <ul class="my-letters">
      <li v-for="letter in type.id" :key="letter" class="card">
        <strong>{{ letter }}</strong>
        <span><b>{{ letters[letter][0] }}</b>{{ letters[letter][1] }}</span>
      </li>
    </ul>

    <dl class="traits card">
      <div><dt>얄미운 점</dt><dd>{{ mine(type.annoying) }}</dd></div>
      <div><dt>사랑스러운 점</dt><dd>{{ mine(type.lovable) }}</dd></div>
    </dl>

    <section class="card facets">
      <span class="eyebrow">{{ type.id }} 설명서</span>
      <dl>
        <div v-for="[key, label] in facets" :key="key"><dt>{{ label }}</dt><dd>{{ mine(type.profile[key]) }}</dd></div>
      </dl>
    </section>

    <p class="hint">이 설명은 앱이 정한 놀이 규칙이에요. 실제 나와 다를 수 있어요. 홈의 '내 방식' 숫자는 {{ type.id }}답게만 골랐을 때 상대와 하루가 어떻게 끝나는지를 보여 줘요.</p>

    <div class="dock">
      <button class="button primary" type="button" @click="router.replace('/')">확인했어요</button>
    </div>
  </section>
</template>
