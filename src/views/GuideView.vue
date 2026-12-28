<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Avatar from '../components/Avatar.vue'
import { config, genderTraits, typeById } from '../game/data.js'
import { book, markIntroSeen } from '../stores/book.js'

// 처음 실행 때 한 번 보여 주는 사용법. 정보 화면에서 다시 볼 수 있다.
// 그림은 실제 화면과 같은 부품(말풍선, 호감도 막대, 선택지)으로 그린 보기다. 문구는 보기용으로 따로 썼다.
const router = useRouter()
// 정보 화면에서 다시 열었으면 정보 화면으로, 처음이면 내 설정으로 간다.
const fromInfo = useRoute().query.from === 'info'
const sample = typeById('INFP')
const steps = [
  { id: 'what', eyebrow: '모두의 속마음', title: '겉으로 하는 말과 속마음은 달라요' },
  { id: 'me', eyebrow: '1. 나를 알려 주기', title: '내 성별과 내 유형부터 정해요' },
  { id: 'partner', eyebrow: '2. 상대 고르기', title: '유형을 고르고, 모습을 골라요' },
  { id: 'day', eyebrow: '3. 하루 보내기', title: '상황 다섯 개, 선택은 셋 중 하나' },
  { id: 'affinity', eyebrow: '4. 호감도', title: '50에서 시작해 하루 끝에 등급이 나와요' },
  { id: 'grow', eyebrow: '5. 사이가 깊어지기', title: '하루가 쌓이면 새 장면이 열려요' },
  { id: 'extras', eyebrow: '6. 더 즐기기', title: '되돌리기, 숨겨진 엔딩, 도감' }
]
const index = ref(0)
const step = computed(() => steps[index.value])
const last = computed(() => index.value === steps.length - 1)
const grades = [...config.grades].sort((a, b) => b.min - a.min)

function finish() {
  markIntroSeen()
  router.replace(fromInfo ? '/info' : book.setupDone ? '/' : '/me')
}
function next() {
  if (last.value) return finish()
  index.value += 1
  window.scrollTo({ top: 0 })
}
function back() {
  index.value -= 1
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <section class="page with-dock guide-page">
    <header class="guide-head">
      <ol class="guide-dots" :aria-label="`사용법 ${index + 1} / ${steps.length}`">
        <li v-for="(item, i) in steps" :key="item.id" :class="{ done: i < index, now: i === index }" />
      </ol>
      <button v-if="!last" class="link" type="button" @click="finish">건너뛰기</button>
    </header>

    <span class="eyebrow">{{ step.eyebrow }}</span>
    <h1 class="page-title">{{ step.title }}</h1>

    <template v-if="step.id === 'what'">
      <p>16가지 성격유형 중 한 명을 애인으로 골라 <b>하루</b>를 보내는 놀이예요. 내가 한마디 고를 때마다 상대의 답장이 오고, 조금 뒤에 <b>속마음</b>이 공개돼요.</p>
      <div class="card guide-demo" aria-label="보기">
        <div class="bubble mine"><p>달이 예쁘네. 사진 보내 줘</p></div>
        <div class="bubble reply"><span class="tag">겉으로 하는 말</span><p>응, 찍어 볼게…!</p></div>
        <div class="bubble inner"><span class="tag">속마음</span><p>같은 달을 보고 싶어 한다. 오늘 잠은 다 잤다.</p></div>
      </div>
      <p class="hint">이 앱은 정식 성격유형 검사와 관련이 없는 놀이예요. 유형별 반응은 앱이 정한 놀이 규칙이고, 실제 사람을 유형으로 판단할 수는 없어요.</p>
    </template>

    <template v-else-if="step.id === 'me'">
      <p>시작하면 가장 먼저 <b>내 성별</b>과 <b>내 유형</b>을 물어봐요.</p>
      <ul class="guide-list">
        <li><b>내 성별</b>상대의 모습을 고를 때 어느 쪽을 먼저 보여 줄지 정해요. 점수에는 쓰이지 않아요.</li>
        <li><b>내 유형</b>네 쌍의 글자(E·I, S·N, T·F, J·P)에서 하나씩 골라요. 고른 상대와 글자가 몇 개 같은지, 내 방식대로만 하면 하루가 어떻게 끝나는지 견줘 드려요.</li>
        <li><b>잘 모르겠다면</b>'잘 모르겠어요'를 눌러도 돼요. 견주기만 빠지고 나머지는 똑같아요.</li>
      </ul>
      <p class="hint">이 기기에만 저장돼요. 잘못 골랐거나 달라지면 홈 맨 위의 '바꾸기'에서 언제든 바꿀 수 있어요. 유형을 정하면 그 유형이 어떤 사람인지 먼저 보여 드려요.</p>
    </template>

    <template v-else-if="step.id === 'partner'">
      <p>홈에서 16유형 중 한 명을 누르면 그 유형의 <b>남자 모습</b>과 <b>여자 모습</b>이 나와요. 하루를 같이 보낼 쪽을 골라요.</p>
      <div class="look-pick guide-looks" aria-label="보기">
        <div v-for="(look, i) in sample.looks" :key="look.name" class="look" :class="{ on: i === 0 }">
          <Avatar :spec="look.avatar" :size="72" />
          <strong>{{ look.name }}</strong>
          <small>{{ i === 0 ? '남자 모습' : '여자 모습' }}</small>
        </div>
      </div>
      <p>같은 유형이어도 모습에 따라 몇몇 선택의 점수와 속마음이 달라져요.</p>
      <div class="card trait-box">
        <h2>남자 모습의 성향</h2>
        <ul><li v-for="rule in genderTraits.m.rules" :key="rule.tag"><b :class="rule.score > 0 ? 'up' : 'down'">{{ rule.score > 0 ? `+${rule.score}` : rule.score }}</b>{{ rule.name }}</li></ul>
        <h2>여자 모습의 성향</h2>
        <ul><li v-for="rule in genderTraits.f.rules" :key="rule.tag"><b :class="rule.score > 0 ? 'up' : 'down'">{{ rule.score > 0 ? `+${rule.score}` : rule.score }}</b>{{ rule.name }}</li></ul>
      </div>
      <p class="hint">유형 화면에서 그 유형의 얄미운 점과 사랑스러운 점, 연락·다툼·애정 표현·돈·약속 설명서도 볼 수 있어요.</p>
    </template>

    <template v-else-if="step.id === 'day'">
      <p>하루는 <b>오전 → 낮 → 오후 → 저녁 → 밤</b> 순서로 흘러가요. 시간대마다 상황이 하나 나오고, 할 말 셋 중 하나를 골라요.</p>
      <div class="card guide-demo" aria-label="보기">
        <p class="narration">약속은 11시. 당신은 5분쯤 늦을 것 같다.</p>
        <div class="choices">
          <span class="choice">거의 다 왔어!</span>
          <span class="choice">미안, 11시 5분 도착</span>
          <span class="choice">연락 없이 뛴다</span>
        </div>
      </div>
      <ul class="guide-list">
        <li><b>정답은 유형마다 달라요</b>같은 말도 어떤 유형에게는 +2점, 다른 유형에게는 -2점이에요. 그 유형이 무엇을 좋아할지 떠올리며 골라요.</li>
        <li><b>답장 다음에 속마음</b>겉으로 하는 말이 먼저 오고, 조금 뒤에 속마음과 호감도 변화가 나와요.</li>
        <li><b>매번 다른 하루</b>상황, 선택지 순서, 상대의 컨디션이 할 때마다 바뀌어요. 그 유형에게만 나오는 전용 상황도 하루에 하나 있어요.</li>
      </ul>
    </template>

    <template v-else-if="step.id === 'affinity'">
      <div class="card guide-demo" aria-label="보기">
        <div class="affinity"><span>호감도</span><div class="bar"><i style="width:65%" /></div><b>65</b></div>
        <p class="delta up">호감도 <b>+10</b></p>
      </div>
      <ul class="guide-list">
        <li><b>점수</b>선택 하나는 -2점에서 +2점이고, 1점에 호감도가 {{ config.affinityPerPoint }}씩 움직여요. {{ config.startAffinity }}에서 시작해요.</li>
        <li><b>일찍 끝나는 하루</b>호감도가 {{ config.earlyEndAt }} 이하가 되면 그 시각에 하루가 끝나요.</li>
        <li><b>오늘의 컨디션</b>하루를 시작할 때 힌트 한 줄이 나와요. 컨디션에 따라 어떤 종류의 선택은 점수가 {{ config.conditionMultiplier }}배가 돼요. 컨디션 이름은 엔딩에서 알려 줘요.</li>
      </ul>
      <div class="card">
        <h2>하루가 끝나면</h2>
        <ul class="guide-grades">
          <li v-for="(grade, i) in grades" :key="grade.id">
            <span class="grade-mark" :class="`grade-${grade.id}`">{{ grade.id.toUpperCase() }}</span>
            <b>{{ grade.name }}</b>
            <small>{{ i === 0 ? `${grade.min} 이상` : `${grade.min}~${grades[i - 1].min - 1}` }}</small>
          </li>
        </ul>
        <p class="hint">유형마다 등급별 엔딩이 달라요. 엔딩 카드는 이미지로 공유할 수 있어요.</p>
      </div>
    </template>

    <template v-else-if="step.id === 'grow'">
      <ul class="guide-list">
        <li><b>우리 사이</b>하루가 끝날 때마다 등급만큼 관계 점수가 쌓여요. 점수가 모이면 '{{ config.bond.stages[0].name }}'에서 '{{ config.bond.stages[config.bond.stages.length - 1].name }}'까지 {{ config.bond.stages.length }}단계로 올라가요. 유형마다 따로 쌓여요.</li>
        <li><b>새로 열리는 것</b>단계가 오르면 그 유형만의 장면이 더 나오고, '여행 가는 날' 같은 특별한 날을 고를 수 있어요. 오를 때마다 상대가 한마디를 해요.</li>
        <li><b>오늘의 도전</b>홈 맨 위에 매일 새 도전이 하나 와요. 상대와 컨디션, 목표가 정해져 있고, 성공하면 관계 점수를 {{ config.daily.bondBonus }}점 더 받아요.</li>
        <li><b>속마음 모으기</b>고른 말마다 속마음이 도감에 모여요. 같은 장면에서 다른 말을 골라 보면 다른 속마음이 나와요.</li>
      </ul>
    </template>

    <template v-else>
      <ul class="guide-list">
        <li><b>되돌리기</b>방금 한 선택을 하루에 {{ config.undoPerDay }}번 다시 고를 수 있어요. 하루가 일찍 끝난 직후에도 쓸 수 있어요. 광고를 보면 열려요.</li>
        <li><b>숨겨진 엔딩</b>엔딩 화면에서 '다음 날 아침, 상대의 메모장'을 열 수 있어요. 광고를 보면 열리고, 한 번 열면 도감에 남아요.</li>
        <li><b>도감</b>유형별로 본 엔딩과 최고 등급, 모은 속마음이 쌓여요. +2점을 받을 때마다 그 글자가 좋아하는 것을 알려 주는 '원리'도 하나씩 열려요.</li>
        <li><b>내 방식 견주기</b>내 유형을 정해 두면 홈과 엔딩에서 '내 방식대로만 했다면'의 호감도를 보여 줘요.</li>
      </ul>
      <p class="hint">광고는 되돌리기와 숨겨진 엔딩에만 있어요. 광고를 불러오지 못하면 그냥 열어 드려요.</p>
      <p class="hint">기록은 이 기기 안에만 저장돼요. 이 사용법은 정보 화면에서 다시 볼 수 있어요.</p>
    </template>

    <div class="dock guide-dock">
      <button v-if="index > 0" class="button" type="button" @click="back">이전</button>
      <button class="button primary" type="button" @click="next">{{ last ? (fromInfo ? '닫기' : '시작하기') : '다음' }}</button>
    </div>
  </section>
</template>
