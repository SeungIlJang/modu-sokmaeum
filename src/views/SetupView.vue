<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { book, saveProfile } from '../stores/book.js'

// 처음 실행 때(그리고 정보 화면에서 다시) 내 성별과 내 유형을 받는다.
// 내 성별은 캐릭터 선택에서 먼저 골라 둘 상대 모습을 정한다. 내 유형은 고른 유형과의 비교에 쓴다.
const router = useRouter()
const pairs = [
  { axis: 'EI', options: [{ letter: 'E', hint: '같이 있으면 충전' }, { letter: 'I', hint: '혼자 있으면 충전' }] },
  { axis: 'SN', options: [{ letter: 'S', hint: '사실과 경험' }, { letter: 'N', hint: '가능성과 상상' }] },
  { axis: 'TF', options: [{ letter: 'T', hint: '원인과 해결' }, { letter: 'F', hint: '마음과 공감' }] },
  { axis: 'JP', options: [{ letter: 'J', hint: '미리 정하기' }, { letter: 'P', hint: '열어 두기' }] }
]
const genderOptions = [{ id: 'm', label: '남자' }, { id: 'f', label: '여자' }]

const picked = reactive(Object.fromEntries(pairs.map((pair, i) => [pair.axis, book.myType?.[i] ?? null])))
const unknown = ref(book.setupDone && !book.myType)
const myGender = ref(book.myGender)
const myType = computed(() => (unknown.value ? null : pairs.map(pair => picked[pair.axis]).join('')))
const ready = computed(() => Boolean(myGender.value) && (unknown.value || pairs.every(pair => picked[pair.axis])))

function pick(axis, letter) {
  picked[axis] = letter
  unknown.value = false
}

const wasDone = book.setupDone, wasType = book.myType

function done() {
  saveProfile(myGender.value, myType.value)
  // 내 유형을 새로 정했거나 바꿨으면 그 유형 설명을 먼저 보여 준다. 모름을 골랐거나 그대로면 바로 돌아간다.
  if (myType.value && myType.value !== wasType) router.replace('/me/type')
  else if (wasDone) router.back()
  else router.replace('/')
}
</script>

<template>
  <section class="page with-dock setup">
    <header>
      <span class="eyebrow">{{ book.setupDone ? '내 설정' : '시작하기 전에' }}</span>
      <h1 class="page-title">{{ book.setupDone ? '나를 다시 알려 주세요' : '나를 알려 주세요' }}</h1>
      <p class="hint">{{ book.setupDone ? '잘못 골랐거나 달라졌다면 고쳐 주세요. 도감 기록은 그대로 남아요.' : '이 기기에만 저장돼요. 홈 맨 위에서 언제든 바꿀 수 있어요.' }}</p>
    </header>

    <h2 class="section-title">내 성별</h2>
    <div class="segmented two" role="radiogroup" aria-label="내 성별">
      <button v-for="option in genderOptions" :key="option.id" type="button" role="radio" :aria-checked="myGender === option.id" :class="{ on: myGender === option.id }" @click="myGender = option.id">{{ option.label }}</button>
    </div>

    <h2 class="section-title">내 유형</h2>
    <p class="hint">고른 상대와 내가 얼마나 닮았는지, 내 방식대로 하면 어떻게 되는지 견줘 드려요.</p>

    <div class="letter-pairs" :class="{ dim: unknown }">
      <div v-for="pair in pairs" :key="pair.axis" class="letter-pair" role="radiogroup" :aria-label="`${pair.options[0].letter} 또는 ${pair.options[1].letter}`">
        <button v-for="option in pair.options" :key="option.letter" type="button" role="radio" :aria-checked="picked[pair.axis] === option.letter && !unknown" :class="{ on: picked[pair.axis] === option.letter && !unknown }" @click="pick(pair.axis, option.letter)">
          <strong>{{ option.letter }}</strong>
          <small>{{ option.hint }}</small>
        </button>
      </div>
    </div>
    <p class="my-type" role="status">{{ unknown ? '내 유형 없이 시작해요' : ready ? `내 유형: ${myType}` : myGender ? '네 줄에서 하나씩 골라 주세요' : '성별과 유형을 골라 주세요' }}</p>
    <button class="button small skip" type="button" :class="{ on: unknown }" :aria-pressed="unknown" @click="unknown = !unknown">내 유형을 잘 모르겠어요</button>

    <p class="hint">상대는 유형을 고른 다음 남자 모습과 여자 모습 중에서 골라요. 모습에 따라 반응이 조금 달라져요.</p>

    <div class="dock">
      <button v-if="book.setupDone" class="button" type="button" @click="router.back()">취소</button>
      <button class="button primary" type="button" :disabled="!ready" @click="done">{{ book.setupDone ? '저장' : '시작하기' }}</button>
    </div>
  </section>
</template>
