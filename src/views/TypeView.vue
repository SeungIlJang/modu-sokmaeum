<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import Avatar from '../components/Avatar.vue'
import { nextBondStage, unlockedAt } from '../game/engine.js'
import { GENDERS, choiceTotal, compareWith, config, genderTraits, specialDays, typeById } from '../game/data.js'
import { book, defaultLook, seenCount, stageOf, typeRecord } from '../stores/book.js'
import { prepareDay } from '../stores/day.js'
import { withWa } from '../utils/korean.js'

const props = defineProps({ id: { type: String, required: true } })
const router = useRouter()
const type = computed(() => typeById(props.id))
const facets = [['contact', '연락'], ['conflict', '다툴 때'], ['affection', '애정 표현'], ['money', '돈'], ['plans', '약속']]
const lookIndex = ref(defaultLook())
const trait = computed(() => genderTraits[GENDERS[lookIndex.value]])
const compared = computed(() => (book.myType ? compareWith(book.myType, type.value.id, lookIndex.value) : null))

// 관계 단계: 지금 단계, 다음 단계까지 남은 점수, 막대 길이.
const record = computed(() => typeRecord(type.value.id))
const stage = computed(() => stageOf(type.value.id))
const next = computed(() => nextBondStage(record.value.bond, config))
const progress = computed(() => (next.value ? Math.round((record.value.bond - stage.value.min) / (next.value.min - stage.value.min) * 100) : 100))
const stageName = id => config.bond.stages.find(item => item.id === id).name

function start(special = null) {
  prepareDay(type.value.id, lookIndex.value, { special })
  router.push('/start')
}
</script>

<template>
  <section v-if="type" class="page with-dock">
    <router-link to="/" class="back">‹ 유형 다시 고르기</router-link>
    <header class="type-head">
      <span class="eyebrow">{{ type.id }}</span>
      <h1 class="page-title">{{ type.nickname }}</h1>
    </header>

    <div class="look-pick" role="radiogroup" aria-label="캐릭터 모습">
      <button v-for="(look, i) in type.looks" :key="look.name" class="look" :class="{ on: lookIndex === i }" type="button" role="radio" :aria-checked="lookIndex === i" @click="lookIndex = i">
        <Avatar :spec="look.avatar" :size="104" />
        <strong>{{ look.name }}</strong>
        <small>{{ genderTraits[GENDERS[i]].label }}</small>
      </button>
    </div>
    <section class="card trait-box">
      <span class="eyebrow">{{ trait.label }}의 성향</span>
      <ul>
        <li v-for="rule in trait.rules" :key="rule.tag"><b :class="rule.score > 0 ? 'up' : 'down'">{{ rule.score > 0 ? `+${rule.score}` : rule.score }}</b> {{ rule.name }}</li>
      </ul>
      <p class="hint">상황은 같지만, 모습에 따라 몇몇 선택의 점수와 속마음이 달라져요.</p>
    </section>

    <section class="card bond">
      <div class="bond-heading">
        <div><span class="eyebrow">우리 사이 · {{ stage.id }}단계</span>
          <strong>{{ stage.name }}</strong></div>
        <img :src="`./assets/stage-${stage.id}.png`" width="76" height="76" alt="" />
      </div>
      <div class="meter" role="img" :aria-label="`다음 단계까지 ${progress}%`"><i :style="{ width: `${progress}%` }" /></div>
      <p class="hint">{{ next ? `'${next.name}'까지 ${next.min - record.bond}점. 하루를 보내면 등급만큼 쌓여요.` : '가장 깊은 단계예요.' }} 지금까지 {{ record.days }}일.</p>
      <router-link :to="`/book/${type.id}`" class="button small">모은 속마음 {{ seenCount(type.id) }} / {{ choiceTotal(type.id) }}</router-link>
    </section>

    <section class="card special-days">
      <span class="eyebrow">특별한 날</span>
      <ul>
        <li v-for="special in specialDays" :key="special.id">
          <button type="button" class="special" :disabled="!unlockedAt(special, stage.id)" @click="start(special)">
            <strong>{{ special.name }}</strong>
            <small>{{ !unlockedAt(special, stage.id) ? `'${stageName(special.stage)}'부터 열려요` : record.specials.includes(special.id) ? '다녀옴 · 다시 가기' : '새로 열림 · 가 보기' }}</small>
          </button>
        </li>
      </ul>
      <p class="hint">특별한 날은 장면 다섯 개가 정해져 있고, 컨디션이 없어요.</p>
    </section>

    <dl class="traits card">
      <div><dt>얄미운 점</dt><dd>{{ type.annoying }}</dd></div>
      <div><dt>사랑스러운 점</dt><dd>{{ type.lovable }}</dd></div>
    </dl>

    <section class="card facets">
      <span class="eyebrow">{{ type.id }} 설명서</span>
      <dl>
        <div v-for="[key, label] in facets" :key="key"><dt>{{ label }}</dt><dd>{{ type.profile[key] }}</dd></div>
      </dl>
    </section>

    <section v-if="compared" class="compare card">
      <span class="eyebrow">나({{ book.myType }})와 견주면</span>
      <ul class="axis-row">
        <li v-for="item in compared.axes" :key="item.axis" :class="{ same: item.same }">
          <b>{{ item.mine }}</b><i>{{ item.same ? '=' : '≠' }}</i><b>{{ item.theirs }}</b>
        </li>
      </ul>
      <p>같은 글자 <b>{{ compared.same }}개</b> · 내 방식대로만 하면 호감도 <b>{{ compared.affinity }}</b></p>
      <p v-if="compared.same < 4" class="hint">글자가 다른 줄에서는 내가 듣고 싶은 말이 상대에게는 감점이 되기 쉬워요.</p>
      <p v-else class="hint">네 글자가 모두 같아요. 내가 듣고 싶은 말을 하면 대체로 통해요.</p>
    </section>

    <div class="dock">
      <button class="button primary" type="button" @click="start()">{{ withWa(type.looks[lookIndex].name) }} 하루 보내기</button>
    </div>
  </section>
</template>
