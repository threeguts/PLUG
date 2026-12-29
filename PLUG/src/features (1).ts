import type { EventItem } from './catalog'

const categoryPreferenceMap: Record<string, { categories: string[]; keywords: string[] }> = {
  'Music & concerts': {
    categories: ['Music', 'Festivals'],
    keywords: [
      'music',
      'indie',
      'acoustic',
      'concert',
      'band',
      'vinyl',
      'synth',
      'live',
      'electronic',
      'dj',
    ],
  },
  'Sports & fitness': {
    categories: ['Sports', 'Wellness'],
    keywords: [
      'run',
      '5k',
      'basketball',
      'dance',
      'climb',
      'bouldering',
      'cycling',
      'fitness',
      'yoga',
      'sport',
    ],
  },
  'Tech & gaming': {
    categories: ['Tech'],
    keywords: [
      'ai',
      'llm',
      'tech',
      'coding',
      'design',
      'ui',
      'ux',
      'hackathon',
      'buildathon',
      'board game',
      'gaming',
      'open source',
      'software',
    ],
  },
  'Art & exhibitions': {
    categories: ['Art', 'Film'],
    keywords: [
      'art',
      'photo',
      'photography',
      '35mm',
      'analog',
      'ceramics',
      'pottery',
      'creative',
      'visual',
      'darkroom',
    ],
  },
  'Workshops & classes': {
    categories: ['Workshops', 'Tech', 'Art'],
    keywords: ['workshop', 'class', 'hands on', 'learn', 'studio', 'jam', 'lab', 'demo', 'ceramic'],
  },
  'Food & drink': {
    categories: ['Food'],
    keywords: [
      'food',
      'street food',
      'market',
      'coffee',
      'espresso',
      'matcha',
      'pastry',
      'cooking',
      'picnic',
      'drink',
      'tasting',
    ],
  },
  Nightlife: {
    categories: ['Nightlife', 'Music'],
    keywords: [
      'night',
      'late night',
      'dj',
      'techno',
      'electronic',
      'karaoke',
      'comedy',
      'vinyl',
      'lounge',
    ],
  },
  'Outdoor & adventure': {
    categories: ['Outdoors', 'Sports', 'Wellness'],
    keywords: [
      'outdoor',
      'hike',
      'trail',
      'park',
      'coastal',
      'cliff',
      'cycling',
      'nature',
      'sunrise',
      'sunset',
    ],
  },
  Travel: {
    categories: ['Outdoors', 'Festivals'],
    keywords: ['trail', 'coastal', 'escape', 'walk', 'city', 'weekend'],
  },
  'Study & learning': {
    categories: ['Career', 'Workshops', 'Tech'],
    keywords: ['study', 'co study', 'pomodoro', 'learn', 'forum', 'workshop', 'mentor', 'lab'],
  },
  Networking: {
    categories: ['Career', 'Tech'],
    keywords: ['mixer', 'founder', 'startup', 'pitch', 'network', 'mentor', 'meetup'],
  },
  'Community & causes': {
    categories: ['Career', 'Wellness', 'Outdoors'],
    keywords: [
      'community',
      'sustainability',
      'climate',
      'accessibility',
      'circular',
      'volunteer',
      'impact',
    ],
  },
  'Film & culture': {
    categories: ['Film', 'Art'],
    keywords: ['film', 'cinema', 'screening', 'documentary', 'animation', 'culture', 'portrait'],
  },
  Festivals: {
    categories: ['Festivals', 'Music'],
    keywords: ['festival', 'stages', 'pass', 'lineup'],
  },
}

export const interestKeywordMap: Record<string, string[]> = {
  'Indie music': ['indie', 'acoustic', 'band', 'vinyl', 'synth', 'live music'],
  'Live music': ['live', 'acoustic', 'band', 'showcase', 'music', 'festival'],
  'Electronic music': ['electronic', 'techno', 'synth', 'dj', 'house', 'vinyl'],
  'Hip-hop & R&B': ['hip hop', 'afrobeats', 'cypher', 'turntable', 'groove'],
  Jazz: ['jazz', 'nu jazz', 'listening lounge', 'vinyl', 'acoustic'],
  Running: ['running', 'run', '5k', '3k', 'jog', 'pace'],
  Yoga: ['yoga', 'breathwork', 'mindfulness', 'mobility', 'stretching'],
  Climbing: ['climbing', 'climb', 'bouldering', 'granite', 'routes'],
  Football: ['football', 'soccer', 'futsal'],
  Cycling: ['cycling', 'gravel', 'trail', 'bike'],
  Gaming: ['board game', 'gaming', 'strategy', 'tabletop', 'party games'],
  'Tech meetups': [
    'ai',
    'llm',
    'tech',
    'buildathon',
    'hackathon',
    'coding',
    'developers',
    'ui',
    'ux',
    'open source',
    'startup',
  ],
  'Board games': ['board game', 'tabletop', 'strategy', 'rulebook'],
  Photography: ['photo', 'photography', '35mm', 'analog', 'darkroom', 'camera', 'portrait'],
  Film: ['film', 'cinema', 'screening', 'documentary', 'animation'],
  Painting: ['creative', 'ceramic', 'workshop', 'art', 'visual'],
  Pottery: ['pottery', 'ceramics', 'clay', 'glazing', 'kiln', 'stoneware'],
  Cooking: ['food', 'street food', 'cooking', 'bougatsa', 'pie', 'tasting', 'pastry', 'market'],
  Coffee: ['coffee', 'espresso', 'matcha', 'roastery', 'cafe', 'pour over'],
  Nightlife: ['nightlife', 'late night', 'dj', 'karaoke', 'comedy', 'techno', 'lounge'],
  Hiking: ['hike', 'trail', 'cliffs', 'forest', 'coastal', 'outdoor'],
  Travel: ['weekend escape', 'coastal', 'city', 'walk', 'old town', 'island', 'waterfront'],
  'Study groups': ['study', 'co study', 'pomodoro', 'exam', 'cafe'],
  Networking: ['mixer', 'networking', 'founders', 'startup', 'pitch', 'mentor'],
  Volunteering: ['volunteer', 'sustainability', 'climate', 'impact', 'community'],
  'Community events': ['community', 'free', 'communal', 'social', 'collective'],
}

// Accept local spellings while keeping city labels in English.
const cityAliases = new Map(Object.entries({
  αθηνα: 'athens', athina: 'athens', θεσσαλονικη: 'thessaloniki', salonika: 'thessaloniki',
  καβαλα: 'kavala', ξανθη: 'xanthi', πατρα: 'patra', patras: 'patra',
  ιωαννινα: 'ioannina', γιαννενα: 'ioannina', βολος: 'volos', χανια: 'xania', chania: 'xania',
  λαρισα: 'larissa', larisa: 'larissa', ηρακλειο: 'heraklion', iraklio: 'heraklion',
  καλαματα: 'kalamata', ροδος: 'rhodes', rodos: 'rhodes', κερκυρα: 'corfu', kerkyra: 'corfu',
  ρεθυμνο: 'rethymno', αλεξανδρουπολη: 'alexandroupoli', ναυπλιο: 'nafplio',
}))

export const normalizeLookup = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/[\p{L}\p{N}]+/gu, (word) => cityAliases.get(word) ?? word)

export type Preferences = {
  interests: string[]
  customInterest: string
  favoriteCategories: string[]
  location: string
  bio: string
  detail: string
  budget?: number
  preferredTime?: string
}

type Listing = Omit<EventItem, 'day' | 'date' | 'image'> & { dateValue: string }
export type History = { id: string; category: string; going: boolean; feedback?: number }[]

export function features(user: Preferences, event: Listing, history: History) {
  const headline =
    ' ' + normalizeLookup([event.title, event.category, event.tag, event.venue].join(' ')) + ' '
  const text = headline + normalizeLookup(event.description) + ' '
  const mentions = (term: string) => text.includes(' ' + normalizeLookup(term) + ' ')
  // Incidental words in descriptions are weaker evidence than the headline.
  function matchesTopic(terms: string[]) {
    const hits = terms.filter(mentions)
    return (
      hits.length >= 2 || hits.some((term) => headline.includes(' ' + normalizeLookup(term) + ' '))
    )
  }
  const categories = user.favoriteCategories.filter(
    (c) => categoryPreferenceMap[c]?.categories.includes(event.category) || c === event.category,
  )
  const related = user.favoriteCategories.some((c) =>
    matchesTopic(categoryPreferenceMap[c]?.keywords ?? []),
  )
  const interests = user.interests
    .map((i) => (i === 'Other' ? user.customInterest.trim() : i))
    .filter(
      (i) =>
        i &&
        (Object.hasOwn(interestKeywordMap, i) ? matchesTopic(interestKeywordMap[i]) : mentions(i)),
    )
  const words = new Set(normalizeLookup(user.bio + ' ' + user.detail).split(' '))
  const overlap = [...words].filter((w) => w.length >= 5 && mentions(w)).length
  const local = event.location
    .split(',')
    .some(
      (part) => !!user.location.trim() && normalizeLookup(part) === normalizeLookup(user.location),
    )
  const hour = Number(event.time.slice(0, 2))
  const slot = hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening'
  const prior = history.filter((h) => h.id !== event.id && h.category === event.category)
  const values = {
    bias: 1,
    favorite: Number(categories.length > 0),
    related: Number(related),
    interests: Math.min(2, interests.length),
    bio: Math.min(2, overlap),
    local: Number(local),
    nearby: local ? Math.max(0, 1 - event.distance / 10) : 0,
    price: Math.min(event.price / 60, 2),
    free: Number(event.price === 0),
    overBudget: Number(user.budget !== undefined && event.price > user.budget),
    timeFit: user.preferredTime ? (slot === user.preferredTime ? 1 : -1) : 0,
    weekend: Number([0, 6].includes(new Date(event.dateValue + 'T12:00:00').getDay())),
    popularity: Math.min(1, Math.log1p(event.buddyCount) / 5),
    feedback: Math.sign(prior.reduce((n, h) => n + (h.feedback ?? 0), 0)),
    saved: Number(prior.some((h) => !h.going && !h.feedback)),
    going: Number(prior.some((h) => h.going)),
  }
  const signals = [
    ...interests,
    ...categories,
    local && user.location,
    values.going && 'similar plans',
    values.saved && 'similar saves',
    values.timeFit === 1 && slot,
    values.feedback > 0 && 'positive reviews',
    user.budget !== undefined && !values.overBudget && 'within budget',
    values.free && 'free entry',
  ]
  return { values, matchedSignals: [...new Set(signals.filter((s): s is string => !!s))] }
}

export type Vector = ReturnType<typeof features>['values']
export function predict(x: Vector, weights: Vector) {
  let z = 0
  for (const key of Object.keys(x) as (keyof Vector)[]) z += weights[key] * x[key]
  return 1 / (1 + Math.exp(-z))
}
