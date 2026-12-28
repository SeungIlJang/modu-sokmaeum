import { onMounted, ref } from 'vue'
import { rewardGate } from './rewardGate.js'

// 보상형 광고 뒤에 보상을 주는 화면용 묶음(되돌리기, 숨겨진 엔딩).
// - 웹이나 광고 플러그인이 없는 앱: 광고 없이 바로 준다.
// - 광고를 불러오지 못했거나 띄우지 못함: 사용자를 막지 않고 준다.
// - 광고를 중간에 닫음: 주지 않는다. 보상은 광고 SDK의 보상 콜백을 받았을 때만 인정한다(rewardedAd.js).
export function useReward() {
  const hasAds = ref(false)
  const adReady = ref(false)
  const busy = ref(false)
  const message = ref('')

  onMounted(async () => {
    hasAds.value = await rewardGate.hasAds()
    if (hasAds.value) adReady.value = await rewardGate.prepare()
  })

  async function earn(grant) {
    if (busy.value) return
    busy.value = true
    message.value = ''
    try {
      if (await rewardGate.unlock(adReady.value)) grant()
      else message.value = '광고를 끝까지 보면 받을 수 있어요. 다시 시도할 수 있어요.'
    } finally {
      busy.value = false
      // 같은 광고는 한 번만 보여 줄 수 있어 다음을 위해 새로 불러 둔다.
      if (hasAds.value) adReady.value = await rewardGate.prepare()
    }
  }

  return { hasAds, busy, message, earn }
}
