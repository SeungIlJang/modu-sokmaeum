<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import Avatar from '../components/Avatar.vue'
import { useReward } from '../services/useReward.js'
import { bondStage, myWayAffinity, nextBondStage } from '../game/engine.js'
import { config, exclusive, specialDays, traitRulesFor } from '../game/data.js'
import { book, openHidden, typeRecord } from '../stores/book.js'
import { currentGrade, currentLook, currentType, day } from '../stores/day.js'
import { isStoreApp } from '../utils/platform.js'
import { chooseShareMethod, isShareCancel } from '../utils/shareMethod.js'

const reward = useReward()
const type = currentType()
const look = currentLook()
const grade = currentGrade()
const ending = type.endings[grade.id]
const expression = { s: 'happy', a: 'happy', b: 'base', c: 'sad' }[grade.id]
const earlyLine = day.early ? `${day.endedAt}에 하루가 끝남` : ''
const hiddenOpen = computed(() => typeRecord(type.id).hidden)
const learned = [...new Set(day.learned)]
// 어떤 하루였는지: 평범한 날은 컨디션, 특별한 날은 그 이름.
const dayLabel = day.condition ? '오늘의 컨디션' : '특별한 날'
const dayName = day.condition?.name ?? day.special.name
// 관계 점수와 단계. 단계가 올랐으면 그 유형의 한마디와 새로 열린 것을 보여 준다.
const bond = day.outcome.bond
const stage = bondStage(bond.after, config)
const next = nextBondStage(bond.after, config)
const opened = bond.stageUp ? [
  ...(exclusive.some(item => item.type === type.id && item.stage === bond.stageUp.id) ? [`${type.id}만의 새 장면 ${exclusive.filter(item => item.type === type.id && item.stage === bond.stageUp.id).length}개`] : []),
  ...specialDays.filter(item => item.stage === bond.stageUp.id).map(item => `특별한 날 '${item.name}'`)
] : []
const challenge = day.outcome.challenge
// 오늘 나온 상황들을 내 유형답게만 골랐다면 어떻게 끝났을지(같은 점수의 선택지는 고르게 나눈 평균).
const myWay = book.myType ? Math.round(myWayAffinity(book.myType, type.id, day.situations, day.condition, config, traitRulesFor(day.lookIndex))) : null

// 공유: 이미지를 만들어 미리 보여 주고, 앱이면 기기 공유, 브라우저면 Web Share, 안 되면 저장(시리즈 앱과 같은 순서).
const inStoreApp = isStoreApp(window)
const shareText = `${type.id}와의 하루: "${ending}"\n모두의 속마음 - 16유형과 하루`
const preview = ref('')
const sharing = ref(false)
const status = ref('')
let file

async function makeCard() {
  if (sharing.value) return
  sharing.value = true
  status.value = ''
  try {
    const { endingCardFile } = await import('../utils/shareCard.js')
    file = await endingCardFile({
      typeId: type.id, lookName: look.name, nickname: type.nickname, avatar: look.avatar, expression,
      ending, affinity: day.affinity, gradeLabel: grade.label, conditionLabel: dayLabel, conditionName: dayName, earlyLine
    })
    if (preview.value) URL.revokeObjectURL(preview.value)
    preview.value = URL.createObjectURL(file)
  } catch {
    status.value = '이미지를 만들지 못했어요. 화면을 캡처해서 공유해 주세요.'
  } finally {
    sharing.value = false
  }
}

async function send() {
  if (sharing.value || !file) return
  sharing.value = true
  status.value = ''
  try {
    const method = chooseShareMethod({ inStoreApp, hasFile: true, canWebShareFile: Boolean(navigator.canShare?.({ files: [file] })) })
    if (method === 'native') await (await import('../services/nativeShare.js')).shareNative({ text: shareText, file })
    else if (method === 'web') await navigator.share({ files: [file], text: shareText })
    else {
      const link = document.createElement('a')
      link.href = preview.value
      link.download = file.name
      link.click()
      status.value = '엔딩 카드를 저장했어요.'
    }
  } catch (error) {
    if (!isShareCancel(error)) status.value = '공유하지 못했어요. 화면을 캡처해서 공유해 주세요.'
  } finally {
    sharing.value = false
  }
}

function closePreview() {
  URL.revokeObjectURL(preview.value)
  preview.value = ''
  status.value = ''
}

const unlockHidden = () => reward.earn(() => openHidden(type.id))
onBeforeUnmount(() => { if (preview.value) URL.revokeObjectURL(preview.value) })
</script>

<template>
  <section class="page ending">
    <article class="ending-card card">
      <Avatar :spec="look.avatar" :expression="expression" :size="128" />
      <span class="eyebrow">{{ look.name }} · {{ type.nickname }}</span>
      <h1>{{ type.id }}와의 하루</h1>
      <p class="ending-line">{{ ending }}</p>
      <div class="affinity">
        <span>호감도</span>
        <div class="bar"><i :style="{ width: `${day.affinity}%` }" /></div>
        <b>{{ day.affinity }}</b>
      </div>
      <p class="grade-line"><span class="grade-mark" :class="`grade-${grade.id}`">{{ grade.id.toUpperCase() }}</span> {{ grade.label }}</p>
      <p class="condition-line">{{ dayLabel }} · <b>{{ dayName }}</b></p>
      <p v-if="earlyLine" class="condition-line">{{ earlyLine }}</p>
    </article>

    <section v-if="challenge" class="card challenge-result" :class="{ met: challenge.met }">
      <span class="eyebrow">오늘의 도전</span>
      <p><b>{{ challenge.met ? '성공' : '아쉽게 실패' }}</b> · {{ day.challenge.goal.label }}</p>
      <p class="hint">{{ challenge.first ? `관계 점수를 ${config.daily.bondBonus}점 더 받았어요.` : challenge.met ? '오늘은 이미 성공해서 덤 점수는 없어요.' : '오늘 안에 몇 번이든 다시 할 수 있어요.' }}</p>
    </section>

    <section class="card bond-result" :class="{ up: bond.stageUp }">
      <span class="eyebrow">우리 사이 · {{ stage.id }}단계</span>
      <p><b>+{{ bond.gain }}</b> {{ stage.name }}<template v-if="next"> · '{{ next.name }}'까지 {{ next.min - bond.after }}점</template></p>
      <template v-if="bond.stageUp">
        <img class="stage-art" :src="`./assets/stage-${bond.stageUp.id}.png`" width="120" height="120" alt="" />
        <p class="stage-up">단계가 올랐어요 · {{ bond.stageUp.name }}</p>
        <p class="stage-line">{{ look.name }}: "{{ type.bondLines[bond.stageUp.id - 2] }}"</p>
        <ul v-if="opened.length" class="memo"><li v-for="line in opened" :key="line">{{ line }} 열림</li></ul>
      </template>
    </section>

    <dl class="traits card">
      <div><dt>얄미운 점</dt><dd>{{ type.annoying }}</dd></div>
      <div><dt>사랑스러운 점</dt><dd>{{ type.lovable }}</dd></div>
    </dl>

    <section v-if="myWay !== null" class="compare card">
      <span class="eyebrow">나({{ book.myType }})와 견주면</span>
      <p>오늘 하루를 내 방식대로만 골랐다면 호감도 <b>{{ myWay }}</b></p>
      <p class="hint">{{ day.affinity > myWay ? `실제로는 ${day.affinity}. 상대에게 맞춰 준 만큼 올랐어요.` : day.affinity < myWay ? `실제로는 ${day.affinity}. 평소 나답게 했으면 더 좋았을 하루예요.` : `실제로도 ${day.affinity}. 나답게 한 하루였어요.` }}</p>
    </section>

    <p v-if="learned.length" class="hint center">오늘 {{ learned.join(', ') }}의 원리를 배웠어요. <router-link to="/book" class="link">도감에서 보기</router-link></p>

    <div class="actions">
      <button class="button primary" type="button" :disabled="sharing" @click="makeCard">{{ sharing && !preview ? '카드 만드는 중…' : '엔딩 카드 공유' }}</button>
      <router-link :to="day.mode === 'daily' ? '/' : `/type/${type.id}`" class="button secondary">{{ day.mode === 'daily' ? '도전 다시 하기' : '다시 하기' }}</router-link>
    </div>

    <section class="hidden-ending card">
      <span class="eyebrow">숨겨진 엔딩</span>
      <h2>다음 날 아침, {{ type.id }}의 메모장</h2>
      <ul v-if="hiddenOpen" class="memo">
        <li v-for="line in type.hiddenEnding" :key="line">{{ line }}</li>
      </ul>
      <template v-else>
        <p class="hint">열면 도감에 저장돼서 다음에도 볼 수 있어요.</p>
        <button class="button secondary" type="button" :disabled="reward.busy.value" @click="unlockHidden">
          {{ reward.busy.value ? '여는 중…' : reward.hasAds.value ? '광고 보고 메모장 열기' : '메모장 열기' }}
        </button>
        <p v-if="reward.message.value" class="hint" role="status">{{ reward.message.value }}</p>
      </template>
    </section>

    <router-link to="/" class="button ghost">다른 유형 고르기</router-link>

    <div v-if="preview" class="sheet" role="dialog" aria-modal="true" aria-label="엔딩 카드 미리 보기">
      <div class="sheet-body">
        <img :src="preview" alt="공유할 엔딩 카드" class="card-preview">
        <p v-if="status" class="hint center" role="status">{{ status }}</p>
        <button class="button primary" type="button" :disabled="sharing" @click="send">{{ inStoreApp ? '공유하기' : '공유하거나 저장하기' }}</button>
        <button class="button ghost" type="button" @click="closePreview">닫기</button>
      </div>
    </div>
  </section>
</template>
