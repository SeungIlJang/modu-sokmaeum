<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import Avatar from '../components/Avatar.vue'
import { useReward } from '../services/useReward.js'
import { myWayAffinity } from '../game/engine.js'
import { config, traitRulesFor } from '../game/data.js'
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
      ending, affinity: day.affinity, gradeLabel: grade.label, conditionName: day.condition.name, earlyLine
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
      <p class="condition-line">오늘의 컨디션 · <b>{{ day.condition.name }}</b></p>
      <p v-if="earlyLine" class="condition-line">{{ earlyLine }}</p>
    </article>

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
      <router-link :to="`/type/${type.id}`" class="button secondary">다시 하기</router-link>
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
