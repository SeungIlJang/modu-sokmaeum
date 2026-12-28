<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import Avatar from '../components/Avatar.vue'
import { expressionFor } from '../game/avatar.js'
import { SLOT_NAMES, endsEarly, spokenTime } from '../game/engine.js'
import { config } from '../game/data.js'
import { styleReply } from '../game/tone.js'
import { useReward } from '../services/useReward.js'
import { advance, choose, currentLook, currentSituation, currentType, day, undo, willEnd } from '../stores/day.js'

const router = useRouter()
const reward = useReward()
const situation = computed(currentSituation)
const type = computed(currentType)
const look = computed(currentLook)
// 'choose' → 'reply'(겉으로 하는 말) → 'inner'(속마음과 호감도 변화)
const stage = ref(day.picked ? 'inner' : 'choose')
const chat = ref(null)
let timer

const reply = computed(() => {
  if (!day.result) return null
  return day.result.styled
    ? styleReply(day.result.reply, type.value.tone, day.result.score, day.picked.id)
    : { text: day.result.reply, habit: '' }
})
const expression = computed(() => (stage.value === 'inner' && day.result ? expressionFor(day.result.score) : 'base'))
const early = computed(() => stage.value === 'inner' && endsEarly(day.affinity, config))
// 호감도 막대는 속마음이 공개될 때 움직인다(답장만 보고 결과를 미리 알 수 없게).
const shown = computed(() => (day.picked && stage.value !== 'inner' ? day.before : day.affinity))
const deltaText = computed(() => (day.result.delta > 0 ? `+${day.result.delta}` : `${day.result.delta}`))

const toBottom = () => nextTick(() => chat.value?.scrollTo({ top: chat.value.scrollHeight, behavior: 'smooth' }))

function pick(choice) {
  if (day.picked) return
  choose(choice)
  stage.value = 'reply'
  toBottom()
  timer = setTimeout(() => { stage.value = 'inner'; toBottom() }, config.revealDelayMs)
}

function next() {
  if (advance()) router.replace('/ending')
  else {
    stage.value = 'choose'
    nextTick(() => chat.value?.scrollTo({ top: 0 }))
  }
}

const undoLast = () => reward.earn(() => { if (undo()) stage.value = 'choose' })

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <section class="play">
    <header class="play-head">
      <div class="play-top">
        <span class="clock" :title="SLOT_NAMES[situation.slot]"><b>{{ situation.time }}</b></span>
        <ol class="steps" :aria-label="`상황 ${day.index + 1} / ${day.situations.length}`">
          <li v-for="(item, i) in day.situations" :key="item.id" :class="{ done: i < day.index, now: i === day.index }" />
        </ol>
        <router-link to="/" class="quit" aria-label="그만하고 홈으로">×</router-link>
      </div>
      <div class="affinity" role="img" :aria-label="`호감도 ${shown}`">
        <span>호감도</span>
        <div class="bar"><i :style="{ width: `${shown}%` }" :class="{ low: shown <= config.earlyEndAt + 10 }" /></div>
        <b>{{ shown }}</b>
      </div>
    </header>

    <div ref="chat" class="chat">
      <p class="narration">{{ situation.text }}</p>

      <div class="partner-row">
        <Avatar :spec="look.avatar" :expression="expression" :size="stage === 'choose' ? 96 : 56" :label="`${look.name} 표정`" />
        <span v-if="stage === 'choose'" class="partner-name">{{ look.name }} · {{ type.id }}</span>
      </div>

      <template v-if="day.picked">
        <div class="bubble mine"><p>{{ day.picked.label }}</p></div>

        <div class="bubble reply">
          <span class="tag">겉으로 하는 말</span>
          <p>{{ reply.text }}</p>
          <small v-if="reply.habit">{{ reply.habit }}</small>
        </div>

        <template v-if="stage === 'inner'">
          <div class="bubble inner">
            <span class="tag">속마음</span>
            <p>{{ day.result.inner }}</p>
            <p v-if="day.result.trait" class="trait-line"><b>{{ day.result.trait.score > 0 ? `+${day.result.trait.score}` : day.result.trait.score }} {{ day.result.trait.name }}</b> {{ day.result.trait.inner }}</p>
          </div>
          <p class="delta" :class="{ up: day.result.delta > 0, down: day.result.delta < 0 }" role="status">
            호감도 <b>{{ deltaText }}</b>
          </p>
          <p v-if="early" class="early card" role="status">호감도가 {{ config.earlyEndAt }} 이하가 됐어요. {{ spokenTime(situation.time) }}에 하루가 끝나요.</p>
        </template>
        <p v-else class="typing" aria-hidden="true"><i /><i /><i /></p>
      </template>
    </div>

    <footer class="play-foot">
      <div v-if="stage === 'choose'" class="choices">
        <button v-for="choice in situation.choices" :key="choice.id" class="choice" type="button" @click="pick(choice)">{{ choice.label }}</button>
      </div>
      <div v-else class="after">
        <p v-if="reward.message.value" class="hint center" role="status">{{ reward.message.value }}</p>
        <button class="button primary" type="button" :disabled="stage !== 'inner'" @click="next">{{ willEnd() ? '엔딩 보기' : '다음' }}</button>
        <button class="button ghost" type="button" :disabled="stage !== 'inner' || day.undoLeft < 1 || reward.busy.value" @click="undoLast">
          {{ day.undoLeft < 1 ? '되돌리기를 이미 썼어요' : reward.busy.value ? '여는 중…' : reward.hasAds.value ? '되돌리기 (광고 보기)' : '되돌리기 (하루 한 번)' }}
        </button>
      </div>
    </footer>
  </section>
</template>
