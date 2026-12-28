<script setup>
import Avatar from '../components/Avatar.vue'
import { currentLook, currentType, day } from '../stores/day.js'
</script>

<template>
  <section class="page with-dock start">
    <Avatar :spec="currentLook().avatar" :size="132" />
    <span class="eyebrow">{{ currentType().id }} · {{ currentLook().name }}</span>

    <template v-if="day.mode === 'special'">
      <h1 class="page-title">{{ day.special.name }}</h1>
      <img class="special-scene" :src="`./assets/${day.special.id}.png`" width="1200" height="600" alt="" />
      <p class="hint-line card">{{ day.hint }}</p>
      <p class="hint center">특별한 날에는 컨디션이 없어요.<br>장면 다섯 개, 선택은 세 개 중 하나예요.</p>
    </template>

    <template v-else-if="day.mode === 'daily'">
      <h1 class="page-title">오늘의 도전</h1>
      <p class="hint-line card">{{ day.hint }}</p>
      <dl class="challenge card">
        <div><dt>오늘의 컨디션</dt><dd>{{ day.condition.name }}</dd></div>
        <div><dt>목표</dt><dd>{{ day.challenge.goal.label }}</dd></div>
      </dl>
      <p class="hint center">도전에서는 컨디션을 미리 알려 드려요.<br>몇 번이든 다시 할 수 있어요.</p>
    </template>

    <template v-else>
      <h1 class="page-title">오늘의 컨디션</h1>
      <p class="hint-line card">{{ day.hint }}</p>
      <p class="hint center">어떤 날인지는 하루가 끝나면 알려 드려요.<br>상황 다섯 개, 선택은 세 개 중 하나예요.</p>
    </template>

    <div class="dock">
      <router-link to="/play" replace class="button primary">하루 시작</router-link>
    </div>
  </section>
</template>
