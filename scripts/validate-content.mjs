// 문구와 규칙 검증. `npm run validate`로 돌린다. 오류가 있으면 종료 코드 1.
// 확인하는 것은 docs/GAME_RULES.md의 "검증" 절에 적혀 있다.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AXES, SLOTS, allLayouts, exploreDay } from '../src/game/engine.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const data = name => JSON.parse(readFileSync(join(root, 'src/data', `${name}.json`), 'utf8'))
const SETS = ['situations-common', 'situations-relationship']
const types = data('types'), common = SETS.flatMap(data), exclusive = data('situations-exclusive')
const conditions = data('conditions'), principles = data('principles'), config = data('game-config'), genderTraits = data('gender-traits')
const specialDays = data('special-days')
// 특별한 날의 장면은 공통 상황과 같은 형식이다(글자별 답장).
const specialScenes = specialDays.flatMap(day => day.situations ?? [])

const errors = [], warnings = [], notes = []
const error = message => errors.push(message)
const warn = message => warnings.push(message)
const filled = value => typeof value === 'string' && value.trim().length > 0
const validScore = score => Number.isInteger(score) && score >= -2 && score <= 2
const sentences = text => (text.match(/[.!?…]+/g) ?? []).length || 1

// 요청서에 예시로 받은 문구. 원문 그대로 넣기로 한 것이라 문장 수 제한에서 빼고 알림으로만 남긴다.
const GIVEN_AS_IS = new Set(['11시 1분. 연락이 없다. 사고인가, 그냥 늦는 건가.'])

// 1. 공통 상황: 묶음마다 시간대 5 × 축 4를 하나씩
for (const name of SETS) {
  const set = data(name)
  for (const slot of SLOTS) for (const axis of AXES) {
    const found = set.filter(item => item.slot === slot && item.axis === axis)
    if (found.length !== 1) error(`${name} ${slot}/${axis}: ${found.length}개 (1개여야 함)`)
  }
  if (set.length !== SLOTS.length * AXES.length) error(`${name}: ${set.length}개 (20개여야 함)`)
}
// 연애 장면 묶음은 주제(연락, 다툼, 애정 표현, 돈, 약속)마다 4개씩
const TOPICS = ['contact', 'conflict', 'affection', 'money', 'plans']
const topicUse = Object.fromEntries(TOPICS.map(topic => [topic, data('situations-relationship').filter(item => item.topic === topic).length]))
for (const topic of TOPICS) if (topicUse[topic] !== 4) error(`연애 장면 주제 ${topic}: ${topicUse[topic]}개 (4개여야 함)`)
for (const item of data('situations-relationship')) if (!TOPICS.includes(item.topic)) error(`${item.id}: topic이 잘못됨 (${item.topic})`)

// 2. 선택지
const ids = new Set()
const unique = id => { if (ids.has(id)) error(`id가 겹침: ${id}`); ids.add(id) }
function checkText(where, { text, label, reply, inner }) {
  const { limits } = config
  if (text !== undefined && text.length > limits.situationText) error(`${where}: 상황 글 ${text.length}자 (최대 ${limits.situationText})`)
  if (label !== undefined && label.length > limits.choiceLabel) error(`${where}: 선택지 ${label.length}자 (최대 ${limits.choiceLabel}) "${label}"`)
  if (reply !== undefined && reply.length > limits.reply) error(`${where}: 답장 ${reply.length}자 (최대 ${limits.reply}) "${reply}"`)
  if (inner !== undefined) {
    if (inner.length > limits.inner) error(`${where}: 속마음 ${inner.length}자 (최대 ${limits.inner}) "${inner}"`)
    if (sentences(inner) > limits.innerSentences) {
      if (GIVEN_AS_IS.has(inner)) notes.push(`${where}: 속마음 ${sentences(inner)}문장. 요청서 예시 원문이라 그대로 둠 "${inner}"`)
      else error(`${where}: 속마음 ${sentences(inner)}문장 (최대 ${limits.innerSentences}) "${inner}"`)
    }
  }
}

for (const situation of [...common, ...specialScenes]) {
  unique(situation.id)
  if (!filled(situation.text) || !filled(situation.time)) error(`${situation.id}: text 또는 time이 비어 있음`)
  checkText(situation.id, { text: situation.text })
  if (situation.choices?.length !== 3) error(`${situation.id}: 선택지 ${situation.choices?.length}개 (3개여야 함)`)
  for (const choice of situation.choices ?? []) {
    unique(choice.id)
    if (!filled(choice.label)) error(`${choice.id}: label이 비어 있음`)
    checkText(choice.id, { label: choice.label })
    if (!AXES.includes(choice.axis)) { error(`${choice.id}: axis가 잘못됨 (${choice.axis})`); continue }
    const scores = []
    for (const letter of choice.axis) {
      const variant = choice.variants?.[letter]
      if (!variant) { error(`${choice.id}: ${letter} 변형이 없음`); continue }
      if (!filled(variant.reply) || !filled(variant.inner)) error(`${choice.id}/${letter}: reply 또는 inner가 비어 있음`)
      if (!validScore(variant.score)) error(`${choice.id}/${letter}: 점수 ${variant.score} (-2~+2의 정수여야 함)`)
      checkText(`${choice.id}/${letter}`, { reply: variant.reply, inner: variant.inner })
      for (const [typeId, text] of Object.entries(variant.override ?? {})) {
        if (!types.some(type => type.id === typeId)) error(`${choice.id}/${letter}: override의 유형 ${typeId}가 없음`)
        checkText(`${choice.id}/${letter}/override ${typeId}`, { reply: text })
      }
      scores.push(variant.score)
    }
    if (scores.length === 2 && scores[0] === 2 && scores[1] === 2) error(`${choice.id}: 두 글자 모두 +2`)
  }
  // 각 글자가 이 상황에서 +2와 감점을 모두 받을 수 있어야 고를 맛이 난다.
  for (const letter of situation.axis) {
    const scores = situation.choices.filter(choice => choice.axis === situation.axis).map(choice => choice.variants?.[letter]?.score)
    if (!scores.includes(2)) warn(`${situation.id}: ${letter}에게 +2인 선택지가 없음`)
    if (!scores.some(score => score < 0)) warn(`${situation.id}: ${letter}에게 감점인 선택지가 없음`)
  }
}

for (const situation of exclusive) {
  unique(situation.id)
  if (!SLOTS.includes(situation.slot)) error(`${situation.id}: slot이 잘못됨 (${situation.slot})`)
  if (!filled(situation.text) || !filled(situation.time)) error(`${situation.id}: text 또는 time이 비어 있음`)
  checkText(situation.id, { text: situation.text })
  if (situation.choices?.length !== 3) error(`${situation.id}: 선택지 ${situation.choices?.length}개 (3개여야 함)`)
  for (const choice of situation.choices ?? []) {
    unique(choice.id)
    if (!filled(choice.label) || !filled(choice.reply) || !filled(choice.inner)) error(`${choice.id}: label, reply, inner 중 빈 것이 있음`)
    if (!validScore(choice.score)) error(`${choice.id}: 점수 ${choice.score} (-2~+2의 정수여야 함)`)
    checkText(choice.id, choice)
  }
}

// 3. 유형
if (types.length !== 16 || new Set(types.map(type => type.id)).size !== 16) error(`유형이 ${types.length}개 (서로 다른 16개여야 함)`)
const gradeIds = config.grades.map(grade => grade.id)
for (const type of types) {
  if (!/^[EI][SN][TF][JP]$/.test(type.id)) error(`유형 id가 잘못됨: ${type.id}`)
  for (const field of ['nickname', 'annoying', 'lovable']) if (!filled(type[field])) error(`${type.id}: ${field}가 비어 있음`)
  const own = exclusive.filter(item => item.type === type.id)
  if (own.length !== 6) error(`${type.id}: 전용 상황 ${own.length}개 (6개여야 함)`)
  // 1~2번은 처음부터, 3~4번은 2단계, 5~6번은 3단계에서 열린다.
  for (const item of own) {
    const n = Number(item.id.split('-')[2]), want = n <= 2 ? undefined : n <= 4 ? 2 : 3
    if (item.stage !== want) error(`${item.id}: stage가 ${item.stage} (${want ?? '없어야'} 함)`)
  }
  if (type.bondLines?.length !== config.bond.stages.length - 1 || !type.bondLines.every(filled)) error(`${type.id}: 단계 한마디가 ${config.bond.stages.length - 1}줄이 아님`)
  for (const line of type.bondLines ?? []) if (line.length > config.limits.reply) error(`${type.id}: 단계 한마디 ${line.length}자 (최대 ${config.limits.reply}) "${line}"`)
  if (JSON.stringify([...type.exclusive ?? []].sort()) !== JSON.stringify(own.map(item => item.id).sort())) error(`${type.id}: exclusive 목록이 전용 상황 파일과 다름`)
  for (const grade of gradeIds) if (!filled(type.endings?.[grade])) error(`${type.id}: ${grade} 등급 엔딩이 없음`)
  if (Object.keys(type.endings ?? {}).length !== 4) error(`${type.id}: 엔딩이 ${Object.keys(type.endings ?? {}).length}개 (4개여야 함)`)
  if (!Array.isArray(type.hiddenEnding) || type.hiddenEnding.length < 3 || type.hiddenEnding.length > 4 || !type.hiddenEnding.every(filled)) error(`${type.id}: 숨겨진 엔딩은 서너 줄이어야 함`)
  if (type.looks?.length !== 2 || !type.looks.every(look => filled(look.name) && look.avatar?.face && look.avatar?.hair)) error(`${type.id}: 모습 2종이 온전하지 않음`)
  if (!type.tone?.ending || !type.tone?.emoji || !['short', 'normal', 'long'].includes(type.tone?.length) || !filled(type.tone?.habit)) error(`${type.id}: tone 설정이 온전하지 않음`)
}
const lookNames = types.flatMap(type => type.looks.map(look => look.name))
if (new Set(lookNames).size !== lookNames.length) error('캐릭터 이름이 겹침')

// 유형 설명서(연락, 다툴 때, 애정 표현, 돈, 약속)
for (const type of types) for (const key of ['contact', 'conflict', 'affection', 'money', 'plans']) {
  if (!filled(type.profile?.[key])) error(`${type.id}: profile.${key}가 비어 있음`)
}

// 성별 성향: 남자 모습(m), 여자 모습(f). 선택지의 태그는 규칙에 있는 것이어야 하고, 한 선택지가 한 성별의 규칙 둘에 걸리면 안 된다.
const TAGS = new Set(Object.values(genderTraits).flatMap(side => side.rules.map(rule => rule.tag)))
for (const gender of ['m', 'f']) {
  const side = genderTraits[gender]
  if (!filled(side?.label) || !side.rules?.length) { error(`성향 ${gender}: label 또는 rules가 없음`); continue }
  for (const rule of side.rules) {
    if (!filled(rule.tag) || !filled(rule.name) || !filled(rule.inner) || ![-1, 1].includes(rule.score)) error(`성향 ${gender}/${rule.tag}: tag, name, inner, score(-1 또는 +1)를 확인`)
    if (rule.inner?.length > config.limits.inner) error(`성향 ${gender}/${rule.tag}: 속마음 ${rule.inner.length}자`)
  }
}
const tagUse = {}
for (const choice of [...common, ...exclusive, ...specialScenes].flatMap(item => item.choices ?? [])) for (const tag of choice.tags ?? []) {
  if (!TAGS.has(tag)) error(`${choice.id}: 모르는 태그 ${tag}`)
  tagUse[tag] = (tagUse[tag] ?? 0) + 1
  for (const gender of ['m', 'f']) if (genderTraits[gender].rules.filter(rule => choice.tags.includes(rule.tag)).length > 1) error(`${choice.id}: ${gender} 성향 규칙 둘에 걸림`)
}
for (const tag of TAGS) if (!tagUse[tag]) warn(`성향 태그 ${tag}가 달린 선택지가 없음`)

// 관계 단계와 오늘의 도전 설정
const stageIds = config.bond.stages.map(stage => stage.id)
if (JSON.stringify(stageIds) !== JSON.stringify(stageIds.map((_, i) => i + 1))) error('관계 단계 id는 1부터 차례대로여야 함')
if (config.bond.stages[0].min !== 0 || config.bond.stages.some((stage, i, list) => i && stage.min <= list[i - 1].min)) error('관계 단계 기준 점수는 0에서 시작해 점점 커져야 함')
for (const stage of config.bond.stages) if (!filled(stage.name)) error(`관계 단계 ${stage.id}: 이름이 비어 있음`)
for (const grade of gradeIds) if (!(config.bond.gain[grade] > 0)) error(`관계 점수: ${grade} 등급의 점수가 없음`)
if (!(config.daily.bondBonus > 0) || !config.daily.goals?.length) error('오늘의 도전: bondBonus 또는 goals가 없음')
for (const goal of config.daily.goals ?? []) {
  if (!['grade-s', 'no-minus', 'no-undo', 'high'].includes(goal.id) || !filled(goal.label)) error(`오늘의 도전 목표가 잘못됨: ${goal.id}`)
  if (goal.id === 'high' && !(goal.affinity > 0)) error('오늘의 도전 high 목표에 affinity가 없음')
}

// 특별한 날: 시간대마다 장면 하나, 열리는 단계는 2 이상
for (const day of specialDays) {
  if (!filled(day.id) || !filled(day.name) || !filled(day.intro)) error(`특별한 날 ${day.id}: id, name, intro를 확인`)
  if (!stageIds.includes(day.stage) || day.stage < 2) error(`특별한 날 ${day.id}: stage가 잘못됨 (${day.stage})`)
  for (const slot of SLOTS) {
    const found = (day.situations ?? []).filter(item => item.slot === slot)
    if (found.length !== 1) error(`특별한 날 ${day.id} ${slot}: 장면 ${found.length}개 (1개여야 함)`)
  }
  for (const item of day.situations ?? []) if (!AXES.includes(item.axis)) error(`${item.id}: axis가 잘못됨`)
}
if (new Set(specialDays.map(day => day.id)).size !== specialDays.length) error('특별한 날 id가 겹침')

// 컨디션, 원리
if (conditions.length !== 5) error(`컨디션이 ${conditions.length}개 (5개여야 함)`)
for (const condition of conditions) {
  if (condition.hints?.length !== 3 || !condition.hints.every(filled)) error(`컨디션 ${condition.id}: 힌트가 3개가 아님`)
  if (condition.axis !== null && !AXES.includes(condition.axis)) error(`컨디션 ${condition.id}: axis가 잘못됨`)
}
for (const letter of 'EISNTFJP') {
  if (principles[letter]?.length !== config.principlesPerLetter || !principles[letter].every(filled)) error(`원리 ${letter}: ${config.principlesPerLetter}개가 아님`)
}

// 5~6. 균형: 상대 성별 2 × 16유형 × 컨디션 5종 × 가능한 하루 전부(전용 6 × 축 순서 24 × 시간대마다 상황 고르기 16)
const balance = []
let days = 0
if (!errors.length) {
  for (const gender of ['m', 'f']) for (const type of types) for (const condition of conditions) {
    const rules = genderTraits[gender].rules
    let best = Infinity, worst = -Infinity, sum = 0, count = 0
    for (const special of exclusive.filter(item => item.type === type.id)) for (const situations of allLayouts(special, common)) {
      const result = exploreDay(type.id, situations, condition, config, rules)
      best = Math.min(best, result.best)     // 가장 불리한 하루에서도 닿을 수 있는 최고
      worst = Math.max(worst, result.worst)  // 가장 유리한 하루에서도 떨어질 수 있는 최저
      sum += result.average
      count += 1
    }
    days += count
    const average = sum / count
    balance.push({ type: type.id, gender, condition: condition.id, best, worst, average })
    if (best < config.balance.bestAtLeast) error(`균형 ${type.id}/${gender}/${condition.id}: 최선으로도 ${best} (${config.balance.bestAtLeast} 이상이어야 함)`)
    if (worst > config.balance.worstAtMost) error(`균형 ${type.id}/${gender}/${condition.id}: 최악으로도 ${worst} (${config.balance.worstAtMost} 이하여야 함)`)
    if (average < config.balance.randomAverageMin || average > config.balance.randomAverageMax) warn(`균형 ${type.id}/${gender}/${condition.id}: 무작위 선택 평균 ${average.toFixed(1)} (${config.balance.randomAverageMin}~${config.balance.randomAverageMax} 밖)`)
  }
}

// 특별한 날의 균형: 상대 성별 2 × 16유형 × 특별한 날. 컨디션은 없다.
const specialBalance = []
if (!errors.length) {
  for (const day of specialDays) for (const gender of ['m', 'f']) for (const type of types) {
    const situations = SLOTS.map(slot => day.situations.find(item => item.slot === slot))
    const result = exploreDay(type.id, situations, null, config, genderTraits[gender].rules)
    specialBalance.push({ day: day.id, ...result })
    if (result.best < config.balance.bestAtLeast) error(`균형 특별한 날 ${day.id}/${type.id}/${gender}: 최선으로도 ${result.best}`)
    if (result.worst > config.balance.worstAtMost) error(`균형 특별한 날 ${day.id}/${type.id}/${gender}: 최악으로도 ${result.worst}`)
    if (result.average < config.balance.randomAverageMin || result.average > config.balance.randomAverageMax) warn(`균형 특별한 날 ${day.id}/${type.id}/${gender}: 무작위 선택 평균 ${result.average.toFixed(1)}`)
  }
}

// 7. 금지 문자열: 프로젝트 전체(소스, 설정, 문구, 문서). 설치물과 빌드 산출물은 뺀다.
const BANNED = ['MB', 'TI'].join('')
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'build', '.gradle', 'Pods', '.idea'])
const TEXT = new Set(['.js', '.mjs', '.vue', '.json', '.css', '.html', '.md', '.ts', '.xml', '.svg', '.txt', '.gradle', '.properties', '.plist', '.swift', '.java', '.storyboard', '.strings', ''])
const NOTICE = '이 앱은 정식 성격유형 검사와 관련이 없는 놀이입니다. 유형별 반응은 앱이 정한 놀이 규칙이며, 실제 사람을 유형으로 판단할 수 없습니다.'
let scanned = 0
function scan(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    const info = statSync(path)
    if (info.isDirectory()) { if (!SKIP_DIRS.has(name)) scan(path); continue }
    if (name === 'package-lock.json' || !TEXT.has(extname(name)) || info.size > 2_000_000) continue
    scanned += 1
    const body = readFileSync(path, 'utf8').replaceAll(NOTICE, '')
    const hits = body.match(new RegExp(BANNED, 'gi'))
    if (hits) error(`금지 문자열이 ${hits.length}번 나옴: ${relative(root, path)}`)
  }
}
scan(root)
if (!readFileSync(join(root, 'src/views/InfoView.vue'), 'utf8').includes(NOTICE)) error('정보 화면에 놀이 안내 문구가 없음')

// 8. 성별이 드러나는 호칭: 문구(데이터, 화면, 스토어 설명 초안)
const GENDERED = ['오빠', '누나', '남친', '여친', '남자친구', '여자친구']
const copyFiles = [
  ...readdirSync(join(root, 'src/data')).map(name => join(root, 'src/data', name)),
  ...readdirSync(join(root, 'src/views')).map(name => join(root, 'src/views', name)),
  join(root, 'src/App.vue'), join(root, 'docs/STORE.md')
]
for (const path of copyFiles) {
  const body = readFileSync(path, 'utf8')
  for (const word of GENDERED) if (body.includes(word)) error(`성별 호칭 "${word}": ${relative(root, path)}`)
}

// 보고
const range = list => `${Math.min(...list)}~${Math.max(...list)}`
console.log('모두의 속마음 문구·규칙 검증')
console.log(`- 공통 상황 ${common.length}개 (묶음 ${SETS.length} × 시간대 ${SLOTS.length} × 축 ${AXES.length}), 연애 장면 주제별 ${TOPICS.map(topic => `${topic} ${topicUse[topic]}`).join(', ')}, 선택지 ${common.reduce((n, s) => n + s.choices.length, 0)}개`)
console.log(`- 전용 상황 ${exclusive.length}개, 선택지 ${exclusive.reduce((n, s) => n + s.choices.length, 0)}개`)
console.log(`- 특별한 날 ${specialDays.length}종(${specialDays.map(day => day.name).join(', ')}), 장면 ${specialScenes.length}개, 선택지 ${specialScenes.reduce((n, s) => n + s.choices.length, 0)}개`)
console.log(`- 관계 단계 ${config.bond.stages.length}개(${config.bond.stages.map(stage => `${stage.name} ${stage.min}`).join(', ')}), 단계 한마디 ${types.reduce((n, t) => n + (t.bondLines?.length ?? 0), 0)}줄, 도전 목표 ${config.daily.goals.length}개`)
console.log(`- 유형 ${types.length}개, 엔딩 ${types.reduce((n, t) => n + Object.keys(t.endings).length, 0)}개, 숨겨진 엔딩 ${types.filter(t => t.hiddenEnding).length}개, 모습 ${lookNames.length}종`)
console.log(`- 컨디션 ${conditions.length}종(힌트 ${conditions.reduce((n, c) => n + c.hints.length, 0)}개), 원리 ${Object.values(principles).flat().length}개`)
if (balance.length) {
  const averages = balance.map(row => row.average)
  const overall = averages.reduce((a, b) => a + b, 0) / averages.length
  console.log(`- 균형: 하루 ${days}가지(상대 성별 2 × 유형 16 × 컨디션 5 × 전용 6 × 축 순서 24 × 상황 고르기 16), 하루마다 선택 243가지를 모두 계산`)
  console.log(`  · 최선의 선택으로 닿는 호감도(하루별 최고 중 최저): ${range(balance.map(row => row.best))} (기준 ${config.balance.bestAtLeast} 이상)`)
  console.log(`  · 최악의 선택으로 떨어지는 호감도(하루별 최저 중 최고): ${range(balance.map(row => row.worst))} (기준 ${config.balance.worstAtMost} 이하)`)
  console.log(`  · 무작위 선택 평균: 전체 ${overall.toFixed(1)}, 성별×유형×컨디션별 ${Math.min(...averages).toFixed(1)}~${Math.max(...averages).toFixed(1)} (기준 ${config.balance.randomAverageMin}~${config.balance.randomAverageMax})`)
  const mean = rows => (rows.reduce((n, row) => n + row.average, 0) / rows.length).toFixed(1)
  console.log(`  · 상대 성별별 무작위 평균: 남자 모습 ${mean(balance.filter(row => row.gender === 'm'))}, 여자 모습 ${mean(balance.filter(row => row.gender === 'f'))}`)
  console.log('  · 유형별 무작위 평균(남자 모습 / 여자 모습):')
  for (const type of types) console.log(`    ${type.id} ${mean(balance.filter(row => row.type === type.id && row.gender === 'm'))} / ${mean(balance.filter(row => row.type === type.id && row.gender === 'f'))}`)
  console.log(`  · 성향 태그가 달린 선택지: ${Object.entries(tagUse).map(([tag, n]) => `${tag} ${n}`).join(', ')}`)
}
if (specialBalance.length) for (const day of specialDays) {
  const rows = specialBalance.filter(row => row.day === day.id)
  console.log(`  · 특별한 날 '${day.name}': 최선 ${range(rows.map(row => row.best))}, 최악 ${range(rows.map(row => row.worst))}, 무작위 평균 ${Math.min(...rows.map(row => row.average)).toFixed(1)}~${Math.max(...rows.map(row => row.average)).toFixed(1)}`)
}
console.log(`- 금지 문자열 검사: 파일 ${scanned}개, 성별 호칭 검사: 파일 ${copyFiles.length}개`)
for (const note of notes) console.log(`알림: ${note}`)
for (const message of warnings) console.log(`경고: ${message}`)
for (const message of errors) console.log(`오류: ${message}`)
console.log(`결과: 오류 ${errors.length}건, 경고 ${warnings.length}건, 알림 ${notes.length}건`)
process.exit(errors.length ? 1 : 0)
