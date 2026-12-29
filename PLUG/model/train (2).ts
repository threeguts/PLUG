import { classification } from './metrics.ts'
import { pair, styles, probability } from '../src/buddy.ts'
import { forest } from './forest.ts'
// Run with Node 24. Both generation and fitting are deterministic.
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { templates } from '../src/catalog.ts'
import {
  features,
  interestKeywordMap,
  predict,
  type Vector,
  type History,
} from '../src/features.ts'

let seed = 7501
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const pick = <T>(arr: T[]) => arr[Math.floor(random() * arr.length)]
const sample = <T>(arr: T[], n: number) => {
  const pool = [...arr]
  return Array.from({ length: n }, () => pool.splice(Math.floor(random() * pool.length), 1)[0])
}
const groups = [
  ['Music & concerts', 'Nightlife', 'Festivals', 'Film & culture'],
  ['Sports & fitness', 'Outdoor & adventure', 'Travel'],
  ['Tech & gaming', 'Networking', 'Study & learning'],
  ['Workshops & classes', 'Art & exhibitions', 'Food & drink', 'Community & causes'],
]
const interests = Object.keys(interestKeywordMap)
const hobbies = [
  ['Indie music', 'Live music', 'Jazz', 'Electronic music', 'Film', 'Nightlife', 'Hip-hop & R&B'],
  ['Running', 'Yoga', 'Climbing', 'Football', 'Cycling', 'Travel', 'Hiking'],
  ['Gaming', 'Tech meetups', 'Networking', 'Study groups', 'Board games'],
  ['Photography', 'Painting', 'Pottery', 'Cooking', 'Coffee', 'Volunteering', 'Community events'],
]
const path = 'model/interactions.jsonl.gz'
function generate() {
  const rows = []
  for (let user = 0; user < 3000; user++) {
    const group = pick(groups)
    const city = pick(templates).location.split(', ').at(-1)!
    const favoriteCategories = sample(group, 1 + Math.floor(random() * 3))
    const customInterest =
      random() < 0.25 ? pick(['vinyl', 'trail', 'coffee', 'design', 'acoustic']) : ''
    const favorites = sample(hobbies[groups.indexOf(group)], 1 + Math.floor(random() * 3))
    const profile = {
      favoriteCategories,
      location: city,
      interests: [
        ...favorites,
        ...sample(
          interests.filter((i) => !favorites.includes(i)),
          Math.floor(random() * 3),
        ),
        ...(customInterest ? ['Other'] : []),
      ],
      customInterest,
      bio: 'I enjoy ' + pick(favorites),
      detail: 'Looking for ' + pick(interests),
      budget: pick([0, 10, 15, 25, 40, 60, undefined]),
      preferredTime: pick(['Morning', 'Afternoon', 'Evening', 'Evening', '']),
    }
    const priority = sample(templates, 24)
      .map((t) => {
        const probe = features(profile, { ...t, dateValue: '2027-01-01' }, []).values
        return {
          t,
          rank: random() + 0.25 * probe.favorite + 0.25 * probe.local + 0.1 * probe.interests,
        }
      })
      .sort((a, b) => b.rank - a.rank)
      .map((r) => r.t)
    const history: History = priority
      .slice(0, Math.floor(random() * 6))
      .map((e) => ({
        id: e.id,
        category: e.category,
        going: random() < 0.4,
        feedback: pick([-1, 0, 0, 0, 1]),
      }))
    const enthusiasm = (random() - 0.5) * 1.8
    const traveler = random() < 0.2
    const candidates = templates.filter((t) => !history.some((h) => h.id === t.id))
    // Give local listings more exposure, with a mix of out-of-town options.
    const local = sample(
      candidates.filter((t) => t.location.endsWith(', ' + city)),
      5,
    )
    const pool = [
      ...local,
      ...sample(
        candidates.filter((t) => !local.includes(t)),
        16 - local.length,
      ),
    ]
    for (const t of sample(pool, 16)) {
      const { image, ...base } = t
      const event = {
        ...base,

        price: random() < 0.18 ? 0 : Math.round(t.price * (0.5 + random()) + random() * 10),
        distance: Math.round(random() * 150) / 10,
        buddyCount: Math.floor(random() ** 2 * 160),
        dateValue: '2027-01-' + String(1 + Math.floor(random() * 28)).padStart(2, '0'),
      }
      const { values: x } = features(profile, event, history)
      // Simulated choice with unobserved travel, availability and personal variation.
      const affinity = 1.4 * x.favorite + 0.55 * x.related + 0.95 * x.interests + 0.4 * x.bio
      const convenience =
        (traveler ? 0.35 : 1.9) * x.local + 0.65 * x.nearby + 0.6 * x.timeFit + 0.35 * x.weekend
      const utility =
        -4 +
        enthusiasm +
        affinity +
        convenience +
        1.2 * x.feedback +
        0.7 * x.saved +
        x.going +
        0.7 * x.popularity -
        0.9 * x.price +
        0.45 * x.free -
        (affinity > 2 ? 0.9 : 2) * x.overBudget
      const engaged = random() > 0.1 && random() < 1 / (1 + Math.exp(-utility))
      const action = engaged ? (random() < 0.35 ? 'going' : 'save') : 'skip'
      rows.push(JSON.stringify({ user, profile, history, event, action }))
    }
  }
  writeFileSync(path, gzipSync(rows.join('\n') + '\n'))
}
if (process.argv.includes('--generate')) generate()
function csvRow(values: unknown[]) {
  return values.map(value => {
    const text = typeof value === 'object' ? JSON.stringify(value) : String(value ?? '')
    return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text
  }).join(',')
}

const records = gunzipSync(readFileSync(path)).toString().trim().split('\n').map(line => {
  const { user, profile, history, event, action } = JSON.parse(line)
  return { user, split: user < 2400 ? 'train' : 'test', profile, history, event, action }
})
const fields = (items: object[]) => [...new Set(items.flatMap(item => Object.keys(item)))]
const profileKeys = fields(records.map(r => r.profile))
const eventKeys = fields(records.map(r => r.event))
const csv = [
  csvRow(['user', 'split', ...profileKeys.map(k => 'profile_' + k), 'history',
    ...eventKeys.map(k => 'event_' + k), 'action']),
  ...records.map(({ user, split, profile, history, event, action }) =>
    csvRow([user, split, ...profileKeys.map(k => profile[k]), history,
      ...eventKeys.map(k => event[k]), action])),
]
writeFileSync('model/interactions.csv', csv.join('\n') + '\n')
const rows = records.map(({ user, profile, history, event, action }) => ({
  user, x: features(profile, event, history).values, y: Number(action !== 'skip'),
}))
const train = rows.filter((r) => r.user < 2400)
const test = rows.filter((r) => r.user >= 2400)
const keys = Object.keys(train[0].x) as (keyof Vector)[]
const weights = Object.fromEntries(keys.map((k) => [k, 0])) as Vector
for (let epoch = 0; epoch < 35; epoch++) {
  for (const { x, y } of train) {
    const error = y - predict(x, weights)
    for (const k of keys) weights[k] += (0.04 / (1 + epoch * 0.45)) * error * x[k]
  }
}
writeFileSync('src/weights.json', JSON.stringify(weights, null, 2) + '\n')
const mean = (a: number[]) => a.reduce((s, n) => s + n, 0) / a.length
const base = mean(train.map((r) => r.y))
function evaluate(score: (x: Vector) => number) {
  const loss = mean(test.map(({ x, y }) => -Math.log(y ? score(x) : 1 - score(x))))
  const top = [...Map.groupBy(test, (r) => r.user).values()].flatMap((group) =>
    group.sort((a, b) => score(b.x) - score(a.x)).slice(0, 3),
  )
  return { ...classification(test.map(({ x, y }) => ({ score: score(x), y }))), logLoss: loss, precisionAt3: mean(top.map((r) => r.y)) }
}
seed = 1977
const compare = forest(train, random)
const events = {
  forest: evaluate(compare),
  train: train.length,
  test: test.length,
  positiveRate: mean(test.map((r) => r.y)),
  baseline: evaluate(() => base),
  model: evaluate((x) => predict(x, weights)),
}

// Separate simulated pair outcomes. Split by the profile seeking company.
const profiles = records.filter((_, i) => i % 16 === 0)
  .map(({ profile }) => ({ ...profile, socialStyle: pick(styles) }))
const pairs = profiles.flatMap((a, i) => {
  const pool = i < 2400 ? profiles.slice(0, 2400) : profiles.slice(2400)
  return Array.from({ length: 6 }, () => {
    let b = pick(pool)
    while (a === b) b = pick(pool)
    const x = pair(a, b, pick([9, 14, 20]))
    const y = Number(random() < probability(x, [-2.3, 0.85, 0.58, 0.7, 0.5, 0.4, 0.68]))
    return { i, x, y }
  })
})
const w = Array(7).fill(0)
for (let epoch = 0; epoch < 20; epoch++) {
  for (const { i, x, y } of pairs) {
    if (i >= 2400) continue
    const err = y - probability(x, w)
    x.forEach((v, j) => (w[j] += (0.045 / (epoch + 1)) * err * v))
  }
}
writeFileSync('src/buddyWeights.json', JSON.stringify(w) + '\n')
const buddyTest = pairs.filter((r) => r.i >= 2400)
const rate = mean(pairs.filter((r) => r.i < 2400).map((r) => r.y))
const buddies = {
  train: pairs.length - buddyTest.length,
  test: buddyTest.length,
  ...classification(buddyTest.map(({ x, y }) => ({ score: probability(x, w), y }))),
  buddyLoss: mean(
    buddyTest.map(({ x, y }) => -Math.log(y ? probability(x, w) : 1 - probability(x, w))),
  ),
  constantLoss: mean(buddyTest.map(({ y }) => -Math.log(y ? rate : 1 - rate))),
}
const report = { threshold: 0.5, events, buddies }
writeFileSync('model/metrics.json', JSON.stringify(report, null, 2) + '\n')
console.log(report)
