<script setup>
import Avatar from '../components/Avatar.vue'
import { compareWith, types } from '../game/data.js'
import { book, defaultLook, typeRecord } from '../stores/book.js'
</script>

<template>
  <section class="page">
    <router-link to="/me" class="me-bar" aria-label="내 성별과 유형 바꾸기">
      <span class="me-bar-label">나</span>
      <strong>{{ book.myGender === 'm' ? '남자' : '여자' }} · {{ book.myType ?? '유형 모름' }}</strong>
      <span class="me-bar-action">바꾸기 ›</span>
    </router-link>
    <h1 class="page-title">오늘은 누구와 하루를 보낼까요?</h1>
    <ul class="type-grid">
      <li v-for="type in types" :key="type.id">
        <router-link :to="`/type/${type.id}`" class="type-tile" :aria-label="`${type.id} ${type.nickname}`">
          <span class="duo"><Avatar v-for="look in type.looks" :key="look.name" :spec="look.avatar" :size="40" /></span>
          <strong>{{ type.id }}<em v-if="book.myType === type.id" class="me-mark">나</em></strong>
          <small v-if="book.myType" class="my-way">내 방식 {{ compareWith(book.myType, type.id, defaultLook()).affinity }}</small>
          <span class="tile-marks">
            <span class="grade-mark" :class="typeRecord(type.id).best ? `grade-${typeRecord(type.id).best}` : 'none'">{{ typeRecord(type.id).best ? typeRecord(type.id).best.toUpperCase() : '–' }}</span>
            <span class="hidden-mark" :class="{ open: typeRecord(type.id).hidden }" :title="typeRecord(type.id).hidden ? '숨겨진 엔딩 열림' : '숨겨진 엔딩 잠김'">{{ typeRecord(type.id).hidden ? '✦' : '✧' }}</span>
          </span>
        </router-link>
      </li>
    </ul>
    <p class="hint center">글자는 최고 등급, ✦는 숨겨진 엔딩을 연 유형이에요.<template v-if="book.myType"><br>'내 방식'은 {{ book.myType }}답게만 골랐을 때의 평균 호감도예요.</template></p>
  </section>
</template>
