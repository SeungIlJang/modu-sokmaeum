import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { AXES, SLOTS, allLayouts, applyPoints, betterGrade, buildDay, compareTypes, endsEarly, gradeFor, layoutDay, letterFor, myWayAffinity, resolveChoice, spokenTime } from '../src/game/engine.js'
import { styleReply } from '../src/game/tone.js'
import { adUnitFor, unlocksAfter } from '../src/utils/reward.js'
import { withWa } from '../src/utils/korean.js'

const data = name => JSON.parse(readFileSync(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'))
const common = [...data('situations-common'), ...data('situations-relationship')], exclusive = data('situations-exclusive'), conditions = data('conditions'), config = data('game-config'), types = data('types')
const late = common.find(item => item.id === 'c-morning-jp')
const choice = id => late.choices.find(item => item.id === id)

test('a type reads the letter it has on the choice\'s axis', () => {
  assert.equal(letterFor('ISTJ', 'JP'), 'J')
  assert.equal(letterFor('ENFP', 'EI'), 'E')
  const istj = resolveChoice('ISTJ', late, choice('c-morning-jp-b'), null, config)
  assert.equal(istj.score, 2)
  assert.equal(istj.inner, '5분이면 주문해 두면 되겠다. 정확해서 좋네.')
  assert.equal(resolveChoice('ENFP', late, choice('c-morning-jp-b'), null, config).score, 0)
})

test('the day\'s condition doubles its own axis only, and never an exclusive situation', () => {
  const schedule = conditions.find(item => item.id === 'schedule'), people = conditions.find(item => item.id === 'people')
  assert.equal(resolveChoice('ISTJ', late, choice('c-morning-jp-c'), schedule, config).points, -4)
  assert.equal(resolveChoice('ISTJ', late, choice('c-morning-jp-c'), people, config).points, -2)
  const own = exclusive.find(item => item.id === 'x-istj-1')
  assert.equal(resolveChoice('ISTJ', own, own.choices[1], schedule, config).points, own.choices[1].score)
})

test('affinity moves 5 per point, stays within 0 to 100, and the day ends at 20 or below', () => {
  assert.equal(applyPoints(50, 2, config), 60)
  assert.equal(applyPoints(95, 4, config), 100)
  assert.equal(applyPoints(5, -4, config), 0)
  assert.equal(endsEarly(20, config), true)
  assert.equal(endsEarly(25, config), false)
})

test('grades follow the four bands', () => {
  assert.deepEqual([100, 80, 79, 60, 59, 40, 39, 0].map(value => gradeFor(value, config).id), ['s', 's', 'a', 'a', 'b', 'b', 'c', 'c'])
  assert.equal(betterGrade('b', 's', config), 's')
  assert.equal(betterGrade(null, 'c', config), 'c')
})

test('every built day has one exclusive situation in its own slot and each axis once', () => {
  for (const type of types) for (let run = 0; run < 20; run++) {
    const day = buildDay({ typeId: type.id, common, exclusive, conditions })
    assert.deepEqual(day.situations.map(item => item.slot), SLOTS)
    const own = day.situations.filter(item => item.type)
    assert.equal(own.length, 1)
    assert.equal(own[0].type, type.id)
    assert.deepEqual(day.situations.filter(item => !item.type).map(item => item.axis).sort(), [...AXES].sort())
    assert.ok(day.condition.hints.includes(day.hint))
    assert.ok(day.situations.every(item => item.choices.length === 3))
  }
})

test('both sets of common situations turn up, and every possible day is counted once', () => {
  const seen = new Set()
  for (let run = 0; run < 400; run++) for (const item of buildDay({ typeId: 'ENFP', common, exclusive, conditions }).situations) seen.add(item.id)
  assert.equal([...seen].filter(id => !id.startsWith('x-')).length, 40)
  const special = exclusive.find(item => item.id === 'x-istj-1')
  const days = allLayouts(special, common)
  assert.equal(days.length, 24 * 16)
  assert.equal(new Set(days.map(day => day.map(item => item.id).join())).size, days.length)
  assert.ok(days.every(day => day.map(item => item.slot).join() === SLOTS.join()))
})

test('the early-end line reads the time aloud', () => {
  assert.equal(spokenTime('오후 3:00'), '오후 3시')
  assert.equal(spokenTime('오전 10:58'), '오전 10시 58분')
})

test('a type\'s tone changes the reply\'s ending, emoji and length', () => {
  const tone = { ending: { up: '!!', down: '…' }, emoji: { up: '✨', down: '' }, length: 'short', habit: '(눈이 커진다)' }
  assert.equal(styleReply('좋아. 2시 걸로 예매할게.', tone, 2, 'k').text, '좋아!! ✨')
  assert.equal(styleReply('아… 그런가.', tone, -2, 'k').text, '아… 그런가…')
  assert.equal(styleReply('벌써 4시까지 정해?', tone, -2, 'k').text, '벌써 4시까지 정해?')
  assert.deepEqual(styleReply('응.', null, 1), { text: '응.', habit: '' })
})

test('rewards: test ad units while testing, and a failed ad still gives the reward', () => {
  assert.equal(adUnitFor('android', { testing: true }).isTesting, true)
  assert.equal(adUnitFor('android', { testing: false, android: { rewarded: '' } }), null)
  assert.equal(adUnitFor('web', { testing: true }), null)
  assert.equal(unlocksAfter('rewarded'), true)
  assert.equal(unlocksAfter('unavailable'), true)
  assert.equal(unlocksAfter('dismissed'), false)
})

test('comparing my type with a partner: same letters, and how a day ends when I choose what I would like to hear', () => {
  const same = compareTypes('ISTJ', 'ISTJ', common, exclusive, config)
  const opposite = compareTypes('ISTJ', 'ENFP', common, exclusive, config)
  assert.equal(same.same, 4)
  assert.equal(opposite.same, 0)
  assert.deepEqual(opposite.axes[3], { axis: 'JP', mine: 'J', theirs: 'P', same: false })
  assert.ok(same.affinity > opposite.affinity)
  // One fixed day, no condition: with my own type as the partner, every common situation gives its top score.
  const own = exclusive.find(item => item.id === 'x-istj-1')
  const situations = layoutDay(own, AXES, common)
  const exclusiveAverage = own.choices.reduce((sum, item) => sum + item.score, 0) / 3
  assert.ok(Math.abs(myWayAffinity('ISTJ', 'ISTJ', situations, null, config) - (50 + (8 + exclusiveAverage) * 5)) < 1e-9)
})

test('the partner look\'s gender trait adds its own score on tagged choices, for common and exclusive situations alike', () => {
  const traits = data('gender-traits')
  const report = common.find(item => item.id === 'c-afternoon-tf')
  const fix = report.choices.find(item => item.id === 'c-afternoon-tf-b')
  assert.equal(resolveChoice('ISTJ', report, fix, null, config, traits.m.rules).points, 2)
  const asWoman = resolveChoice('ISTJ', report, fix, null, config, traits.f.rules)
  assert.equal(asWoman.points, 1)
  assert.equal(asWoman.trait.tag, 'fix')
  // The condition doubles the letter score only.
  assert.equal(resolveChoice('ISTJ', report, fix, conditions.find(item => item.id === 'work'), config, traits.f.rules).points, 3)
  const own = exclusive.find(item => item.id === 'x-istp-1')
  assert.equal(resolveChoice('ISTP', own, own.choices[0], null, config, traits.m.rules).points, 3)
  assert.equal(resolveChoice('ISTP', own, own.choices[0], null, config, traits.f.rules).points, 2)
})

test('names take the particle that fits their last letter', () => {
  assert.equal(withWa('하늘'), '하늘과')
  assert.equal(withWa('지우'), '지우와')
})
