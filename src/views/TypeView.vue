<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import Avatar from '../components/Avatar.vue'
import { GENDERS, compareWith, genderTraits, typeById } from '../game/data.js'
import { book, defaultLook } from '../stores/book.js'
import { prepareDay } from '../stores/day.js'
import { withWa } from '../utils/korean.js'

const props = defineProps({ id: { type: String, required: true } })
const router = useRouter()
const type = computed(() => typeById(props.id))
const facets = [['contact', '연락'], ['conflict', '다툴 때'], ['affection', '애정 표현'], ['money', '돈'], ['plans', '약속']]
const lookIndex = ref(defaultLook())
const trait = computed(() => genderTraits[GENDERS[lookIndex.value]])
const compared = computed(() => (book.myType ? compareWith(book.myType, type.value.id, lookIndex.value) : null))

function start() {
  prepareDay(type.value.id, lookIndex.value)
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
      <button class="button primary" type="button" @click="start">{{ withWa(type.looks[lookIndex].name) }} 하루 보내기</button>
    </div>
  </section>
</template>
