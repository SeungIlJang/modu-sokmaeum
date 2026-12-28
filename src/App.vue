<script setup>
import { useRoute } from 'vue-router'
import UpdateBanner from './components/UpdateBanner.vue'

const route = useRoute()
</script>

<template>
  <div class="app-shell" :class="{ bare: route.meta.bare }">
    <header v-if="!route.meta.bare" class="topbar">
      <router-link to="/" class="brand">
        <strong>모두의 속마음</strong>
        <small>16유형과 하루</small>
      </router-link>
    </header>
    <main>
      <UpdateBanner v-if="!route.meta.bare" />
      <router-view />
    </main>
    <nav v-if="route.meta.nav" class="bottom-nav" aria-label="주요 메뉴">
      <router-link to="/" exact-active-class="active"><span aria-hidden="true">♡</span>홈</router-link>
      <router-link to="/book" active-class="active"><span aria-hidden="true">▤</span>도감</router-link>
      <router-link to="/info" active-class="active"><span aria-hidden="true">ⓘ</span>정보</router-link>
    </nav>
  </div>
</template>
