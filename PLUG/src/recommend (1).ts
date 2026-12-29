import type { EventItem } from './catalog'
import { features, predict, type Preferences } from './features.ts'
import { interval } from './plans.ts'
import weights from './weights.json' with { type: 'json' }

export const MORE_PICKS_MIN_SCORE = 0.4

// Keep the best local option even in cities with few matches.
export function qualifiesForFeed(match: { local: boolean; rank: number; score: number }) {
  return (match.local && match.rank === 1) || match.score >= MORE_PICKS_MIN_SCORE
}

export type Opinions = Record<string, { hidden?: boolean; stars?: number; note?: string }>
export function buildEventMatchMap(
  events: EventItem[],
  user: Preferences,
  saved: string[],
  going: string[],
  today: string,
  feedback: Opinions = {},
  now?: number,
) {
  const history = events
    .filter(
      (e) =>
        saved.includes(e.id) ||
        going.includes(e.id) ||
        feedback[e.id]?.hidden ||
        feedback[e.id]?.stars,
    )
    .map((e) => ({
      id: e.id,
      category: e.category,
      going: going.includes(e.id),
      feedback: feedback[e.id]?.hidden ? -1 : Math.sign((feedback[e.id]?.stars ?? 3) - 3),
    }))
  const matches = new Map<
    string,
    {
      score: number
      percent: number
      matchedSignals: string[]
      isRecommended: boolean
      local: boolean
      rank: number
      category: string
    }
  >()
  for (const event of events) {
    if (
      !event.dateValue ||
      (now === undefined ? event.dateValue < today : interval(event)[1] <= now) ||
      feedback[event.id]?.hidden ||
      event.owner ||
      going.includes(event.id)
    )
      continue
    const { values, matchedSignals } = features(
      user,
      { ...event, dateValue: event.dateValue },
      history,
    )
    const score = predict(values, weights)
    matches.set(event.id, {
      score,
      local: Boolean(values.local),
      rank: 0,
      category: event.category,
      percent: Math.round(score * 100),
      matchedSignals,
      isRecommended: false,
    })
  }
  // Prefer local options. Penalize recently shown categories without changing the displayed estimate.
  const remaining = [...matches.values()].sort(
    (a, b) => Number(b.local) - Number(a.local) || b.score - a.score,
  )
  const recent: string[] = []
  while (remaining.length) {
    const first = remaining[0]
    const adjusted = (m: typeof first) => m.score * (recent.includes(m.category) ? 0.55 : 1)
    let best = 0
    for (let i = 1; i < remaining.length && remaining[i].local === first.local; i++) {
      if (adjusted(remaining[i]) > adjusted(remaining[best])) best = i
    }
    const [next] = remaining.splice(best, 1)
    next.rank = matches.size - remaining.length
    next.isRecommended = qualifiesForFeed(next)
    recent.unshift(next.category)
    recent.length = Math.min(2, recent.length)
  }
  return matches
}

export function rankedPicks(
  events: EventItem[],
  matches: ReturnType<typeof buildEventMatchMap>,
  acrossCities = false,
) {
  return events.filter(event => {
    const match = matches.get(event.id)
    return match?.isRecommended && (acrossCities || match.local)
  }).sort((a, b) => matches.get(a.id)!.rank - matches.get(b.id)!.rank)
}
