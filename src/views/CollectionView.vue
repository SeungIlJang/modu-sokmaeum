<script setup>
import { computed } from 'vue'
import { resolveChoice, unlockedAt } from '../game/engine.js'
import { choiceTotal, config, scenesFor, typeById } from '../game/data.js'
import { styleReply } from '../game/tone.js'
import { seenCount, stageOf, typeRecord } from '../stores/book.js'

// 한 유형과 모은 속마음. 골라 본 말만 답장과 속마음이 보이고, 안 골라 본 말은 가려 둔다.
const props = defineProps({ id: { type: String, required: true } })
const type = computed(() => typeById(props.id))
const seen = computed(() => new Set(typeRecord(props.id).seen))
const stage = computed(() => stageOf(props.id))
const stageName = id => config.bond.stages.find(item => item.id === id).name

// 장면 하나를 화면에 보일 모양으로: 잠김 / 아직 못 만남 / 만남(선택지별로 본 것만 내용을 채운다).
function view(situation, groupStage) {
  const needs = situation.stage ?? groupStage ?? 1
  if (!unlockedAt({ stage: needs }, stage.value.id)) return { id: situation.id, state: 'locked', needs }
  const choices = situation.choices.map(choice => {
    if (!seen.value.has(choice.id)) return { id: choice.id, label: choice.label, seen: false }
    const result = resolveChoice(props.id, situation, choice, null, config)
    const reply = result.styled ? styleReply(result.reply, type.value.tone, result.score, choice.id).text : result.reply
    return { id: choice.id, label: choice.label, seen: true, reply, inner: result.inner, score: result.score }
  })
  if (!choices.some(choice => choice.seen)) return { id: situation.id, state: 'unmet' }
  return { id: situation.id, state: 'met', text: situation.text, choices }
}

const groups = computed(() => scenesFor(props.id).map(group => {
  const scenes = group.situations.map(item => view(item, group.stage))
  const total = group.situations.reduce((n, item) => n + item.choices.length, 0)
  const got = group.situations.reduce((n, item) => n + item.choices.filter(choice => seen.value.has(choice.id)).length, 0)
  return { id: group.id, name: group.name, scenes, total, got }
}))
const mark = score => (score > 0 ? `+${score}` : `${score}`)
</script>

<template>
  <section v-if="type" class="page collection">
    <router-link to="/book" class="back">‹ 도감</router-link>
    <header class="type-head">
      <span class="eyebrow">{{ type.id }} · {{ type.nickname }}</span>
      <h1 class="page-title">모은 속마음 {{ seenCount(type.id) }} / {{ choiceTotal(type.id) }}</h1>
      <p class="hint">골라 본 말만 답장과 속마음이 보여요. 점수는 컨디션이 없는 날 기준이에요.</p>
    </header>

    <details v-for="group in groups" :key="group.id" class="card scene-group">
      <summary><strong>{{ group.name }}</strong><span>{{ group.got }} / {{ group.total }}</span></summary>
      <ul class="scenes">
        <li v-for="scene in group.scenes" :key="scene.id" :class="scene.state">
          <p v-if="scene.state === 'locked'" class="locked">'{{ stageName(scene.needs) }}'부터 만날 수 있는 장면</p>
          <p v-else-if="scene.state === 'unmet'" class="locked">아직 못 만난 장면</p>
          <template v-else>
            <p class="scene-text">{{ scene.text }}</p>
            <ul class="lines">
              <li v-for="choice in scene.choices" :key="choice.id" :class="{ unseen: !choice.seen }">
                <span class="said">{{ choice.label }}</span>
                <template v-if="choice.seen">
                  <span class="got-reply">{{ choice.reply }}</span>
                  <span class="got-inner"><b :class="choice.score > 0 ? 'up' : choice.score < 0 ? 'down' : ''">{{ mark(choice.score) }}</b> {{ choice.inner }}</span>
                </template>
                <span v-else class="locked">아직 안 골라 본 말</span>
              </li>
            </ul>
          </template>
        </li>
      </ul>
    </details>

    <router-link :to="`/type/${type.id}`" class="button primary">{{ type.id }}와 하루 보내기</router-link>
  </section>
</template>
