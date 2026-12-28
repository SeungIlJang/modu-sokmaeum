<script setup>
import Avatar from '../components/Avatar.vue'
import { LETTERS, config, principles, types } from '../game/data.js'
import { book, typeRecord } from '../stores/book.js'

const grades = [...config.grades].sort((a, b) => b.min - a.min)
const opened = letter => book.principles[letter] ?? 0
</script>

<template>
  <section class="page">
    <h1 class="page-title">도감</h1>

    <h2 class="section-title">배운 원리</h2>
    <p class="hint">어떤 글자에게 +2를 받을 때마다 그 글자의 원리가 하나씩 열려요.</p>
    <ul class="principles">
      <li v-for="letter in LETTERS" :key="letter" class="card">
        <strong class="letter">{{ letter }}</strong>
        <ol>
          <li v-for="(line, i) in principles[letter]" :key="i" :class="{ locked: i >= opened(letter) }">{{ i < opened(letter) ? line : '아직 모르는 원리' }}</li>
        </ol>
      </li>
    </ul>

    <h2 class="section-title">유형별 기록</h2>
    <ul class="book-types">
      <li v-for="type in types" :key="type.id" class="card">
        <details>
          <summary>
            <span class="duo"><Avatar v-for="look in type.looks" :key="look.name" :spec="look.avatar" :size="34" /></span>
            <span class="book-name"><strong>{{ type.id }}</strong><small>{{ type.nickname }}</small></span>
            <span class="book-marks">
              <span v-for="grade in grades" :key="grade.id" class="grade-mark" :class="typeRecord(type.id).grades.includes(grade.id) ? `grade-${grade.id}` : 'none'">{{ grade.id.toUpperCase() }}</span>
              <span class="hidden-mark" :class="{ open: typeRecord(type.id).hidden }">{{ typeRecord(type.id).hidden ? '✦' : '✧' }}</span>
            </span>
          </summary>
          <dl class="book-endings">
            <div v-for="grade in grades" :key="grade.id">
              <dt>{{ grade.label }}</dt>
              <dd :class="{ locked: !typeRecord(type.id).grades.includes(grade.id) }">{{ typeRecord(type.id).grades.includes(grade.id) ? type.endings[grade.id] : '아직 못 본 엔딩' }}</dd>
            </div>
            <div>
              <dt>숨겨진 엔딩 · 다음 날 아침의 메모장</dt>
              <dd v-if="typeRecord(type.id).hidden">
                <ul class="memo"><li v-for="line in type.hiddenEnding" :key="line">{{ line }}</li></ul>
              </dd>
              <dd v-else class="locked">엔딩 카드 아래에서 열 수 있어요</dd>
            </div>
          </dl>
          <router-link :to="`/type/${type.id}`" class="button small">{{ type.id }}와 하루 보내기</router-link>
        </details>
      </li>
    </ul>
  </section>
</template>
