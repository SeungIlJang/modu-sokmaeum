<script setup>
import { computed } from 'vue'
import { avatarSvg } from '../game/avatar.js'

// 조합식 캐릭터. spec과 표정으로 SVG를 만든다(src/game/avatar.js). 글자는 전부 이 앱의 데이터에서 온다.
const props = defineProps({
  spec: { type: Object, required: true },
  expression: { type: String, default: 'base' },
  size: { type: Number, default: 72 },
  label: { type: String, default: '' }
})
const svg = computed(() => avatarSvg(props.spec, props.expression))
</script>

<template>
  <span class="avatar" :style="{ width: `${size}px`, height: `${size}px` }" :role="label ? 'img' : undefined" :aria-label="label || undefined" :aria-hidden="label ? undefined : 'true'" v-html="svg" />
</template>
