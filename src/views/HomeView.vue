<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import Avatar from '../components/Avatar.vue'
import { compareWith, config, typeById, types } from '../game/data.js'
import { book, dailyDone, dailyStreak, defaultLook, stageOf, typeRecord } from '../stores/book.js'
import { prepareDay, todayChallenge } from '../stores/day.js'

const router = useRouter()
// 오늘의 도전: 날짜로 정해진 상대, 컨디션, 목표. 모습은 내 설정에 맞춘 기본 모습.
const challenge = todayChallenge()
const challengeType = typeById(challenge.typeId)
const challengeLook = computed(() => challengeType.looks[defaultLook()])
const done = computed(() => dailyDone(challenge.key))
const streak = computed(() => dailyStreak(challenge.key))

function startChallenge() {
  prepareDay(challenge.typeId, defaultLook(), { challenge })
  router.push('/start')
}
</script>

<template>
  <section class="page">
    <div class="me-bar">
      <span class="me-bar-label">나</span>
      <strong>{{ book.myGender === 'm' ? '남자' : '여자' }} · {{ book.myType ?? '유형 모름' }}</strong>
      <router-link v-if="book.myType" to="/me/type" class="me-bar-action">내 유형 보기</router-link>
      <router-link to="/me" class="me-bar-action" aria-label="내 성별과 유형 바꾸기">바꾸기 ›</router-link>
    </div>
    <section class="card daily" :class="{ done }">
      <span class="eyebrow">오늘의 도전<em v-if="streak"> · 연속 {{ streak }}일</em></span>
      <div class="daily-row">
        <Avatar :spec="challengeLook.avatar" :size="52" />
        <div>
          <strong>{{ challengeType.id }} {{ challengeLook.name }} · {{ challenge.condition.name }}</strong>
          <small>목표 · {{ challenge.goal.label }}</small>
        </div>
      </div>
      <button class="button small" :class="{ primary: !done }" type="button" @click="startChallenge">{{ done ? '오늘 성공! 다시 해 보기' : '도전하기' }}</button>
      <p class="hint">{{ done ? '내일 새 도전이 와요.' : `성공하면 그 유형과의 관계 점수를 ${config.daily.bondBonus}점 더 받아요. 하루에 한 번.` }}</p>
    </section>

    <h1 class="page-title">오늘은 누구와 하루를 보낼까요?</h1>
    <ul class="type-grid">
      <li v-for="type in types" :key="type.id">
        <router-link :to="`/type/${type.id}`" class="type-tile" :aria-label="`${type.id} ${type.nickname}`">
          <span class="duo"><Avatar v-for="look in type.looks" :key="look.name" :spec="look.avatar" :size="40" /></span>
          <strong>{{ type.id }}<em v-if="book.myType === type.id" class="me-mark">나</em></strong>
          <small v-if="book.myType" class="my-way">내 방식 {{ compareWith(book.myType, type.id, defaultLook()).affinity }}</small>
          <span class="tile-marks">
            <span class="stage-mark" :title="stageOf(type.id).name">♥{{ stageOf(type.id).id }}</span>
            <span class="grade-mark" :class="typeRecord(type.id).best ? `grade-${typeRecord(type.id).best}` : 'none'">{{ typeRecord(type.id).best ? typeRecord(type.id).best.toUpperCase() : '–' }}</span>
            <span class="hidden-mark" :class="{ open: typeRecord(type.id).hidden }" :title="typeRecord(type.id).hidden ? '숨겨진 엔딩 열림' : '숨겨진 엔딩 잠김'">{{ typeRecord(type.id).hidden ? '✦' : '✧' }}</span>
          </span>
        </router-link>
      </li>
    </ul>
    <p class="hint center">♥ 숫자는 관계 단계, 글자는 최고 등급, ✦는 숨겨진 엔딩을 연 유형이에요.<template v-if="book.myType"><br>'내 방식'은 {{ book.myType }}답게만 골랐을 때의 평균 호감도예요.</template></p>
  </section>
</template>
