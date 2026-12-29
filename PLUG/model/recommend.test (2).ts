import { classification } from './metrics.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { restoreEventId } from '../src/updates.ts'
import { templates } from '../src/catalog.ts'
import { buildEventMatchMap, qualifiesForFeed, rankedPicks } from '../src/recommend.ts'

const today = '2027-01-02'
const events = templates.map((t) => ({ ...t, dateValue: today, date: 'Sat 2 Jan', day: '02' }))
const alex = {
  interests: ['Indie music'],
  favoriteCategories: ['Music & concerts'],
  bio: '',
  detail: '',
  location: 'Athens',
  customInterest: '',
}
const get = (user = alex, saved: string[] = [], going: string[] = []) =>
  buildEventMatchMap(events, user, saved, going, today)

test('rankings respond to interests, time, price and location', () => {
  const score = (changes = {}) => get({ ...alex, ...changes }).get('maple')!.score
  assert.ok(score() > score({ interests: [], favoriteCategories: [] }))
  assert.ok(score() > score({ location: 'Patra' }))
  assert.ok(score({ preferredTime: 'Evening' }) > score({ preferredTime: 'Morning' }))
  assert.ok(score({ budget: 15 }) > score({ budget: 0 }))
  for (const match of get().values()) {
    assert.equal(match.isRecommended, qualifiesForFeed(match))
  }
})

test('the best local pick survives the cutoff and every extra pick needs an unrounded 40%', () => {
  assert.equal(qualifiesForFeed({ local: true, rank: 1, score: 0.12 }), true)
  assert.equal(qualifiesForFeed({ local: false, rank: 1, score: 0.12 }), false)
  assert.equal(qualifiesForFeed({ local: true, rank: 2, score: 0.3999 }), false)
  assert.equal(qualifiesForFeed({ local: true, rank: 4, score: 0.4 }), true)
  assert.equal(qualifiesForFeed({ local: true, rank: 8, score: 0.65 }), true)
})

test('local picks are ranked, skip ineligible events and support an empty city', () => {
  const matches = get()
  const picks = rankedPicks(events, matches)
  const expected = [...matches].filter(([, m]) => m.local && (m.rank === 1 || m.score >= 0.4))
    .sort(([, a], [, b]) => a.rank - b.rank)
    .map(([id]) => id)
  assert.ok(expected.length > 0)
  assert.deepEqual(picks.map(e => e.id), expected)
  assert.deepEqual(rankedPicks(events, get({ ...alex, location: 'No such city' })), [])
  assert.ok(!rankedPicks(events, get(alex, [], [expected[0]])).some(e => e.id === expected[0]))
})

test('other saves and plans inform predictions without counting the candidate itself', () => {
  const score = (saved: string[], going: string[] = []) =>
    get(alex, saved, going).get('maple')!.score
  assert.equal(score(['maple']), score([]))
  assert.ok(score(['indie-rooftop']) > score([]))
  assert.ok(score([], ['indie-rooftop']) > score([]))
})
test('past, hosted and already joined events are excluded', () => {
  const list = events.slice(0, 3)
  assert.equal(
    buildEventMatchMap(
      [{ ...list[0], owner: true }, { ...list[1], dateValue: '2026-12-31' }, list[2]],
      alex,
      [],
      [list[2].id],
      today,
    ).size,
    0,
  )
})
test('custom interests and incidental words', () => {
  assert.ok(
    get({ ...alex, interests: ['Other'], customInterest: 'vinyl' })
      .get('maple')!
      .matchedSignals.includes('vinyl'),
  )
  assert.ok(
    !get({ ...alex, interests: ['Cooking'] })
      .get('climate-founders-night')!
      .matchedSignals.includes('Cooking'),
  )
})

import { interval, overlaps, externalLink } from '../src/plans.ts'
import { pair, probability } from '../src/buddy.ts'
import buddyWeights from '../src/buddyWeights.json' with { type: 'json' }

test('dismissing hides a candidate, reviews and dismissals change related scores', () => {
  const score = (n: number) =>
    buildEventMatchMap(events, alex, [], [], today, { 'indie-rooftop': { stars: n } }).get('maple')!
      .score
  assert.ok(score(5) > score(3) && score(3) > score(1))
  const hidden = buildEventMatchMap(events, alex, [], [], today, {
    'indie-rooftop': { hidden: true },
  })
  assert.ok(!hidden.has('indie-rooftop'))
  assert.ok(hidden.get('maple')!.score < score(3))
  assert.equal([...hidden.values()].find((m) => m.rank === 1)?.local, true)
})
test('overnight events, end cutoff and adjacent plans', () => {
  const a = { ...events[0], time: '23:00–02:00' }
  const b = { ...events[1], dateValue: '2027-01-03', time: '01:30–02:30' }
  assert.ok(overlaps(a, b))
  assert.ok(!overlaps(a, { ...b, time: '02:00–03:00' }))
  const end = interval(a)[1]
  assert.equal(buildEventMatchMap([a], alex, [], [], b.dateValue, {}, end - 1).size, 1)
  assert.equal(buildEventMatchMap([a], alex, [], [], b.dateValue, {}, end).size, 0)
})
test('creator links require HTTPS and no embedded credentials', () => {
  assert.equal(externalLink('https://example.org/info'), 'https://example.org/info')
  for (const link of [
    'javascript:void(0)',
    'http://example.org',
    'https://user@example.org',
    'bad',
  ])
    assert.equal(externalLink(link), '')
})
test('buddy preferences influence pair ranking', () => {
  const a = { ...alex, socialStyle: 'Small group', preferredTime: 'Evening' }
  assert.ok(
    probability(pair(a, a, 19), buddyWeights) >
      probability(
        pair(a, { ...a, socialStyle: 'Open group', preferredTime: 'Morning' }, 19),
        buddyWeights,
      ),
  )
})

import { catalogFor, syncUpdates } from '../src/updates.ts'

test('catalog renews after long gaps and retains dated history and original IDs', () => {
  const first = catalogFor('2026-12-27', '2026-12-27')
  const later = catalogFor('2026-12-27', '2030-07-14', ['maple', 'maple~1'])
  assert.equal(first.length, templates.length)
  assert.equal(later.filter((e) => e.dateValue! >= '2030-07-14').length, templates.length)
  assert.deepEqual(
    later.find((e) => e.id === 'maple'),
    first[0],
  )
  assert.equal(later.find((e) => e.id === 'maple~1')?.dateValue, '2027-02-08')
  assert.equal(new Set(later.map((e) => e.id)).size, later.length)
})
test('midnight rollover preserves active overnight events and scheduled dates', () => {
  const old = catalogFor('2028-02-28', '2028-02-28')
  const next = catalogFor('2028-02-28', '2028-02-29')
  assert.equal(next.find((e) => e.id === 'rooftop')?.dateValue, '2028-02-28')
  assert.deepEqual(
    next.find((e) => e.id === 'market'),
    old.find((e) => e.id === 'market'),
  )
  assert.equal(next.find((e) => e.id === 'maple~1')?.dateValue, '2028-04-11')
})
test('organizer changes are scoped to watchers and reported once, including cancellations', () => {
  const listing = { ...events[0], id: 'created-1', price: 10 }
  const ids = new Set([listing.id])
  const start = syncUpdates({ following: {}, notices: [] }, [listing], ids)
  const edited = {
    ...listing,
    venue: 'Hall',
    price: 12,
    dateValue: '2027-02-04',
    time: '19:00–21:00',
  }
  const after = syncUpdates(start, [edited], ids)
  assert.equal(after.notices.length, 1)
  assert.equal(after.notices[0].lines.length, 4)
  assert.ok(after.notices[0].lines.includes('Price · €10 → €12'))
  assert.deepEqual(syncUpdates(after, [edited], ids), after)
  assert.equal(syncUpdates(start, [edited], new Set()).notices.length, 0)
  assert.equal(syncUpdates(start, [{ ...listing, owner: true }], new Set()).notices.length, 0)
  const removed = syncUpdates(after, [], ids)
  assert.equal(removed.notices.length, 2)
  assert.deepEqual(syncUpdates(removed, [], ids), removed)
})

test('classification includes threshold ties and gives tied pairs half credit', () => {
  const rows = [0.9, 0.5, 0.5, 0.1].map((score, i) => ({ score, y: Number(i < 2) }))
  assert.deepEqual(classification(rows), { precision: 2/3, recall: 1, f1: 0.8, rocAuc: 0.875 })
  assert.equal(classification(rows.map(r => ({ ...r, score: 0.1 }))).rocAuc, 0.5)
})

test('every Greek city has local recommendations, including common alternate spellings', () => {
  const cities = new Set([
    'Athens', 'Thessaloniki', 'Kavala', 'Xanthi', 'Patra', 'Ioannina', 'Volos', 'Xania',
    'Larissa', 'Heraklion', 'Kalamata', 'Rhodes', 'Corfu', 'Rethymno', 'Alexandroupoli', 'Nafplio',
  ])
  assert.equal(new Set(events.map(e => e.id)).size, events.length)
  assert.deepEqual(new Set(events.map(e => e.location.split(', ')[1])), cities)
  for (const city of cities) {
    const matches = get({ ...alex, location: city })
    const best = events.find(e => matches.get(e.id)?.rank === 1)!
    assert.ok(best.location.endsWith(', ' + city))
  }
  for (const [location, city] of [['Chania', 'Xania'], ['Χανιά', 'Xania'], ['Patras', 'Patra'], ['Αθήνα', 'Athens']]) {
    assert.ok(get({ ...alex, location }).get('local-' + city + '-0')?.local)
  }
})

test('old workshop references retain their activity and edition', () => {
  assert.equal(restoreEventId('local-Barcelona-4~2'), 'local-Xania-4~2')
  assert.equal(restoreEventId('local-Athens-3'), 'local-Athens-3')
  assert.equal(restoreEventId('created-123'), 'created-123')
})
