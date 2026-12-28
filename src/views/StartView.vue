<script setup>
import Avatar from '../components/Avatar.vue'
import { currentLook, currentType, day } from '../stores/day.js'
</script>

<template>
  <section class="page with-dock start">
    <Avatar :spec="currentLook().avatar" :size="132" />
    <span class="eyebrow">{{ currentType().id }} · {{ currentLook().name }}</span>
    <h1 class="page-title">오늘의 컨디션</h1>
    <p class="hint-line card">{{ day.hint }}</p>
    <p class="hint center">어떤 날인지는 하루가 끝나면 알려 드려요.<br>상황 다섯 개, 선택은 세 개 중 하나예요.</p>
    <div class="dock">
      <router-link to="/play" replace class="button primary">하루 시작</router-link>
    </div>
  </section>
</template>
