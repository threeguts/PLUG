'use client'

import defaultProfilePhoto from "../../alex.webp?inline"
import { catalogFor, restoreEventId, changes, details, syncUpdates, type EventNotice, type WatchState } from "../../updates"
import { type EventItem } from "../../catalog"
import { interestKeywordMap, normalizeLookup } from "../../features"
import { pair, probability, styles, times } from "../../buddy"
import buddyWeights from "../../buddyWeights.json"
import { interval, overlaps, externalLink } from "../../plans"
import { buildEventMatchMap, rankedPicks, MORE_PICKS_MIN_SCORE, type Opinions } from "../../recommend"
import { useLayoutEffect, useEffect, useMemo, useRef, useState } from "react"

type Screen =
  | "welcome"
  | "login"
  | "signup"
  | "change-password"
  | "notifications"
  | "people-search"
  | "new-chat"
  | "home"
  | "explore"
  | "detail"
  | "buddy-intro"
  | "swipe"
  | "match"
  | "messages"
  | "chat"
  | "public-profile"
  | "profile"
  | "create-event"
  | "edit-event"

type Theme = "light" | "dark"

type IconName =
  | "plug"
  | "home"
  | "bell"
  | "compass"
  | "search"
  | "heart"
  | "user"
  | "chat"
  | "pin"
  | "calendar"
  | "clock"
  | "ticket"
  | "arrow"
  | "chevron"
  | "tune"
  | "spark"
  | "close"
  | "send"
  | "users"
  | "info"
  | "more"
  | "check"
  | "plus"
  | "mail"
  | "lock"
  | "eye"
  | "eye-off"
  | "upload"
  | "shield"
  | "share"
  | "user-plus"

type Person = {
  id: string
  name: string
  username: string
  email?: string
  age: number
  location: string
  image: string
  photos: string[]
  bio: string
  detail: string
  interests: string[]
  customInterest?: string
  favoriteCategories: string[]
}

type UserProfile = {
  socialStyle?: string
  discoverable?: boolean
  budget?: number
  preferredTime?: string
  name: string
  username: string
  email: string
  age: number
  location: string
  bio: string
  detail: string
  interests: string[]
  favoriteCategories: string[]
  customInterest: string
  photos: string[]
  primaryPhoto: string
}

type AuthDetails = {
  demo?: boolean
  name?: string
  username?: string
  email: string
  profilePhoto?: string
  age?: number
  location?: string
  bio?: string
  detail?: string
  interests?: string[]
  favoriteCategories?: string[]
  customInterest?: string
}

type DiscoveryFilters = {
  minAge: number
  maxAge: number
  interests: string[]
}

type PermissionName = "location" | "photos" | "notifications"
type PermissionState = "prompt" | "allowed" | "denied"
type FriendshipStatus = "friends" | "sent" | "incoming" | "none"

type Message = { id: number; text: string; mine: boolean; time: string }
type SharedEventMessage = {
  id: number
  event: EventItem
  time: string
}

const avatarFallback="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#eadbf4"/><circle cx="50" cy="35" r="18" fill="#79558c"/><ellipse cx="50" cy="95" rx="38" ry="36" fill="#79558c"/></svg>')
const eventPlaceholder =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1000' height='700' viewBox='0 0 1000 700'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop stop-color='%23efdff9'/%3E%3Cstop offset='1' stop-color='%23b195c0'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1000' height='700' fill='url(%23g)'/%3E%3Cpath d='M470 260v85m-42-42h84' stroke='%23654673' stroke-width='18' stroke-linecap='round'/%3E%3Ctext x='500' y='410' text-anchor='middle' font-family='Arial' font-size='38' font-weight='700' fill='%23654673'%3EPLUG EVENT%3C/text%3E%3C/svg%3E"

const handleEventImageError = (
  event: React.SyntheticEvent<HTMLImageElement>,
) => {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === "1") return
  img.dataset.fallbackApplied = "1"
  img.src = eventPlaceholder
}

const legacyProfilePhoto =
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=85"

const interestOptions = [
  "Indie music",
  "Live music",
  "Electronic music",
  "Hip-hop & R&B",
  "Jazz",
  "Running",
  "Yoga",
  "Climbing",
  "Football",
  "Cycling",
  "Gaming",
  "Tech meetups",
  "Board games",
  "Photography",
  "Film",
  "Painting",
  "Pottery",
  "Cooking",
  "Coffee",
  "Nightlife",
  "Hiking",
  "Travel",
  "Study groups",
  "Networking",
  "Volunteering",
  "Community events",
  "Other",
]

const categoryOptions: { label: string; icon: IconName }[] = [
  { label: "Music & concerts", icon: "spark" },
  { label: "Sports & fitness", icon: "users" },
  { label: "Tech & gaming", icon: "plug" },
  { label: "Art & exhibitions", icon: "compass" },
  { label: "Workshops & classes", icon: "user-plus" },
  { label: "Food & drink", icon: "heart" },
  { label: "Nightlife", icon: "clock" },
  { label: "Outdoor & adventure", icon: "pin" },
  { label: "Travel", icon: "compass" },
  { label: "Study & learning", icon: "info" },
  { label: "Networking", icon: "users" },
  { label: "Community & causes", icon: "heart" },
  { label: "Film & culture", icon: "ticket" },
  { label: "Festivals", icon: "spark" },
]

const defaultUserProfile: UserProfile = {
  name: "Alexandra Papadopoulou",
  username: "alexandra.p",
  email: "alex@example.com",
  age: 25,
  location: "Athens",
  bio: "Curious local, live music regular, and always up for trying somewhere new.",
  detail:
    "I’m usually the person building the playlist, finding the after-show food spot, and convincing everyone that one more event is a good idea.",
  interests: ["Indie music", "Photography", "Cooking", "Pottery"],
  favoriteCategories: ["Music & concerts", "Workshops & classes"],
  customInterest: "",
  photos: [defaultProfilePhoto],
  primaryPhoto: defaultProfilePhoto,
}

const pad2 = (value: number) => String(value).padStart(2, "0")

const getLocalTodayStart = (): Date => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

const formatLocalIsoDate = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

type Matches = ReturnType<typeof buildEventMatchMap>

// A shared anchor keeps each listing on the same day across reloads.
const anchor = (() => {
  const today = formatLocalIsoDate(getLocalTodayStart())
  try {
    const saved = localStorage.getItem("plug-calendar-anchor")
    if (saved && /^\d{4}-\d{2}-\d{2}$/.test(saved)) return saved
    localStorage.setItem("plug-calendar-anchor", today)
  } catch { /* ephemeral demo */ }
  return today
})()
const events = catalogFor(anchor, formatLocalIsoDate(getLocalTodayStart()))

const matchesPersonNameOrUsernameSearch = (
  person: Person,
  rawQuery: string,
) => {
  const normalizedQuery = normalizeLookup(rawQuery.replace(/^@/, ""))
  if (!normalizedQuery) return false
  return normalizeLookup(`${person.name} ${person.username}`).includes(
    normalizedQuery,
  )
}

const profileInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

const monthAliases = [
  ["january", "jan"],
  ["february", "feb"],
  ["march", "mar"],
  ["april", "apr"],
  ["may"],
  ["june", "jun"],
  ["july", "jul"],
  ["august", "aug"],
  ["september", "sep", "sept"],
  ["october", "oct"],
  ["november", "nov"],
  ["december", "dec"],
]

const weekdayAliases: Record<string, string> = {
  monday: "mon",
  mon: "mon",
  tuesday: "tue",
  tue: "tue",
  tues: "tue",
  wednesday: "wed",
  wed: "wed",
  thursday: "thu",
  thu: "thu",
  thurs: "thu",
  friday: "fri",
  fri: "fri",
  saturday: "sat",
  sat: "sat",
  sunday: "sun",
  sun: "sun",
}

function dateFilterTokens(value: string, searchInput = false) {
  const numericDate = value
    .trim()
    .match(/^(\d{1,4})[./-](\d{1,2})(?:[./-](\d{1,4}))?$/)

  if (numericDate) {
    const [, first, second, third] = numericDate
    if (first.length === 4) {
      return [
        `year:${Number(first)}`,
        `month:${Number(second)}`,
        ...(third ? [`day:${Number(third)}`] : []),
      ]
    }
    if (third?.length === 4) {
      const firstNumber = Number(first)
      const secondNumber = Number(second)
      const month = firstNumber > 12 ? secondNumber : firstNumber
      const day = firstNumber > 12 ? firstNumber : secondNumber
      return [`year:${Number(third)}`, `month:${month}`, `day:${day}`]
    }
    const firstNumber = Number(first)
    const secondNumber = Number(second)
    const month = firstNumber > 12 ? secondNumber : firstNumber
    const day = firstNumber > 12 ? firstNumber : secondNumber
    return [`month:${month}`, `day:${day}`]
  }

  const normalizedTokens = normalizeLookup(value).split(" ").filter(Boolean)
  const hasNamedMonth = normalizedTokens.some((token) =>
    monthAliases.some((aliases) => aliases.includes(token)),
  )

  return normalizedTokens
    .map((token) => {
      const monthIndex = monthAliases.findIndex((aliases) =>
        aliases.includes(token),
      )
      if (monthIndex >= 0) return `month:${monthIndex + 1}`
      if (weekdayAliases[token]) return `weekday:${weekdayAliases[token]}`
      if (/^\d+$/.test(token)) {
        const number = Number(token)
        if (token.length === 4) return `year:${number}`
        if (searchInput && !hasNamedMonth && number >= 1 && number <= 12) {
          return `month:${number}`
        }
        return `day:${number}`
      }
      return `text:${token}`
    })
}

function editDistance(left: string, right: string) {
  const row = Array.from({ length: right.length + 1 }, (_, index) => index)
  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    let previous = row[0]
    row[0] = leftIndex
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const current = row[rightIndex]
      row[rightIndex] = Math.min(
        row[rightIndex] + 1,
        row[rightIndex - 1] + 1,
        previous + (left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1),
      )
      previous = current
    }
  }
  return row[right.length]
}

function locationMatchScore(query: string, candidate: string) {
  const normalizedQuery = normalizeLookup(query)
  const normalizedCandidate = normalizeLookup(candidate)
  if (!normalizedQuery) return 0
  if (normalizedCandidate === normalizedQuery) return 0
  if (
    normalizedCandidate.includes(normalizedQuery) ||
    normalizedCandidate
      .split(" ")
      .some((word) => word.startsWith(normalizedQuery))
  ) {
    return 1
  }
  const distance = Math.min(
    editDistance(normalizedQuery, normalizedCandidate),
    ...normalizedCandidate
      .split(" ")
      .map((word) => editDistance(normalizedQuery, word)),
  )
  return distance <= Math.max(2, Math.floor(normalizedQuery.length * 0.34))
    ? distance + 1
    : null
}

const pastEvents: EventItem[] = [
  {
    id: "past-gallery",
    title: "After Hours Gallery Walk",
    category: "Art",
    date: "Sun, 12 Apr",
    day: "12",
    time: "19:30–22:00",
    venue: "Metaxourgeio Art Space",
    location: "Metaxourgeio, Athens",
    price: 12,
    distance: 1.5,
    image:
      "https://images.unsplash.com/photo-1561214115-f2f134cc4912?auto=format&fit=crop&w=600&q=80",
    description:
      "An after-hours stroll through independent contemporary galleries in Metaxourgeio, complete with artist Q&As, warm studio lighting, and relaxed small-group conversations.",
    buddyCount: 22,
    tag: "Gallery & art",
    dateValue: "2026-04-12",
  },
  {
    id: "past-jazz",
    title: "Courtyard Jazz Sessions",
    category: "Music",
    date: "Sun, 29 Mar",
    day: "29",
    time: "20:00–22:30",
    venue: "The Green Room",
    location: "Pangrati, Athens",
    price: 18,
    distance: 2.3,
    image:
      "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=600&q=80",
    description:
      "An intimate evening of live quartet jazz under courtyard string lights at The Green Room, bringing together music lovers for warm acoustics and late-evening sets.",
    buddyCount: 34,
    tag: "Live jazz",
    dateValue: "2026-03-29",
  },
]

const people: Person[] = [
  {
    id: "maya",
    name: "Maria Antoniou",
    username: "mariaantoniou",
    email: "maria.antoniou@example.com",
    age: 24,
    location: "Athens",
    image:
      "https://images.unsplash.com/photo-1769535855703-f24f1c9a4d7d?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1769535855703-f24f1c9a4d7d?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Illustrator, amateur drummer, and devoted finder of tiny music venues.",
    detail:
      "I moved to Athens last year and I'm slowly working through every independent venue in the city. Usually early, always by the front.",
    interests: ["Indie music", "Coffee", "Photography", "Other"],
    customInterest: "Vinyl swap nights",
    favoriteCategories: ["Music & concerts", "Workshops & classes"],
  },
  {
    id: "leo",
    name: "Leonidas Nikolaou",
    username: "leonidasnikolaou",
    email: "leonidas.nikolaou@example.com",
    age: 26,
    location: "Athens",
    image:
      "https://images.unsplash.com/photo-1781935781399-9044dabd12db?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1781935781399-9044dabd12db?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "New to Athens. Into live music, climbing, and finding the best late-night food.",
    detail:
      "Designer by day, playlist curator by night. Happy to meet at the venue or grab something nearby before the show.",
    interests: ["Live music", "Climbing", "Cooking", "Electronic music"],
    favoriteCategories: ["Nightlife", "Food & drink"],
  },
  {
    id: "nora",
    name: "Eleni Vasileiou",
    username: "elenivasileiou",
    email: "eleni.vasileiou@example.com",
    age: 23,
    location: "Thessaloniki",
    image:
      "https://images.unsplash.com/photo-1553543195-2416c71a4fd1?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1553543195-2416c71a4fd1?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1522158637959-30385a09e0da?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Film student, concert photographer, and fan of spontaneous city plans.",
    detail:
      "I usually bring a small camera and love meeting people who notice the little details. Quiet at first, enthusiastic very quickly.",
    interests: ["Photography", "Film", "Travel", "Other"],
    customInterest: "Zine making",
    favoriteCategories: ["Film & culture", "Festivals"],
  },
  {
    id: "sam",
    name: "Giorgos Makris",
    username: "giorgosmakris",
    email: "giorgos.makris@example.com",
    age: 27,
    location: "Ioannina",
    image:
      "https://images.unsplash.com/photo-1726140871824-5092b960af0e?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1726140871824-5092b960af0e?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1483721310020-03333e577078?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1461784121038-f088ca1e7714?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Teacher, vinyl collector, and weekend trail explorer.",
    detail:
      "Always looking for a good live set, a morning run group, and someone to debate the encore with afterward.",
    interests: ["Hiking", "Running", "Jazz", "Coffee"],
    favoriteCategories: ["Outdoor & adventure", "Music & concerts"],
  },
  {
    id: "chloe",
    name: "Chloi Ralli",
    username: "chloiralli",
    email: "chloi.ralli@example.com",
    age: 23,
    location: "Athens",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Ceramics studio assistant, indie gig regular, and weekend espresso tinkerer.",
    detail:
      "Half my week goes into wheel-throwing mugs, the other half into tiny acoustic rooms around Psyrri.",
    interests: ["Pottery", "Indie music", "Photography", "Coffee"],
    favoriteCategories: ["Workshops & classes", "Music & concerts"],
  },
  {
    id: "ethan",
    name: "Nikos Georgiou",
    username: "nikosgeorgiou",
    email: "nikos.georgiou@example.com",
    age: 25,
    location: "Rhodes",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Culinary grad hosting backyard supper clubs and shooting 35mm street portraits.",
    detail:
      "Always down to split street-food plates before a show or swap film rolls on a Sunday market walk.",
    interests: ["Cooking", "Photography", "Indie music", "Other"],
    customInterest: "Street food pop-ups",
    favoriteCategories: ["Food & drink", "Music & concerts"],
  },
  {
    id: "sofia",
    name: "Sofia Pappa",
    username: "sofiapappa",
    email: "sofia.pappa@example.com",
    age: 22,
    location: "Larissa",
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "CS & UX student building campus accessibility tools and trying clay workshops.",
    detail:
      "Looking for creative builders to team up with at hackathons and chill café sketch sessions.",
    interests: ["Tech meetups", "Photography", "Coffee", "Networking"],
    favoriteCategories: ["Workshops & classes", "Tech & gaming"],
  },
  {
    id: "marcus",
    name: "Markos Dimitriou",
    username: "markosdimitriou",
    email: "markos.dimitriou@example.com",
    age: 26,
    location: "Thessaloniki",
    image:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Full-stack tinkerer, weekend hackathon teammate, and board game strategist.",
    detail:
      "Give me an espresso, a whiteboard, and an AI side project and I'll happily lose track of time.",
    interests: ["Tech meetups", "Gaming", "Board games", "Coffee"],
    favoriteCategories: ["Tech & gaming", "Networking"],
  },
  {
    id: "hana",
    name: "Katerina Iordanou",
    username: "katerinaiordanou",
    email: "katerina.iordanou@example.com",
    age: 24,
    location: "Xanthi",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Product designer sketching in Old Town cafés and hunting for clay and game nights.",
    detail:
      "I love hands-on design jams, handmade ceramics, and welcoming tables where solo visitors feel right at home.",
    interests: ["Painting", "Pottery", "Board games", "Tech meetups"],
    favoriteCategories: ["Art & exhibitions", "Workshops & classes"],
  },
  {
    id: "kai",
    name: "Kostas Papas",
    username: "kostaspapas",
    email: "kostas.papas@example.com",
    age: 25,
    location: "Volos",
    image:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Architecture postgrad chasing waterfront 5K sunsets and gravel forest loops.",
    detail:
      "Big believer in conversational pace runs followed by warm cheese pies and candid sunrise photos.",
    interests: ["Running", "Cycling", "Hiking", "Photography"],
    favoriteCategories: ["Sports & fitness", "Outdoor & adventure"],
  },
  {
    id: "priya",
    name: "Ioanna Karagianni",
    username: "ioannakaragianni",
    email: "ioanna.karagianni@example.com",
    age: 24,
    location: "Patra",
    image:
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Climate-tech researcher organizing zero-waste community dinners and founder mixers.",
    detail:
      "Always energized by civic tech, plant-based supper experiments, and meeting people who care about impact.",
    interests: ["Volunteering", "Networking", "Cooking", "Community events"],
    favoriteCategories: ["Community & causes", "Networking"],
  },
  {
    id: "lucas",
    name: "Loukas Andreou",
    username: "loukasandreou",
    email: "loukas.andreou@example.com",
    age: 23,
    location: "Kavala",
    image:
      "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Exchange student hopping between rooftop acoustic gigs and weekend trips to Thasos.",
    detail:
      "Collecting indie festival wristbands and small-room gigs across Europe—say hi if you love live harmonies.",
    interests: ["Indie music", "Live music", "Travel", "Coffee"],
    favoriteCategories: ["Music & concerts", "Travel"],
  },
  {
    id: "zoe",
    name: "Zoi Manoli",
    username: "zoimanoli",
    email: "zoi.manoli@example.com",
    age: 22,
    location: "Xania",
    image:
      "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Marine bio student balancing morning park flow, bouldering gyms, and cliff trails.",
    detail:
      "Up early for breathwork, outdoors whenever the sun's out, and always keen for a smoothie after climbing.",
    interests: ["Yoga", "Climbing", "Hiking", "Other"],
    customInterest: "Sunrise sea dips",
    favoriteCategories: ["Sports & fitness", "Outdoor & adventure"],
  },
  {
    id: "mateo",
    name: "Manolis Vrettos",
    username: "manolisvrettos",
    email: "manolis.vrettos@example.com",
    age: 27,
    location: "Ioannina",
    image:
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Audio engineer crate-digging for nu-jazz records and late-night vinyl sets.",
    detail:
      "Happiest in warm basement listening rooms, lakeside food markets, or comparing favorite synthesizers.",
    interests: ["Electronic music", "Jazz", "Nightlife", "Live music"],
    favoriteCategories: ["Nightlife", "Music & concerts"],
  },
  {
    id: "lena",
    name: "Lena Kourti",
    username: "lenakourti",
    email: "lena.kourti@example.com",
    age: 21,
    location: "Rethymno",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Media undergrad looking for focused Pomodoro study buddies and courtyard film nights.",
    detail:
      "Usually planted in a café by the Venetian harbour with headphones on, then sneaking out for Rethymno indie shows.",
    interests: ["Study groups", "Film", "Indie music", "Community events"],
    favoriteCategories: ["Study & learning", "Film & culture"],
  },
  {
    id: "devon",
    name: "Dimitris Alexiou",
    username: "dimitrisalexiou",
    email: "dimitris.alexiou@example.com",
    age: 26,
    location: "Heraklion",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Sports physio trainee splitting weekends between 3v3 courts, dance cyphers, and comedy.",
    detail:
      "Always ready to fill a free-agent basketball spot or hype up strangers at open-mic karaoke.",
    interests: ["Hip-hop & R&B", "Football", "Nightlife", "Running"],
    favoriteCategories: ["Sports & fitness", "Festivals"],
  },
]

const personInterests = (person: Person) =>
  Array.from(
    new Set(
      person.interests
        .map((interest) =>
          interest === "Other" && person.customInterest?.trim()
            ? person.customInterest.trim()
            : interest,
        )
        .filter((interest) => interest && interest !== "Other"),
    ),
  )

const personEventMap: Record<string, string[]> = {
  maya: ["maple", "pottery"],
  leo: ["maple", "rooftop"],
  nora: ["film", "market"],
  sam: ["market", "maple"],
  chloe: ["maple", "pottery", "indie-synth-loft"],
  ethan: ["maple", "market", "sunrise-photo-coffee"],
  sofia: ["ai-code-coffee", "pottery", "design-jam"],
  marcus: ["ai-buildathon", "ai-code-coffee", "board-game-espresso"],
  hana: ["design-jam", "pottery", "board-game-espresso"],
  kai: ["sunset-run", "alpine-trail-cycling", "coastal-hike"],
  priya: ["climate-founders-night", "sustainability-forum", "startup-mixer"],
  lucas: ["indie-rooftop", "winter-festival", "maple"],
  zoe: ["yoga-park", "urban-climb-fitness", "sunrise-photo-coffee"],
  mateo: ["late-vinyl-dj", "rooftop", "market"],
  lena: ["study-cafe", "film", "maple"],
  devon: ["dance-cypher", "street-basketball", "comedy-karaoke"],
}

type PersonMatchResult = {
  score: number
  sharedInterests: string[]
  sharedCategories: string[]
  sharedGoingTitles: string[]
  sharedSavedTitles: string[]
  mutualFriendCount: number
  sameLocation: boolean
  matchReason: string
}

const shortEventLabel = (title: string) => {
  const base = title.split("—")[0].split(":")[0].trim()
  return base.length > 26 ? `${base.slice(0, 24).trimEnd()}…` : base
}

const scorePersonForProfile = (
  person: Person,
  profile: UserProfile,
  going: string[],
  saved: string[],
  friends: string[],
  eventsList: EventItem[],
): PersonMatchResult => {
  const userCustom = normalizeLookup(profile.customInterest || "")
  const resolvedUserInterests = Array.from(
    new Set(
      (profile.interests || [])
        .map((item) =>
          item === "Other" ? profile.customInterest.trim() : item,
        )
        .filter((item) => item && item !== "Other"),
    ),
  )
  const candidateInterests = personInterests(person)
  const sharedInterests: string[] = []
  let interestPoints = 0

  resolvedUserInterests.forEach((userInterest) => {
    const normUser = normalizeLookup(userInterest)
    if (!normUser) return
    const matched = candidateInterests.find((candInterest) => {
      const normCand = normalizeLookup(candInterest)
      return (
        normCand === normUser ||
        (normUser.length >= 4 && normCand.includes(normUser)) ||
        (normCand.length >= 4 && normUser.includes(normCand))
      )
    })
    if (matched) {
      sharedInterests.push(matched)
      const isCustomHit = Boolean(userCustom && normUser === userCustom)
      interestPoints += 26 + (isCustomHit ? 6 : 0)
    } else {
      const userKeywords = interestKeywordMap[userInterest] || []
      const candBlob = normalizeLookup(
        `${candidateInterests.join(" ")} ${person.bio} ${person.detail}`,
      )
      if (
        userKeywords.some(
          (kw) => kw.length >= 4 && candBlob.includes(normalizeLookup(kw)),
        )
      ) {
        interestPoints += 6
      }
    }
  })

  const sharedCategories = (profile.favoriteCategories || []).filter((cat) =>
    person.favoriteCategories.includes(cat),
  )
  const categoryPoints = Math.min(sharedCategories.length * 14, 28)

  const candidateEvents = personEventMap[person.id] || []
  const eventTitleLookup = new Map(eventsList.map((e) => [e.id, e.title]))
  const sharedGoingTitles = candidateEvents
    .filter((eventId) => going.includes(eventId))
    .map((eventId) => eventTitleLookup.get(eventId) || "")
    .filter(Boolean)
  const sharedSavedTitles = candidateEvents
    .filter((eventId) => !going.includes(eventId) && saved.includes(eventId))
    .map((eventId) => eventTitleLookup.get(eventId) || "")
    .filter(Boolean)
  const eventPoints =
    Math.min(sharedGoingTitles.length * 18, 36) +
    Math.min(sharedSavedTitles.length * 10, 20)

  const mutualFriendCount = friends.filter(
    (friendId) =>
      friendId !== person.id &&
      (personEventMap[friendId] || []).some((eventId) =>
        candidateEvents.includes(eventId),
      ),
  ).length
  const mutualPoints = Math.min(mutualFriendCount * 7, 14)

  const normUserLoc = normalizeLookup(profile.location || "")
  const normCandLoc = normalizeLookup(person.location || "")
  const sameLocation = Boolean(
    normUserLoc && normCandLoc && normUserLoc === normCandLoc,
  )
  const locationPoints = sameLocation ? 10 : 0

  const stopWords = new Set([
    "about",
    "always",
    "every",
    "their",
    "there",
    "these",
    "those",
    "around",
    "someone",
    "looking",
    "people",
    "usually",
  ])
  const userVibeWords = Array.from(
    new Set(
      normalizeLookup(`${profile.bio} ${profile.detail}`)
        .split(" ")
        .filter((word) => word.length >= 5 && !stopWords.has(word)),
    ),
  )
  const candText = normalizeLookup(
    `${person.bio} ${person.detail} ${candidateInterests.join(" ")}`,
  )
  const vibeHits = userVibeWords.filter((word) =>
    candText.includes(word),
  ).length
  const vibePoints = Math.min(vibeHits * 2, 6)

  const score =
    Math.min(interestPoints, 84) +
    categoryPoints +
    eventPoints +
    mutualPoints +
    locationPoints +
    vibePoints

  let matchReason = `Active in ${person.location}`
  if (sharedInterests.length >= 2) {
    matchReason = `${sharedInterests.length} shared interests${
      sharedGoingTitles.length
        ? ` · ${shortEventLabel(sharedGoingTitles[0])}`
        : sameLocation
          ? ` · ${person.location}`
          : ""
    }`
  } else if (sharedInterests.length === 1 && sharedGoingTitles.length >= 1) {
    matchReason = `${sharedInterests[0]} · ${shortEventLabel(sharedGoingTitles[0])}`
  } else if (sharedGoingTitles.length >= 1) {
    matchReason = `Going to ${shortEventLabel(sharedGoingTitles[0])}`
  } else if (sharedInterests.length === 1) {
    matchReason = `Shared interest: ${sharedInterests[0]}${sameLocation ? ` · ${person.location}` : ""}`
  } else if (sharedSavedTitles.length >= 1) {
    matchReason = `Both saved ${shortEventLabel(sharedSavedTitles[0])}`
  } else if (sharedCategories.length >= 1) {
    matchReason = `${sharedCategories[0]}${sameLocation ? ` · ${person.location}` : ""}`
  } else if (mutualFriendCount >= 1) {
    matchReason = `${mutualFriendCount} mutual ${mutualFriendCount === 1 ? "friend" : "friends"}${sameLocation ? ` · ${person.location}` : ""}`
  } else if (sameLocation) {
    matchReason = `Also in ${person.location}`
  }

  return {
    score,
    sharedInterests,
    sharedCategories,
    sharedGoingTitles,
    sharedSavedTitles,
    mutualFriendCount,
    sameLocation,
    matchReason,
  }
}

const getLocalTodayIso = (): string => formatLocalIsoDate(getLocalTodayStart())

const parseIsoLocalDate = (isoDate: string): Date => {
  const [y, m, d] = isoDate.split("-").map(Number)
  return new Date(y, m - 1, d)
}

function useLocalTodayIso(): string {
  const [todayIso, setTodayIso] = useState(() => getLocalTodayIso())

  useEffect(() => {
    const now = new Date()
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      1,
    )
    const delay = Math.max(1000, nextMidnight.getTime() - now.getTime())
    const timer = window.setTimeout(() => {
      setTodayIso(getLocalTodayIso())
    }, delay)
    return () => window.clearTimeout(timer)
  }, [todayIso])

  return todayIso
}

function matchesQuickDate(
  filter: string,
  date: string,
  time: string,
  today: Date,
): boolean {
  if (filter === "Tonight") {
    return date === formatLocalIsoDate(today) && Number(time.split(":")[0]) >= 18
  }
  // The current week ends on Sunday, including when today is Sunday.
  const sunday = new Date(today)
  sunday.setDate(today.getDate() + (7 - today.getDay()) % 7)
  const saturday = new Date(sunday)
  saturday.setDate(sunday.getDate() - 1)
  return date === formatLocalIsoDate(saturday) || date === formatLocalIsoDate(sunday)
}

const resolveEventIsoDate = (
  event: EventItem,
  referenceDate = getLocalTodayStart(),
): string => {
  if (event.dateValue && /^\d{4}-\d{2}-\d{2}$/.test(event.dateValue)) {
    return event.dateValue
  }
  const match = event.date.match(
    /(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)/i,
  )
  if (match) {
    const dayNum = Number(match[1])
    const monthToken = match[2].toLowerCase()
    const monthMap: Record<string, number> = {
      jan: 1,
      feb: 2,
      mar: 3,
      apr: 4,
      may: 5,
      jun: 6,
      jul: 7,
      aug: 8,
      sep: 9,
      sept: 9,
      oct: 10,
      nov: 11,
      dec: 12,
    }
    const currentMonth = referenceDate.getMonth() + 1
    const monthNum = monthMap[monthToken] || currentMonth
    const year =
      monthNum < currentMonth
        ? referenceDate.getFullYear() + 1
        : referenceDate.getFullYear()
    return `${year}-${pad2(monthNum)}-${pad2(dayNum)}`
  }
  return formatLocalIsoDate(referenceDate)
}

const parseEventLocalDate = (
  event: EventItem,
  referenceDate = getLocalTodayStart(),
): Date => parseIsoLocalDate(resolveEventIsoDate(event, referenceDate))

const isEventPast = (
  event: EventItem,
  todayStart = getLocalTodayStart(),
): boolean =>
  interval({...event,dateValue:resolveEventIsoDate(event,todayStart)})[1] <= Math.max(todayStart.getTime(),Date.now())

const parseEventStartMinutes = (timeStr: string): number => {
  const match = timeStr.match(/(\d{1,2}):(\d{2})/)
  if (!match) return 0
  return Number(match[1]) * 60 + Number(match[2])
}

const splitAttendingEvents = (
  attendingList: EventItem[],
  todayStart = getLocalTodayStart(),
): { upcoming: EventItem[]; attended: EventItem[] } => {
  const upcoming: EventItem[] = []
  const attended: EventItem[] = []
  attendingList.forEach((event) => {
    if (isEventPast(event, todayStart)) {
      attended.push(event)
    } else {
      upcoming.push(event)
    }
  })
  upcoming.sort(
    (left, right) =>
      resolveEventIsoDate(left, todayStart).localeCompare(
        resolveEventIsoDate(right, todayStart),
      ) ||
      parseEventStartMinutes(left.time) - parseEventStartMinutes(right.time) ||
      left.title.localeCompare(right.title),
  )
  attended.sort(
    (left, right) =>
      resolveEventIsoDate(right, todayStart).localeCompare(
        resolveEventIsoDate(left, todayStart),
      ) ||
      parseEventStartMinutes(left.time) - parseEventStartMinutes(right.time) ||
      left.title.localeCompare(right.title),
  )
  return { upcoming, attended }
}

const sortAttendingEventsChronologically = (
  attendingList: EventItem[],
  todayStart = getLocalTodayStart(),
): EventItem[] => {
  const { upcoming, attended } = splitAttendingEvents(attendingList, todayStart)
  return [...upcoming, ...attended]
}

const mergeAttendedEventHistory = (
  attendedEvents: EventItem[],
  seedPastEvents: EventItem[],
  todayStart = getLocalTodayStart(),
): EventItem[] => {
  const byId = new Map<string, EventItem>()
  attendedEvents.forEach((event) => {
    byId.set(event.id, event)
  })
  seedPastEvents.forEach((event) => {
    if (!byId.has(event.id)) {
      byId.set(event.id, event)
    }
  })
  return Array.from(byId.values()).sort(
    (left, right) =>
      resolveEventIsoDate(right, todayStart).localeCompare(
        resolveEventIsoDate(left, todayStart),
      ) ||
      parseEventStartMinutes(left.time) - parseEventStartMinutes(right.time) ||
      left.title.localeCompare(right.title),
  )
}

let namespace = ""
const safeSetLocalStorage = (key: string, value: string): boolean => {
  try {
    localStorage.setItem(namespace+key, value)
    return true
  } catch {
    return false
  }
}

const safeGetLocalStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(namespace+key)
  } catch {
    return null
  }
}

const safeSetSessionStorage = (key: string, value: string): boolean => {
  try {
    sessionStorage.setItem(namespace+key, value)
    return true
  } catch {
    return false
  }
}

const safeGetSessionStorage = (key: string): string | null => {
  try {
    return sessionStorage.getItem(namespace+key)
  } catch {
    return null
  }
}

const persistUserProfile = (profile: UserProfile): boolean => {
  if (safeSetLocalStorage("plug-user-profile", JSON.stringify(profile))) {
    return true
  }
  const compactPrimary = profile.primaryPhoto
    ? [profile.primaryPhoto]
    : profile.photos.slice(0, 1)
  if (
    safeSetLocalStorage(
      "plug-user-profile",
      JSON.stringify({
        ...profile,
        photos: compactPrimary,
        primaryPhoto: compactPrimary[0] || "",
      }),
    )
  ) {
    return true
  }
  const nonDataPhotos = profile.photos.filter(
    (photo) => !photo.startsWith("data:"),
  )
  const nonDataPrimary = profile.primaryPhoto.startsWith("data:")
    ? nonDataPhotos[0] || ""
    : profile.primaryPhoto
  return safeSetLocalStorage(
    "plug-user-profile",
    JSON.stringify({
      ...profile,
      photos: nonDataPhotos,
      primaryPhoto: nonDataPrimary,
    }),
  )
}

const readImageFileAsCompressedDataUrl = (
  file: File,
  maxDimension = 900,
  quality = 0.76,
): Promise<string> =>
  new Promise((resolve) => {
    const reader = new FileReader()
    reader.onerror = () => resolve("")
    reader.onload = () => {
      const rawDataUrl = String(reader.result || "")
      if (!rawDataUrl || file.type === "image/svg+xml") {
        resolve(rawDataUrl)
        return
      }
      const img = new Image()
      img.onload = () => {
        try {
          const width = img.naturalWidth || img.width
          const height = img.naturalHeight || img.height
          if (!width || !height) {
            resolve(rawDataUrl)
            return
          }
          const scale = Math.min(1, maxDimension / Math.max(width, height))
          const targetWidth = Math.max(1, Math.round(width * scale))
          const targetHeight = Math.max(1, Math.round(height * scale))
          const canvas = document.createElement("canvas")
          canvas.width = targetWidth
          canvas.height = targetHeight
          const ctx = canvas.getContext("2d")
          if (!ctx) {
            resolve(rawDataUrl)
            return
          }
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight)
          const compressed = canvas.toDataURL("image/jpeg", quality)
          resolve(
            compressed && compressed.length < rawDataUrl.length
              ? compressed
              : rawDataUrl,
          )
        } catch {
          resolve(rawDataUrl)
        }
      }
      img.onerror = () => resolve(rawDataUrl)
      img.src = rawDataUrl
    }
    reader.readAsDataURL(file)
  })

const addDaysToIso = (isoDate: string, days: number): string => {
  const [y, m, d] = isoDate.split("-").map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + days))
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
}

const buildGoogleCalendarUrl = (event: EventItem): string => {
  const startIso = resolveEventIsoDate(event)
  const startCompact = startIso.replace(/-/g, "")
  const rangeMatch = event.time.match(
    /(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/,
  )
  let datesParam = `${startCompact}/${addDaysToIso(startIso, 1).replace(/-/g, "")}`

  if (rangeMatch) {
    const sh = Number(rangeMatch[1])
    const sm = Number(rangeMatch[2])
    const eh = Number(rangeMatch[3])
    const em = Number(rangeMatch[4])
    const endIso =
      eh * 60 + em <= sh * 60 + sm ? addDaysToIso(startIso, 1) : startIso
    datesParam = `${startCompact}T${pad2(sh)}${pad2(sm)}00/${endIso.replace(/-/g, "")}T${pad2(eh)}${pad2(em)}00`
  } else {
    const singleMatch = event.time.match(/(\d{1,2}):(\d{2})/)
    if (singleMatch) {
      const sh = Number(singleMatch[1])
      const sm = Number(singleMatch[2])
      const totalEnd = sh * 60 + sm + 120
      const endIso =
        totalEnd >= 24 * 60 ? addDaysToIso(startIso, 1) : startIso
      const eh = Math.floor((totalEnd % (24 * 60)) / 60)
      const em = totalEnd % 60
      datesParam = `${startCompact}T${pad2(sh)}${pad2(sm)}00/${endIso.replace(/-/g, "")}T${pad2(eh)}${pad2(em)}00`
    }
  }

  const location = [event.venue, event.location].filter(Boolean).join(", ")
  const priceNote = event.price === 0 ? "Free" : `€${event.price}`
  const details = `${event.description}\n\nCategory: ${event.category} · ${priceNote}`
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: datesParam,
    details,
    location,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

const initialMessages: Message[] = [
  {
    id: 1,
    text: "Hey Alexandra! Glad we matched for The Maple Tones.",
    mine: false,
    time: "18:42",
  },
  {
    id: 2,
    text: "Me too! I've been meaning to see them live for ages.",
    mine: true,
    time: "18:44",
  },
  {
    id: 3,
    text: "Want to meet outside The Loft around 7:40?",
    mine: false,
    time: "18:45",
  },
]

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    plug: (
      <>
        <path d="M8 3v5M16 3v5M6 8h12v2a6 6 0 0 1-6 6v5" />
        <path d="M9 21h6" />
      </>
    ),
    home: (
      <>
        <path d="m3 11 9-8 9 8" />
        <path d="M5 10v10h14V10M9 20v-6h6v6" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.4 8.6-2 4.8-4.8 2 2-4.8 4.8-2Z" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.7-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8Z" />
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
      </>
    ),
    chat: (
      <path d="M21 14a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v7Z" />
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    ticket: (
      <>
        <path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 0 0-4V4H3v4Z" />
        <path d="M13 5v2M13 10v2M13 15v1" />
      </>
    ),
    arrow: <path d="m15 18-6-6 6-6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    tune: (
      <>
        <path d="M4 6h10M18 6h2M4 12h3M11 12h9M4 18h9M17 18h3" />
        <circle cx="16" cy="6" r="2" />
        <circle cx="9" cy="12" r="2" />
        <circle cx="15" cy="18" r="2" />
      </>
    ),
    spark: (
      <path d="m12 2 1.5 5.2L19 9l-5.5 1.8L12 16l-1.5-5.2L5 9l5.5-1.8L12 2Z" />
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    send: <path d="m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2" />,
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </>
    ),
    more: (
      <>
        <circle cx="5" cy="12" r="1" fill="currentColor" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
        <circle cx="19" cy="12" r="1" fill="currentColor" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
    eye: (
      <>
        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    "eye-off": (
      <>
        <path d="m3 3 18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a15 15 0 0 1-2.1 2.8M6.2 6.2C3.8 7.8 2.5 12 2.5 12s3.5 6 9.5 6a9.8 9.8 0 0 0 3.8-.8M10.3 10.3a2.5 2.5 0 0 0 3.4 3.4" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V4M7 9l5-5 5 5" />
        <path d="M5 15v4h14v-4" />
      </>
    ),
    shield: <path d="M12 3 4.5 6v5.5c0 4.6 3.2 7.8 7.5 9.5 4.3-1.7 7.5-4.9 7.5-9.5V6L12 3Z" />,
    share: (
      <>
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.7 10.6 6.6-4.1M8.7 13.4l6.6 4.1" />
      </>
    ),
    "user-plus": (
      <>
        <circle cx="9" cy="8" r="4" />
        <path d="M2.5 21a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6" />
      </>
    ),
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function Logo({ small = false }: { small?: boolean }) {
  return (
    <div className={`logo ${small ? "logo-small" : ""}`}>
      <span className="logo-mark">
        <Icon name="plug" size={small ? 18 : 23} />
      </span>
      {!small && <span>PLUG</span>}
    </div>
  )
}

function Button({
  children,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "soft"
}) {
  return (
    <button className={`btn btn-${variant}`} {...props}>
      {children}
    </button>
  )
}

function TopHeader({
  title,
  back,
  action,
}: {
  title?: string
  back?: () => void
  action?: React.ReactNode
}) {
  return (
    <header className="top-header">
      {back ? (
        <button className="round-button" onClick={back} aria-label="Go back">
          <Icon name="arrow" />
        </button>
      ) : (
        <Logo small />
      )}
      {title && <strong>{title}</strong>}
      <div className="header-action">{action}</div>
    </header>
  )
}

function BottomNav({
  active,
  navigate,
  unread,
}: {
  active: Screen
  navigate: (screen: Screen) => void
  unread: boolean
}) {
  const items: { screen: Screen; label: string; icon: IconName }[] = [
    { screen: "home", label: "Home", icon: "home" },
    { screen: "explore", label: "Explore", icon: "search" },
    { screen: "messages", label: "Matches", icon: "chat" },
    { screen: "profile", label: "Profile", icon: "user" },
  ]
  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <button
          key={item.screen}
          aria-current={active === item.screen ? "page" : undefined}
          className={active === item.screen ? "active" : ""}
          onClick={() => navigate(item.screen)}
        >
          <span>
            <Icon name={item.icon} />
            {item.screen === "messages" && unread && <i />}
          </span>
          {item.label}
        </button>
      ))}
    </nav>
  )
}

function Welcome({
  onSignUp,
  onLogin,
}: {
  onSignUp: () => void
  onLogin: () => void
}) {
  return (
    <main className="welcome">
      <div className="welcome-copy">
        <Logo />
        <div className="kicker">
          <span />
          Local discoveries, better together
        </div>
        <h1>
          Your next plan
          <br />
          starts with a <em>PLUG.</em>
        </h1>
        <p>
          Find the event. Find your people. Turn “maybe next time” into a night
          you’ll remember.
        </p>
        <Button onClick={onSignUp}>
          Plug me in <Icon name="chevron" />
        </Button>
        <button className="welcome-login" onClick={onLogin}>
          Already have an account? <strong>Log in</strong>
        </button>
      </div>
      <div className="welcome-photo">
        <img
          src="https://images.unsplash.com/photo-1559228461-4fa1e7eb677c?auto=format&fit=crop&w=900&q=85"
          alt="Friends enjoying a live concert together"
        />
        <div className="welcome-float">
          <span>
            <Icon name="users" />
          </span>
          <div>
            <small>Find a buddy</small>
            <strong>28 people want to go</strong>
            <p>The Maple Tones · {events[0].date}</p>
          </div>
        </div>
        <div className="welcome-quote">
          Good events.
          <br />
          <em>Better company.</em>
        </div>
      </div>
    </main>
  )
}

function AuthScreen({
  mode,
  back,
  switchMode,
  complete,
  profile,
  requestPhotoPermission,
}: {
  mode: "login" | "signup"
  back: () => void
  switchMode: () => void
  complete: (details: AuthDetails) => void
  profile: UserProfile
  requestPhotoPermission: (onAllow: () => void) => void
}) {
  const signingUp = mode === "signup"
  const photoInput = useRef<HTMLInputElement>(null)
  const [displayName, setDisplayName] = useState(
    signingUp ? "" : profile.name,
  )
  const [username, setUsername] = useState(
    signingUp ? "" : profile.username,
  )
  const [email, setEmail] = useState(signingUp ? "" : profile.email)
  const [profilePhoto, setProfilePhoto] = useState("")
  const [age, setAge] = useState("")
  const [location, setLocation] = useState("")
  const [bio, setBio] = useState("")
  const [detail, setDetail] = useState("")
  const [selectedInterests, setSelectedInterests] = useState<string[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [customInterest, setCustomInterest] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const emailValid = /^\S+@\S+\.\S+$/.test(email)
  const passwordValid = password.length >= 8
  const formValid = signingUp
    ? Boolean(
        displayName.trim() &&
          username.trim().replace(/^@/, "") &&
          emailValid &&
          Number(age) >= 18 &&
          location.trim() &&
          bio.trim() &&
          detail.trim() &&
          selectedInterests.length > 0 &&
          selectedCategories.length > 0 &&
          (!selectedInterests.includes("Other") || customInterest.trim()) &&
          passwordValid &&
          password === confirmPassword &&
          accepted,
      )
    : emailValid && Boolean(password)
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (formValid) {
      if (!signingUp) {
        complete({email: email.trim()})
        return
      }
      complete({
        name: displayName.trim(),
        username: username.trim().replace(/^@/, ""),
        email: email.trim(),
        profilePhoto: profilePhoto || undefined,
        age: Number(age),
        location: location.trim(),
        bio: bio.trim(),
        detail: detail.trim(),
        interests: selectedInterests,
        favoriteCategories: selectedCategories,
        customInterest: customInterest.trim(),
      })
    }
  }
  const chooseProfilePhoto = () =>
    requestPhotoPermission(() => photoInput.current?.click())
  const readProfilePhoto = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return
    void readImageFileAsCompressedDataUrl(file).then((photo) => {
      if (photo) setProfilePhoto(photo)
    })
  }
  return (
    <div className="screen auth-screen">
      <header className="auth-header">
        <button className="round-button" onClick={back} aria-label="Go back">
          <Icon name="arrow" />
        </button>
        <Logo small />
        <span />
      </header>
      <main>
        <div className="auth-heading">
          <div className="kicker">
            <Icon name="spark" size={14} />
            {signingUp ? "Join the community" : "Welcome back"}
          </div>
          <h1>
            {signingUp ? (
              <>Your next plan starts <em>here.</em></>
            ) : (
              <>Good to see you <em>again.</em></>
            )}
          </h1>
          <p>
            {signingUp
              ? "Create your profile and start finding events and people worth showing up for."
              : "Log in to see your plans, matches, and conversations."}
          </p>
        </div>
        <form className="auth-form" onSubmit={submit} noValidate>
          <p className="required-note">Local demo · Use fictional details and a test password. <b>*</b> Required fields</p>
          {signingUp && (
            <>
              <div className="auth-identity-row">
                <label>
                  <span className="field-label">Name <b>*</b></span>
                  <span className={`auth-input ${submitted && !displayName.trim() ? "field-error" : ""}`}>
                    <Icon name="user" size={18} />
                    <input
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      placeholder="Display name"
                      autoComplete="name"
                    />
                  </span>
                  {submitted && !displayName.trim() && (
                    <small>Please enter your name.</small>
                  )}
                </label>
                <label>
                  <span className="field-label">Username <b>*</b></span>
                  <span className={`auth-input ${submitted && !username.trim().replace(/^@/, "") ? "field-error" : ""}`}>
                    <b>@</b>
                    <input
                      value={username}
                      onChange={(event) =>
                        setUsername(
                          event.target.value.replace(/^@/, "").replace(/\s+/g, ""),
                        )
                      }
                      placeholder="username"
                      autoComplete="username"
                    />
                  </span>
                  {submitted && !username.trim().replace(/^@/, "") && (
                    <small>Please choose a username.</small>
                  )}
                </label>
              </div>
              <div className="auth-photo-field">
                <input
                  ref={photoInput}
                  type="file"
                  accept="image/*"
                  onChange={(event) => readProfilePhoto(event.target.files?.[0])}
                />
                {profilePhoto ? (
                  <img src={profilePhoto} alt="New profile preview" />
                ) : (
                  <span><Icon name="user" size={19} /></span>
                )}
                <div>
                  <strong>Profile photo <small>(optional)</small></strong>
                  <p>You can add more photos from your profile later.</p>
                </div>
                <button type="button" onClick={chooseProfilePhoto}>
                  {profilePhoto ? "Replace" : "Upload"}
                </button>
              </div>
            </>
          )}
          <label>
            <span className="field-label">Email address <b>*</b></span>
            <span className={`auth-input ${submitted && !emailValid ? "field-error" : ""}`}>
              <Icon name="mail" size={18} />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </span>
            {submitted && !emailValid && (
              <small>Enter a valid email address.</small>
            )}
          </label>
          <label>
            <span className="auth-label-row">
              <span className="field-label">Password <b>*</b></span>
              {!signingUp && <small>Demo only · Any test password</small>}
            </span>
            <span className={`auth-input ${submitted && (signingUp ? !passwordValid : !password) ? "field-error" : ""}`}>
              <Icon name="lock" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={signingUp ? "At least 8 characters" : "Your password"}
                autoComplete={signingUp ? "new-password" : "current-password"}
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <Icon name={showPassword ? "eye-off" : "eye"} size={18} />
              </button>
            </span>
            {submitted && signingUp && !passwordValid && (
              <small>Password must be at least 8 characters.</small>
            )}
            {submitted && !signingUp && !password && (
              <small>Please enter your password.</small>
            )}
          </label>
          {signingUp && (
            <label>
              <span className="field-label">Confirm password <b>*</b></span>
              <span className={`auth-input ${submitted && password !== confirmPassword ? "field-error" : ""}`}>
                <Icon name="lock" size={18} />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter it once more"
                  autoComplete="new-password"
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  <Icon
                    name={showConfirmPassword ? "eye-off" : "eye"}
                    size={18}
                  />
                </button>
              </span>
              {submitted && password !== confirmPassword && (
                <small>Passwords need to match.</small>
              )}
            </label>
          )}
          {signingUp && (
            <section className="onboarding-profile-fields">
              <div className="onboarding-section-heading">
                <span>Complete your profile</span>
                <p>These details will appear on your profile card.</p>
              </div>
              <div className="auth-identity-row">
                <label>
                  <span className="field-label">Age <b>*</b></span>
                  <span className={`auth-input ${submitted && Number(age) < 18 ? "field-error" : ""}`}>
                    <input
                      type="number"
                      min="18"
                      max="99"
                      value={age}
                      onChange={(event) => setAge(event.target.value)}
                      placeholder="18+"
                    />
                  </span>
                </label>
                <label>
                  <span className="field-label">City <b>*</b></span>
                  <span className={`auth-input ${submitted && !location.trim() ? "field-error" : ""}`}>
                    <Icon name="pin" size={16} />
                    <input
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      placeholder="Your city"
                    />
                  </span>
                </label>
              </div>
              <label className="onboarding-text-field">
                <span className="field-label">Bio <b>*</b></span>
                <textarea
                  className={submitted && !bio.trim() ? "field-error" : ""}
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  placeholder="A short introduction for your profile card"
                  rows={3}
                />
              </label>
              <label className="onboarding-text-field">
                <span className="field-label">
                  What are events with you like? <b>*</b>
                </span>
                <textarea
                  className={submitted && !detail.trim() ? "field-error" : ""}
                  value={detail}
                  onChange={(event) => setDetail(event.target.value)}
                  placeholder="Share your event-going style"
                  rows={3}
                />
                {submitted && !detail.trim() && (
                  <small className="field-error-message">
                    Add a little detail about your event-going style.
                  </small>
                )}
              </label>
              <div className="onboarding-choice-field">
                <span className="field-label">My interests <b>*</b></span>
                <p>Choose everything that sounds like you.</p>
                <div className="onboarding-chip-list">
                  {interestOptions.map((interest) => (
                    <button
                      type="button"
                      key={interest}
                      className={
                        selectedInterests.includes(interest) ? "selected" : ""
                      }
                      onClick={() => {
                        setSelectedInterests((current) =>
                          current.includes(interest)
                            ? current.filter((item) => item !== interest)
                            : [...current, interest],
                        )
                        if (
                          interest === "Other" &&
                          selectedInterests.includes("Other")
                        ) {
                          setCustomInterest("")
                        }
                      }}
                    >
                      {selectedInterests.includes(interest) && (
                        <Icon name="check" size={11} />
                      )}
                      {interest}
                    </button>
                  ))}
                </div>
                {selectedInterests.includes("Other") && (
                  <label className="custom-interest-field">
                    <span>Custom interest</span>
                    <input
                      value={customInterest}
                      onChange={(event) => setCustomInterest(event.target.value)}
                      placeholder="e.g. Language exchange"
                    />
                  </label>
                )}
                {submitted &&
                  (!selectedInterests.length ||
                    (selectedInterests.includes("Other") &&
                      !customInterest.trim())) && (
                    <small className="field-error-message">
                      Choose an interest and complete your custom option.
                    </small>
                  )}
              </div>
              <div className="onboarding-choice-field">
                <span className="field-label">
                  Favorite event categories <b>*</b>
                </span>
                <p>We’ll use these to shape your recommendations.</p>
                <div className="onboarding-chip-list">
                  {categoryOptions.map((category) => (
                    <button
                      type="button"
                      key={category.label}
                      className={
                        selectedCategories.includes(category.label)
                          ? "selected"
                          : ""
                      }
                      onClick={() =>
                        setSelectedCategories((current) =>
                          current.includes(category.label)
                            ? current.filter((item) => item !== category.label)
                            : [...current, category.label],
                        )
                      }
                    >
                      {selectedCategories.includes(category.label) && (
                        <Icon name="check" size={11} />
                      )}
                      {category.label}
                    </button>
                  ))}
                </div>
                {submitted && !selectedCategories.length && (
                    <small className="field-error-message">
                      Choose at least one category.
                    </small>
                )}
              </div>
            </section>
          )}
          {signingUp && (
            <label className={`terms-check ${submitted && !accepted ? "has-error" : ""}`}>
              <input
                type="checkbox"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
              />
              <span>
                I agree to PLUG’s <strong>Terms of Use</strong> and{" "}
                <strong>Privacy Policy</strong>.
                <b className="required-asterisk"> *</b>
                {submitted && !accepted && (
                  <small className="field-error-message">Please accept the terms to continue.</small>
                )}
              </span>
            </label>
          )}
          <Button type="submit">
            {signingUp ? "Create my account" : "Log in"}
            <Icon name="chevron" size={17} />
          </Button>
        </form>
        <div className="auth-divider"><span>or</span></div>
        <button
          className="social-auth-button"
          onClick={() => complete({email:defaultUserProfile.email,demo:true})}
        >
          <Icon name="user" />
          Continue with demo profile
        </button>
        <p className="auth-switch">
          {signingUp ? "Already on PLUG?" : "New to PLUG?"}
          <button onClick={switchMode}>
            {signingUp ? "Log in" : "Create an account"}
          </button>
        </p>
      </main>
    </div>
  )
}

function ChangePassword({
  back,
  complete,
}: {
  back: () => void
  complete: () => void
}) {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [visible, setVisible] = useState({
    current: false,
    next: false,
    confirm: false,
  })
  const [submitted, setSubmitted] = useState(false)
  const valid =
    currentPassword.length > 0 &&
    newPassword.length >= 8 &&
    newPassword === confirmPassword
  const fields = [
    {
      key: "current" as const,
      label: "Current password",
      value: currentPassword,
      setValue: setCurrentPassword,
      error: !currentPassword ? "Enter your current password." : "",
    },
    {
      key: "next" as const,
      label: "New password",
      value: newPassword,
      setValue: setNewPassword,
      error:
        newPassword.length < 8
          ? "Your new password must be at least 8 characters."
          : "",
    },
    {
      key: "confirm" as const,
      label: "Confirm new password",
      value: confirmPassword,
      setValue: setConfirmPassword,
      error:
        newPassword !== confirmPassword
          ? "The new passwords need to match."
          : "",
    },
  ]
  return (
    <div className="screen auth-screen">
      <TopHeader title="Change password" back={back} />
      <main>
        <div className="auth-heading compact">
          <div className="kicker">
            <Icon name="lock" size={14} />
            Account security
          </div>
          <h1>Choose a new <em>password.</em></h1>
          <p>Demo only. This checks the form without changing any credentials.</p>
        </div>
        <form
          className="auth-form"
          onSubmit={(event) => {
            event.preventDefault()
            setSubmitted(true)
            if (valid) complete()
          }}
        >
          <p className="required-note">Local demo · Use fictional details and a test password. <b>*</b> Required fields</p>
          {fields.map((field) => (
            <label key={field.key}>
              <span className="field-label">{field.label} <b>*</b></span>
              <span className={`auth-input ${submitted && field.error ? "field-error" : ""}`}>
                <Icon name="lock" size={18} />
                <input
                  type={visible[field.key] ? "text" : "password"}
                  value={field.value}
                  onChange={(event) => field.setValue(event.target.value)}
                  autoComplete={
                    field.key === "current"
                      ? "current-password"
                      : "new-password"
                  }
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() =>
                    setVisible((current) => ({
                      ...current,
                      [field.key]: !current[field.key],
                    }))
                  }
                  aria-label={
                    visible[field.key] ? "Hide password" : "Show password"
                  }
                >
                  <Icon
                    name={visible[field.key] ? "eye-off" : "eye"}
                    size={18}
                  />
                </button>
              </span>
              {submitted && field.error && <small>{field.error}</small>}
            </label>
          ))}
          <Button type="submit">Check form <Icon name="check" /></Button>
        </form>
      </main>
    </div>
  )
}

function PermissionDialog({
  permission,
  allow,
  deny,
}: {
  permission: PermissionName
  allow: () => void
  deny: () => void
}) {
  const copy = {
    location: {
      title: "Allow location access?",
      text: "PLUG uses your location to show nearby events and calculate distance. You can still search manually if you decline.",
      icon: "pin" as IconName,
    },
    photos: {
      title: "Allow photo access?",
      text: "PLUG needs photo access only when you choose an event cover or profile picture.",
      icon: "upload" as IconName,
    },
    notifications: {
      title: "Allow notifications?",
      text: "Get friend requests, event invitations, messages, and important updates. You can change this later in Settings.",
      icon: "bell" as IconName,
    },
  }[permission]
  return (
    <div className="permission-layer">
      <section className="permission-dialog">
        <span><Icon name={copy.icon} /></span>
        <small>PLUG would like to</small>
        <h2>{copy.title}</h2>
        <p>{copy.text}</p>
        <button onClick={allow}>Allow</button>
        <button onClick={deny}>Don’t Allow</button>
      </section>
    </div>
  )
}

function ShareEventSheet({
  event,
  friends,
  close,
  send,
}: {
  event: EventItem
  friends: Person[]
  close: () => void
  send: (ids: string[]) => void
}) {
  const [selected, setSelected] = useState<string[]>([])
  const invitation=[event.title,event.date+" · "+event.time,event.venue+", "+event.location,event.booking,externalLink(event.bookingUrl),"Let me know if you want to go together!"].filter(Boolean).join("\n")
  return (
    <div className="sheet-layer" onClick={close}>
      <section className="share-sheet" onClick={(click) => click.stopPropagation()}>
        <span className="sheet-handle" />
        <div className="sheet-heading">
          <div>
            <small>Group plan · Local demo</small>
            <h2>Invite friends</h2>
          </div>
          <button onClick={close}><Icon name="close" /></button>
        </div>
        <div className="share-event-preview">
          <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
          <span>
            <strong>{event.title}</strong>
            <p>{event.date} · {event.venue}</p>
          </span>
        </div>
        <details className="plan-panel">
          <summary>Copy an invitation for another app</summary>
          <textarea aria-label="Invitation text" readOnly rows={5} value={invitation} onFocus={e=>e.target.select()}/>
        </details>
        <p className="share-helper">Choose friends to add the event to their demo chats. No bookings are made.</p>
        <div className="share-friend-list">
          {friends.map((friend) => {
            const active = selected.includes(friend.id)
            return (
              <button
                key={friend.id}
                className={active ? "selected" : ""}
                onClick={() =>
                  setSelected((current) =>
                    active
                      ? current.filter((id) => id !== friend.id)
                      : [...current, friend.id],
                  )
                }
              >
                <img src={friend.image} alt="" />
                <span><strong>{friend.name}</strong><small>Friend</small></span>
                <i>{active && <Icon name="check" size={14} />}</i>
              </button>
            )
          })}
        </div>
        <Button disabled={!selected.length} onClick={() => send(selected)}>
          <Icon name="send" size={17} />
          Invite{selected.length > 1 ? ` ${selected.length} friends` : ""}
        </Button>
      </section>
    </div>
  )
}

function NotificationsScreen({
  notices,
  reminders,groups,listings,
  back,
  requests,
  accept,
  decline,
  openPerson,
  openEvent,
  openMessages,
  matched,
  matchedPerson,
  openMatch,
}: {
  back: () => void
  notices:EventNotice[]
  reminders: EventItem[]
  listings: EventItem[]
  groups: Record<string,string[]>
  requests: Person[]
  accept: (id: string) => void
  decline: (id: string) => void
  openPerson: (person: Person) => void
  openEvent: (event: EventItem) => void
  openMessages: () => void
  matched: boolean
  matchedPerson: Person
  openMatch: () => void
}) {
  return (
    <div className="screen notifications-screen">
      <TopHeader title="Notifications" back={back} />
      <main>
        <div className="notifications-heading">
          <span className="home-section-label">What’s happening</span>
          <h1>Your activity</h1>
          <p>Friend updates, event invitations, and messages all live here.</p>
        </div>
        <div className="notification-list">
          {notices.map((notice,index)=>{
            const listing=listings.find(e=>e.id===notice.id)
            return <button key={notice.id+":"+index} className="notification-item event-update" disabled={!listing} onClick={()=>listing && openEvent(listing)}>
              <Icon name="info"/>
              <div><small>Organizer update</small><strong>{notice.title}</strong>
              {notice.lines.map(line=><p key={line}>{line}</p>)}</div>
              {listing && <Icon name="chevron"/>}
            </button>
          })}
          {reminders.map(e=><button key={e.id} className="notification-item" onClick={()=>openEvent(e)}>
            <Icon name="calendar"/><div><strong>{e.title}</strong>
            <p>{e.date} · {e.time} · {e.venue}</p>
            <small>{reminders.some(other=>overlaps(e,other))?"Calendar conflict":interval(e)[0]<=Date.now()?"Happening now":interval(e)[0]-Date.now()<86400000?"Starts within 24 hours":"Upcoming plan"}</small></div>
          </button>)}
          {listings.filter(e=>groups[e.id]?.length && !isEventPast(e)).map(e=>
            <button className="notification-item" key={"group"+e.id} onClick={()=>openEvent(e)}>
              <Icon name="users"/><div><strong>Group plan · {e.title}</strong><p>Invited {people.filter(p=>groups[e.id].includes(p.id)).map(p=>p.name).join(", ")}</p></div>
            </button>)}

          {matched && (
            <button className="notification-item match-notification unread" onClick={openMatch}>
              <span className="notification-icon"><Icon name="heart" /></span>
              <div>
                <p><strong>You matched with {matchedPerson.name}!</strong></p>
                <small>Tap to open your event conversation</small>
              </div>
              <Icon name="chevron" />
            </button>
          )}
          {requests.map((person) => (
            <article className="notification-item friend-request unread" key={person.id}>
              <button onClick={() => openPerson(person)}>
                <img src={person.image} alt="" />
              </button>
              <div>
                <p><strong>{person.name}</strong> sent you a friend request.</p>
                <small>Just now</small>
                <span>
                  <button onClick={() => accept(person.id)}>Accept</button>
                  <button onClick={() => decline(person.id)}>Decline</button>
                </span>
              </div>
            </article>
          ))}
          <button className="notification-item unread" onClick={openMessages}>
            <img src={people[1].image} alt="" />
            <div>
              <p><strong>{people[1].name.split(" ")[0]} sent a new message.</strong></p>
              <small>3 hrs ago · Messages</small>
            </div>
            <Icon name="chevron" />
          </button>
        </div>
      </main>
    </div>
  )
}

function PeopleSearchScreen({
  back,
  blocked,
  status,
  action,
  decline,
  openPerson,
  profile,
  going,
  saved,
  friends,
  friendRequests,
  sentRequests,
  eventsList,
}: {
  back: () => void
  blocked: string[]
  status: (id: string) => FriendshipStatus
  action: (id: string) => void
  decline: (id: string) => void
  openPerson: (person: Person) => void
  profile: UserProfile
  going: string[]
  saved: string[]
  friends: string[]
  friendRequests: string[]
  sentRequests: string[]
  eventsList: EventItem[]
}) {
  const [query, setQuery] = useState("")
  const scoredPeople = useMemo(
    () =>
      people
        .filter((person) => !blocked.includes(person.id))
        .map((person) => ({
          person,
          match: scorePersonForProfile(
            person,
            profile,
            going,
            saved,
            friends,
            eventsList,
          ),
        })),
    [blocked, profile, going, saved, friends, eventsList],
  )
  const search = query.trim().toLowerCase()
  const suggestedPeople = useMemo(
    () =>
      scoredPeople
        .filter(({ person }) => status(person.id) === "none")
        .sort(
          (left, right) =>
            right.match.score - left.match.score ||
            right.match.sharedInterests.length -
              left.match.sharedInterests.length ||
            right.match.sharedCategories.length -
              left.match.sharedCategories.length ||
            left.person.name.localeCompare(right.person.name),
        ),
    [scoredPeople, friends, friendRequests, sentRequests],
  )
  const pendingPeople = scoredPeople.filter(
    ({ person }) =>
      friendRequests.includes(person.id) || sentRequests.includes(person.id),
  )
  const friendList = scoredPeople.filter(({ person }) =>
    friends.includes(person.id),
  )
  const searchResults = useMemo(() => {
    if (!search) return []
    return scoredPeople
      .filter(({ person }) => {
        const resolvedInterests = personInterests(person)
        return `${person.name} @${person.username} ${person.location} ${person.bio} ${resolvedInterests.join(" ")} ${person.favoriteCategories.join(" ")}`
          .toLowerCase()
          .includes(search)
      })
      .sort((left, right) => {
        const leftNameHit = matchesPersonNameOrUsernameSearch(
          left.person,
          query,
        )
          ? 1
          : 0
        const rightNameHit = matchesPersonNameOrUsernameSearch(
          right.person,
          query,
        )
          ? 1
          : 0
        return (
          rightNameHit - leftNameHit ||
          right.match.score - left.match.score ||
          left.person.name.localeCompare(right.person.name)
        )
      })
  }, [scoredPeople, search, query])

  const renderPersonCard = (
    person: Person,
    match: PersonMatchResult,
    showMatchReason: boolean,
  ) => {
    const friendship = status(person.id)
    const resolvedInterests = personInterests(person)
    const prioritizedInterests = [
      ...match.sharedInterests,
      ...resolvedInterests.filter(
        (item) => !match.sharedInterests.includes(item),
      ),
    ]
    return (
      <article key={person.id}>
        <button onClick={() => openPerson(person)}>
          <img src={person.image} alt={person.name} />
          <span>
            <strong>
              {person.name}, {person.age}
            </strong>
            <small>
              @{person.username} · {person.location}
            </small>
            <p>{person.bio}</p>
            <small className="people-directory-tags">
              {prioritizedInterests.slice(0, 2).join(" · ")}
              {person.favoriteCategories.length
                ? ` · ${person.favoriteCategories[0]}`
                : ""}
            </small>
            {showMatchReason && (
              <small className="people-match-pill">
                <Icon name="spark" size={10} />
                {match.matchReason}
              </small>
            )}
          </span>
        </button>
        <div>
          <button
            className={friendship !== "none" ? "active" : ""}
            onClick={() => action(person.id)}
          >
            {friendship === "friends"
              ? "Friends"
              : friendship === "sent"
                ? "Request Sent"
                : friendship === "incoming"
                  ? "Accept"
                  : "Add Friend"}
          </button>
          {friendship === "incoming" && (
            <button onClick={() => decline(person.id)}>Decline</button>
          )}
        </div>
      </article>
    )
  }

  return (
    <div className="screen people-directory-screen">
      <TopHeader title="Find friends" back={back} />
      <main>
        <div className="people-directory-heading">
          <span className="home-section-label">PLUG community</span>
          <h1>Search people</h1>
          <p>Find someone by name, username, or shared interests.</p>
        </div>
        <div className="people-directory-search">
          <Icon name="search" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or username"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear search">
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
        {search ? (
          searchResults.length ? (
            <div className="people-directory-results">
              <div className="people-directory-section-header">
                <span>Search results</span>
                <small>{searchResults.length} found</small>
              </div>
              {searchResults.map(({ person, match }) =>
                renderPersonCard(person, match, match.score > 0),
              )}
            </div>
          ) : (
            <EmptyState
              icon="search"
              title="No people found"
              text="Try another name, username, or interest."
            />
          )
        ) : (
          <>
            {suggestedPeople.length > 0 ? (
              <div className="people-directory-results">
                <div className="people-directory-section-header">
                  <span>Suggested for you</span>
                  <small>{suggestedPeople.length}</small>
                </div>
                {suggestedPeople.map(({ person, match }) =>
                  renderPersonCard(person, match, true),
                )}
              </div>
            ) : (
              <EmptyState
                icon="users"
                title="You're connected with everyone"
                text="New people joining PLUG in your vibe will show up here."
              />
            )}
            {pendingPeople.length > 0 && (
              <div className="people-directory-results">
                <div className="people-directory-section-header">
                  <span>Pending requests</span>
                  <small>{pendingPeople.length}</small>
                </div>
                {pendingPeople.map(({ person, match }) =>
                  renderPersonCard(person, match, false),
                )}
              </div>
            )}
            {friendList.length > 0 && (
              <div className="people-directory-results">
                <div className="people-directory-section-header">
                  <span>Your friends</span>
                  <small>{friendList.length}</small>
                </div>
                {friendList.map(({ person, match }) =>
                  renderPersonCard(person, match, false),
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function NewChatScreen({
  back,
  friends,
  startChat,
}: {
  back: () => void
  friends: Person[]
  startChat: (person: Person) => void
}) {
  const [query, setQuery] = useState("")
  const results = friends.filter((person) =>
    `${person.name} @${person.username} ${person.interests.join(" ")}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  return (
    <div className="screen people-directory-screen">
      <TopHeader title="New chat" back={back} />
      <main>
        <div className="people-directory-heading">
          <span className="home-section-label">Your friends</span>
          <h1>Start a conversation</h1>
          <p>Choose a friend and send them a message directly on PLUG.</p>
        </div>
        <div className="people-directory-search">
          <Icon name="search" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search friends"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear search">
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
        {results.length ? (
          <div className="new-chat-list">
            {results.map((friend) => (
              <button key={friend.id} onClick={() => startChat(friend)}>
                <img src={friend.image} alt="" />
                <span>
                  <strong>{friend.name}</strong>
                  <p>{friend.interests.slice(0, 2).join(" · ")}</p>
                </span>
                <span className="new-chat-icon"><Icon name="chat" size={16} /></span>
              </button>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="search"
            title="No friends found"
            text="Try another name, or find new friends first."
          />
        )}
      </main>
    </div>
  )
}

function FriendAttendance({
  event,
  compact = false,
}: {
  event: EventItem
  compact?: boolean
}) {
  const eventIndex = Math.max(
    events.findIndex((item) => item.id === event.id),
    0,
  )
  const friends = [
    people[eventIndex % people.length],
    people[(eventIndex + 1) % people.length],
  ]
  return (
    <div className={`friend-attendance ${compact ? "compact" : ""}`}>
      <span>
        {friends.map((person) => (
          <span
            key={person.id}
            className="masked-avatar attendance-avatar"
            aria-hidden="true"
          >
            {profileInitials(person.name)}
          </span>
        ))}
      </span>
      <p>
        <strong>{friends[0].name}, {friends[1].name}</strong>
        {" "}and {Math.max(event.buddyCount - 2, 1)} others are going
      </p>
    </div>
  )
}

function EventCard({
  event,
  saved,
  onSave,
  onOpen,
  onShare,
  featured = false,
  matchPercent,
}: {
  event: EventItem
  saved: boolean
  onSave: () => void
  onOpen: () => void
  onShare?: () => void
  featured?: boolean
  matchPercent?: number
}) {
  return (
    <article
      className={`event-card ${featured ? "featured" : ""}`}
      onClick={onOpen}
    >
      <div className="event-image">
        <img
          loading="lazy"
          src={event.image}
          alt={event.title}
          onError={handleEventImageError}
        />
        <span className="match-tag">
          {(featured || matchPercent !== undefined) && <Icon name="spark" size={13} />}
          {matchPercent !== undefined
            ? `${matchPercent}% match · ${event.tag}`
            : event.tag}
        </span>
        <button
          className={`save-button ${saved ? "saved" : ""}`}
          onClick={(e) => {
            e.stopPropagation()
            onSave()
          }}
          aria-label={saved ? "Remove from saved" : "Save event"}
        >
          <Icon name="heart" size={18} />
        </button>
        {onShare && (
          <button
            className="share-button"
            onClick={(click) => {
              click.stopPropagation()
              onShare()
            }}
            aria-label="Share event with friends"
          >
            <Icon name="share" size={17} />
          </button>
        )}
      </div>
      <div className="event-copy">
        <div className="event-date">
          <span>{event.date.split(",")[0]}</span>
          <strong>{event.day}</strong>
        </div>
        <div>
          <div className="event-label-row">
            <span className="category">{event.category}</span>
          </div>
          <h3>{event.title}</h3>
          <p>
            <Icon name="pin" size={14} />
            {event.venue} · {event.location}
          </p>
          <div className="event-foot">
            <span>{event.price === 0 ? "Free" : `€${event.price}`}</span>
            <span>
              <Icon name="users" size={14} />
              {event.buddyCount} looking for a buddy
            </span>
          </div>
        </div>
      </div>
      <FriendAttendance event={event} />
    </article>
  )
}

function HomeDashboard({
  eventMatchMap,
  eventsList,
  going,
  friends,
  openEvent,
  navigate,
  share,
  hasNotifications,
  unread,
  profile,
}: {
  eventsList: EventItem[]
  going: string[]
  friends: Person[]
  openEvent: (event: EventItem) => void
  navigate: (screen: Screen) => void
  share: (event: EventItem) => void
  eventMatchMap: Matches
  hasNotifications: boolean
  unread: boolean
  profile: UserProfile
}) {
  const todayIso = useLocalTodayIso()
  const todayStart = useMemo(() => parseIsoLocalDate(todayIso), [todayIso])
  const [showAllAttending, setShowAllAttending] = useState(false)
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date()
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
    }
  })
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(
    null,
  )

  const { upcoming: upcomingAttending, attended: attendedEvents } = useMemo(
    () =>
      splitAttendingEvents(
        eventsList.filter((event) => going.includes(event.id)),
        todayStart,
      ),
    [eventsList, going, todayStart, eventMatchMap],
  )
  const visibleAttending = showAllAttending
    ? upcomingAttending
    : upcomingAttending.slice(0, 1)

  const allAttendedHistory = useMemo(
    () => mergeAttendedEventHistory(attendedEvents, namespace ? [] : pastEvents, todayStart),
    [attendedEvents, todayStart],
  )

  const allCalendarEvents = useMemo(() => {
    const byId = new Map<string, EventItem>()
    upcomingAttending.forEach((event) => byId.set(event.id, event))
    allAttendedHistory.forEach((event) => {
      if (!byId.has(event.id)) {
        byId.set(event.id, event)
      }
    })
    return Array.from(byId.values())
  }, [upcomingAttending, allAttendedHistory])

  const attendingByDate = useMemo(() => {
    const map = new Map<string, EventItem[]>()
    allCalendarEvents.forEach((event) => {
      const iso = resolveEventIsoDate(event, todayStart)
      const list = map.get(iso) || []
      list.push(event)
      map.set(iso, list)
    })
    return map
  }, [allCalendarEvents, todayStart])

  const monthPrefix = `${calendarMonth.year}-${pad2(calendarMonth.month + 1)}`
  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(Date.UTC(calendarMonth.year, calendarMonth.month, 1))),
    [calendarMonth.year, calendarMonth.month],
  )
  const calendarCells = useMemo(() => {
    const firstWeekdayOffset =
      (new Date(
        Date.UTC(calendarMonth.year, calendarMonth.month, 1),
      ).getUTCDay() +
        6) %
      7
    const daysInMonth = new Date(
      Date.UTC(calendarMonth.year, calendarMonth.month + 1, 0),
    ).getUTCDate()
    const cells: (number | null)[] = Array.from(
      { length: firstWeekdayOffset },
      () => null,
    )
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(day)
    }
    return cells
  }, [calendarMonth.year, calendarMonth.month])
  const monthUpcomingCount = useMemo(
    () =>
      upcomingAttending.filter((event) =>
        resolveEventIsoDate(event, todayStart).startsWith(monthPrefix),
      ).length,
    [upcomingAttending, monthPrefix, todayStart],
  )
  const monthAttendedCount = useMemo(
    () =>
      allAttendedHistory.filter((event) =>
        resolveEventIsoDate(event, todayStart).startsWith(monthPrefix),
      ).length,
    [allAttendedHistory, monthPrefix, todayStart],
  )
  const selectedDayEvents = selectedCalendarDate
    ? attendingByDate.get(selectedCalendarDate) || []
    : []

  const shiftCalendarMonth = (delta: number) => {
    setCalendarMonth((current) => {
      const nextDate = new Date(
        Date.UTC(current.year, current.month + delta, 1),
      )
      return {
        year: nextDate.getUTCFullYear(),
        month: nextDate.getUTCMonth(),
      }
    })
    setSelectedCalendarDate(null)
  }

  const activeEvents = eventsList.filter(event=>!isEventPast(event,todayStart))

  const picks = rankedPicks(activeEvents, eventMatchMap).slice(0, 2)
  const friendActivity = friends.slice(0, Math.min(3,activeEvents.length)).map((friend, index) => ({
    friend,
    event: activeEvents[index % activeEvents.length],
    action:
      index === 0
        ? "is going"
        : index === 1
          ? "shared this event"
          : "is interested",
  }))
  return (
    <div className="screen home-screen dashboard-home">
      <header className="home-header">
        <Logo />
        <div className="home-actions">
          <button
            className="notification-button"
            onClick={() => navigate("notifications")}
            aria-label="Open notifications"
          >
            <Icon name="bell" />
            {hasNotifications && <i />}
          </button>
          <button
            className="avatar-button"
            onClick={() => navigate("profile")}
            aria-label="Open profile"
          >
            {profile.primaryPhoto ? (
              <img src={profile.primaryPhoto} alt="" />
            ) : (
              profileInitials(profile.name)
            )}
          </button>
        </div>
      </header>
      <main>
        <section className="home-intro">
          <span>Hey, {profile.name.split(" ")[0]}</span>
          <h1>Your plans, your people, <em>your PLUG.</em></h1>
        </section>
        <button
          className="home-create-hero"
          onClick={() => navigate("create-event")}
        >
          <span><Icon name="plus" size={25} /></span>
          <div>
            <small>Bring everyone together</small>
            <strong>Create an event</strong>
            <p>Turn your idea into the next plan.</p>
          </div>
          <Icon name="chevron" />
        </button>
        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <span className="home-section-label">Your calendar</span>
              <h2>Events I’m attending</h2>
            </div>
            <button onClick={() => navigate("explore")}>Find events</button>
          </div>
          {visibleAttending.length ? (
            <>
              <div className="dashboard-event-list">
                {visibleAttending.map((event) => (
                  <article key={event.id}>
                    <button onClick={() => openEvent(event)}>
                      <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
                      <span>
                        <small>{event.date} · {event.category}</small>
                        <strong>{event.title}</strong>
                        <p><Icon name="pin" size={12} /> {event.venue}</p>
                      </span>
                      <Icon name="chevron" />
                    </button>
                    <button onClick={() => share(event)} aria-label="Share event">
                      <Icon name="share" size={16} />
                    </button>
                  </article>
                ))}
              </div>
              {upcomingAttending.length > 1 && (
                <button
                  type="button"
                  className="attending-expand-toggle"
                  onClick={() => setShowAllAttending((current) => !current)}
                  aria-expanded={showAllAttending}
                >
                  <span>
                    {showAllAttending
                      ? "Show only nearest event"
                      : `Show all events I'm attending (${upcomingAttending.length})`}
                  </span>
                  <Icon name="chevron" size={12} />
                </button>
              )}
            </>
          ) : (
            <button className="upcoming-empty" onClick={() => navigate("explore")}>
              <span><Icon name="calendar" /></span>
              <div>
                <strong>No upcoming events locked in yet</strong>
                <p>Explore events and confirm that you’re going.</p>
              </div>
              <Icon name="chevron" />
            </button>
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <span className="home-section-label">From your circle</span>
              <h2>Friends’ activity</h2>
            </div>
          </div>
          {friendActivity.length ? (
            <div className="friend-activity-list">
              {friendActivity.map(({ friend, event, action }) => (
                <article key={`${friend.id}-${event.id}`}>
                  <img src={friend.image} alt="" />
                  <button onClick={() => openEvent(event)}>
                    <span><strong>{friend.name}</strong> {action}</span>
                    <b>{event.title}</b>
                    <small>{event.date} · {event.venue}</small>
                  </button>
                  <Icon name="chevron" />
                </article>
              ))}
            </div>
          ) : (
            <div className="friends-activity-empty">
              <Icon name="users" />
              <p>Add friends to see the events they’re joining and sharing.</p>
            </div>
          )}
        </section>
        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <span className="home-section-label">Based on your preferences</span>
              <h2>Recommended for you</h2>
            </div>
            <button onClick={() => navigate("explore")}>Explore all</button>
          </div>
          {!picks.length && <p>No new local listings. Explore all cities to browse further afield.</p>}
          <div className="dashboard-popular-grid">
            {picks.map((event) => (
              <article key={event.id}>
                <button onClick={() => openEvent(event)}>
                  <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
                  <span>{event.category} · {eventMatchMap.get(event.id)?.percent}% match</span>
                  <h3>{event.title}</h3>
                  <p>{event.date} · {event.location}</p>
                  <small><Icon name="users" size={12} /> {event.buddyCount} attending</small>
                </button>
                <button onClick={() => share(event)} aria-label="Share event">
                  <Icon name="share" size={15} />
                </button>
              </article>
            ))}
          </div>
        </section>
        <section className="dashboard-section home-calendar-section">
          <div className="section-heading">
            <div>
              <span className="home-section-label">Your schedule</span>
              <h2>Attending calendar</h2>
            </div>
          </div>
          <div className="home-calendar-card" aria-label="Attending events calendar">
            <div className="home-calendar-header">
              <div>
                <strong>{monthLabel}</strong>
                <small>
                  {monthUpcomingCount > 0 && monthAttendedCount > 0
                    ? `${monthUpcomingCount} upcoming · ${monthAttendedCount} attended`
                    : monthUpcomingCount > 0
                      ? `${monthUpcomingCount} attending ${monthUpcomingCount === 1 ? "event" : "events"}`
                      : monthAttendedCount > 0
                        ? `${monthAttendedCount} attended ${monthAttendedCount === 1 ? "event" : "events"}`
                        : "No attending events this month"}
                </small>
              </div>
              <div className="home-calendar-nav">
                <button
                  type="button"
                  onClick={() => shiftCalendarMonth(-1)}
                  aria-label="Previous month"
                >
                  <Icon name="arrow" size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => shiftCalendarMonth(1)}
                  aria-label="Next month"
                >
                  <Icon name="chevron" size={14} />
                </button>
              </div>
            </div>
            <div className="home-calendar-weekdays" aria-hidden="true">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
            <div className="home-calendar-grid">
              {calendarCells.map((day, index) => {
                if (day === null) {
                  return <span key={`empty-${index}`} className="home-calendar-empty" />
                }
                const iso = `${monthPrefix}-${pad2(day)}`
                const dayEvents = attendingByDate.get(iso) || []
                const hasEvent = dayEvents.length > 0
                const hasUpcoming = dayEvents.some(
                  (event) => !isEventPast(event, todayStart),
                )
                const isAttendedOnly = hasEvent && !hasUpcoming
                const isToday = iso === todayIso
                const isSelected = selectedCalendarDate === iso
                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={!hasEvent}
                    className={`home-calendar-day ${hasEvent ? "has-event" : ""} ${hasUpcoming ? "is-upcoming" : ""} ${isAttendedOnly ? "is-attended" : ""} ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""}`}
                    onClick={() =>
                      setSelectedCalendarDate(isSelected ? null : iso)
                    }
                    aria-label={
                      hasEvent
                        ? `${day} ${monthLabel}: ${dayEvents.map((e) => e.title).join(", ")}`
                        : `${day} ${monthLabel}`
                    }
                  >
                    <span>{day}</span>
                    {hasEvent && <i aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
            {selectedDayEvents.length > 0 && (
              <div className="home-calendar-preview">
                <div className="home-calendar-preview-head">
                  <span>
                    {selectedDayEvents[0].date} ·{" "}
                    {selectedDayEvents.every((event) =>
                      isEventPast(event, todayStart),
                    )
                      ? "Attended"
                      : "Attending"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCalendarDate(null)}
                    aria-label="Close day preview"
                  >
                    <Icon name="close" size={13} />
                  </button>
                </div>
                {selectedDayEvents.map((event) => {
                  const past = isEventPast(event, todayStart)
                  return (
                    <div
                      key={event.id}
                      className={`home-calendar-preview-item ${past ? "is-attended" : ""}`}
                    >
                      <button
                        type="button"
                        className="home-calendar-preview-open"
                        onClick={() => openEvent(event)}
                      >
                        <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
                        <span>
                          <strong>{event.title}</strong>
                          <small>{event.time} · {event.venue}</small>
                        </span>
                        {past && <span className="attended-badge">Attended</span>}
                        <Icon name="chevron" size={14} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      </main>
      <BottomNav active="home" navigate={navigate} unread={unread} />
    </div>
  )
}

type FeedMode = "recommended" | "all"

function Explore({
  feedMode,
  setFeedMode,
  eventMatchMap,
  saved,
  toggleSaved,
  openEvent,
  eventsList,
  navigate,
  unread,
  share,
  profile,
}: {
  saved: string[]
  feedMode: FeedMode
  setFeedMode: (mode: FeedMode) => void
  toggleSaved: (id: string) => void
  openEvent: (event: EventItem) => void
  eventsList: EventItem[]
  navigate: (screen: Screen) => void
  unread: boolean
  share: (event: EventItem) => void
  profile: UserProfile
  eventMatchMap: Matches
}) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filterButtonRef = useRef<HTMLButtonElement>(null)
  const filterPanelRef = useRef<HTMLDivElement>(null)
  const [dateQuery, setDateQuery] = useState("")
  const [pickedDate, setPickedDate] = useState("")
  const [locationQuery, setLocationQuery] = useState("")
  const [selectedLocation, setSelectedLocation] = useState("")
  const [locationFocused, setLocationFocused] = useState(false)
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const recommended = feedMode === "recommended"
  const todayIso = useLocalTodayIso()
  const todayStart = useMemo(() => parseIsoLocalDate(todayIso), [todayIso])
  const availableEvents = useMemo(
    () =>
      eventsList.filter(
        (event) => !isEventPast(event, todayStart),
      ),
    [eventsList, todayStart, eventMatchMap],
  )
  const categories = [
    "All",
    "Music",
    "Tech",
    "Sports",
    "Art",
    "Workshops",
    "Food",
    "Nightlife",
    "Career",
    "Wellness",
    "Outdoors",
    "Film",
    "Festivals",
    "Other",
  ]
  const locationOptions = useMemo(() => {
    const options = new Map<string, { label: string; eventIds: Set<string> }>()
    availableEvents.forEach((event) => {
      const labels = [
        event.venue,
        event.location,
        ...event.location.split(",").map((part) => part.trim()),
      ]
      labels.forEach((label) => {
        const key = normalizeLookup(label)
        if (!key) return
        const option = options.get(key) || { label, eventIds: new Set<string>() }
        option.eventIds.add(event.id)
        options.set(key, option)
      })
    })
    return Array.from(options.values()).map((option) => ({
      label: option.label,
      eventIds: Array.from(option.eventIds),
    }))
  }, [availableEvents])
  const locationSuggestions = useMemo(() => {
    if (!locationQuery.trim()) {
      return locationOptions
        .filter((option) => option.label.includes(","))
        .slice(0, 4)
    }
    return locationOptions
      .map((option) => ({
        ...option,
        score: locationMatchScore(locationQuery, option.label),
      }))
      .filter(
        (option): option is (typeof option) & { score: number } =>
          option.score !== null,
      )
      .sort(
        (left, right) =>
          left.score - right.score || right.eventIds.length - left.eventIds.length,
      )
      .slice(0, 5)
  }, [locationOptions, locationQuery])
  const selectedLocationOption = useMemo(() => {
    if (selectedLocation) {
      return locationOptions.find((option) => option.label === selectedLocation)
    }
    return locationSuggestions[0]
  }, [locationOptions, locationSuggestions, selectedLocation])
  const activeFilterCount =
    Number(Boolean(dateQuery || pickedDate)) +
    Number(Boolean(locationQuery)) +
    Number(Boolean(minPrice || maxPrice))
  const hasAdvancedFilters =
    activeFilterCount > 0
  const hasActiveDiscoveryInputs =
    Boolean(query.trim()) || category !== "All" || hasAdvancedFilters
  const clearFilters = () => {
    setDateQuery("")
    setPickedDate("")
    setLocationQuery("")
    setSelectedLocation("")
    setLocationFocused(false)
    setMinPrice("")
    setMaxPrice("")
    setQuery("")
    setCategory("All")
  }

  useEffect(() => {
    if (!filtersOpen) return
    const closeOnOutsidePress = (event: PointerEvent) => {
      const target = event.target as Node
      if (
        filterPanelRef.current?.contains(target) ||
        filterButtonRef.current?.contains(target)
      ) {
        return
      }
      setFiltersOpen(false)
    }
    document.addEventListener("pointerdown", closeOnOutsidePress)
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress)
  }, [filtersOpen])

  const filtered = useMemo(() => {
    const baseList = recommended
      ? rankedPicks(availableEvents, eventMatchMap, Boolean(locationQuery.trim() || query.trim()))
      : availableEvents
    const searchTerm = normalizeLookup(query)
    const matching = baseList.filter((event) => {
      const matchesSearch = !searchTerm || normalizeLookup(
        `${event.title} ${event.venue} ${event.category} ${event.location} ${event.date} ${event.tag}`,
      ).includes(searchTerm)
      const matchesCategory =
        category === "All" || event.category === category
      const minimum = minPrice === "" ? 0 : Number(minPrice)
      const maximum = maxPrice === "" ? Number.POSITIVE_INFINITY : Number(maxPrice)
      const matchesPrice = event.price >= minimum && event.price <= maximum
      const matchesLocation =
        !locationQuery.trim() ||
        Boolean(selectedLocationOption?.eventIds.includes(event.id))
      const eventDateTokens = dateFilterTokens(
        `${event.date} ${event.dateValue || ""}`,
      )
      const dateQueryTokens = dateFilterTokens(dateQuery, true)
      const iso = resolveEventIsoDate(event, todayStart)
      const matchesDate = pickedDate
        ? iso === pickedDate
        : dateQuery === "Tonight" || dateQuery === "This weekend"
          ? matchesQuickDate(dateQuery, iso, event.time, todayStart)
          : dateQueryTokens.every(token => eventDateTokens.includes(token))
      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesLocation &&
        matchesDate
      )
    })
    return matching
  }, [
    query,
    category,
    minPrice,
    maxPrice,
    locationQuery,
    selectedLocationOption,
    dateQuery,
    pickedDate,
    todayStart,
    availableEvents,
    eventMatchMap,
    recommended,
  ])
  const featuredEvent = recommended && !hasActiveDiscoveryInputs ? filtered[0] : undefined
  const featuredMatch = featuredEvent && eventMatchMap.get(featuredEvent.id)
  const results = featuredEvent ? filtered.slice(1) : filtered
  const cutoff = MORE_PICKS_MIN_SCORE * 100

  return (
    <div className="screen explore">
      <TopHeader
        action={
          <button
            className="avatar-button"
            onClick={() => navigate("profile")}
            aria-label="Open profile"
          >
            {profile.primaryPhoto ? (
              <img src={profile.primaryPhoto} alt="" />
            ) : (
              profileInitials(profile.name)
            )}
          </button>
        }
      />
      <section className="explore-heading">
        <div className="kicker">
          <Icon name="spark" size={14} />
          Curated for you
        </div>
        <h1>
          Find a plan worth
          <br />
          <em>showing up for.</em>
        </h1>
      </section>
      <div className="search-row">
        <label className="search-box">
          <Icon name="search" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, artists, venues..."
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear search">
              <Icon name="close" size={17} />
            </button>
          )}
        </label>
        <button
          ref={filterButtonRef}
          className={`filter-button ${filtersOpen || activeFilterCount ? "active" : ""}`}
          onClick={() => setFiltersOpen(!filtersOpen)}
          aria-label={`Event filters${activeFilterCount ? `, ${activeFilterCount} active` : ""}`}
        >
          <Icon name="tune" />
          {activeFilterCount > 0 && (
            <span className="filter-count">{activeFilterCount}</span>
          )}
        </button>
        {activeFilterCount > 0 && (
          <button
            type="button"
            className="clear-filters-pill"
            onClick={clearFilters}
          >
            <Icon name="close" size={13} /> Clear Filters
          </button>
        )}
      </div>
      {filtersOpen && (
        <div className="filter-panel" ref={filterPanelRef}>
          <div className="filter-panel-heading">
            <strong>Filters</strong>
            <button
              onClick={clearFilters}
              disabled={activeFilterCount === 0}
            >
              Reset
            </button>
          </div>
          <div className="filter-field date-filter">
            <span className="filter-label">Date</span>
            <div className="sheet-options">
              {["Tonight", "This weekend"].map(option => (
                <button key={option} aria-pressed={dateQuery === option}
                  className={dateQuery === option ? "active" : ""}
                  onClick={() => {
                    setPickedDate("")
                    setDateQuery(dateQuery === option ? "" : option)
                  }}>
                  {option}
                </button>
              ))}
            </div>
            <div className="filter-input-row">
              <input
                value={dateQuery}
                onChange={(event) => {
                  setDateQuery(event.target.value)
                  setPickedDate("")
                }}
                placeholder="e.g. 24 May or Friday"
                aria-label="Filter events by date"
              />
              {(dateQuery || pickedDate) && (
                <button
                  onClick={() => {
                    setDateQuery("")
                    setPickedDate("")
                  }}
                  aria-label="Clear date"
                >
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>
            <input
              className="date-picker"
              min={todayIso}
              type="date"
              value={pickedDate}
              onChange={(event) => {
                setPickedDate(event.target.value)
                setDateQuery("")
              }}
              aria-label="Choose an exact date"
            />
          </div>
          <div className="filter-field location-filter">
            <span className="filter-label">Location</span>
            <div className="filter-input-row">
              <Icon name="pin" size={14} />
              <input
                value={locationQuery}
                onFocus={() => setLocationFocused(true)}
                onBlur={() => window.setTimeout(() => setLocationFocused(false), 120)}
                onChange={(event) => {
                  setLocationQuery(event.target.value)
                  setSelectedLocation("")
                }}
                placeholder="City, area, or venue"
                role="combobox"
                aria-expanded={locationFocused}
                aria-controls="location-suggestions"
                aria-autocomplete="list"
              />
              {locationQuery && (
                <button
                  onClick={() => {
                    setLocationQuery("")
                    setSelectedLocation("")
                  }}
                  aria-label="Clear location"
                >
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>
            {locationFocused && (
              <div
                className="location-suggestions"
                id="location-suggestions"
                role="listbox"
              >
                {locationSuggestions.length ? (
                  locationSuggestions.map((option) => (
                    <button
                      key={option.label}
                      role="option"
                      aria-selected={selectedLocation === option.label}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        setLocationQuery(option.label)
                        setSelectedLocation(option.label)
                        setLocationFocused(false)
                      }}
                    >
                      <span><Icon name="pin" size={13} /></span>
                      <p>
                        <strong>{option.label}</strong>
                        <small>
                          {option.eventIds.length} active event
                          {option.eventIds.length === 1 ? "" : "s"}
                        </small>
                      </p>
                    </button>
                  ))
                ) : (
                  <div className="location-no-match">
                    <Icon name="search" size={16} />
                    <p>
                      <strong>No active events here</strong>
                      <small>Try another city, area, or venue.</small>
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="filter-field price-filter">
            <span className="filter-label">Price range</span>
            <div className="price-range">
              <label>
                <small>Min</small>
                <span>€</span>
                <input
                  type="number"
                  min="0"
                  inputMode="decimal"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  placeholder="0 (Free)"
                />
              </label>
              <i>to</i>
              <label>
                <small>Max</small>
                <span>€</span>
                <input
                  type="number"
                  min="0"
                  inputMode="decimal"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="Any"
                />
              </label>
            </div>
          </div>
        </div>
      )}
      {recommended && !hasActiveDiscoveryInputs && (
        <p className="plan-hint">Your top pick near {profile.location}, plus matches of {cutoff}% or higher.</p>
      )}
      <div className="explore-view-toggle">
        <button
          className={recommended ? "active" : ""}
          onClick={() => setFeedMode("recommended")}
          aria-pressed={recommended}
        >
          <span className="feed-toggle-icon"><Icon name="spark" size={17} /></span>
          <span>
            <strong>Recommended</strong>
            <small>Picked for you</small>
          </span>
        </button>
        <button
          className={feedMode === "all" ? "active" : ""}
          onClick={() => setFeedMode("all")}
          aria-pressed={feedMode === "all"}
        >
          <span className="feed-toggle-icon"><Icon name="compass" size={17} /></span>
          <span>
            <strong>All events</strong>
            <small>Browse everything</small>
          </span>
        </button>
      </div>
      <div className="category-scroll">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "active" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>
      {featuredEvent && featuredMatch && (
        <section className="recommendation">
          <div className="recommended-feature-strip">
            <span><Icon name="spark" size={17} /></span>
            <div>
              <small>Simulated match</small>
              <strong>Top pick for you</strong>
              <p>
                {featuredMatch.matchedSignals.length
                  ? `Matched on ${featuredMatch.matchedSignals.slice(0, 3).join(", ")}.`
                  : "Based on your interests, categories, and location."}
              </p>
            </div>
            <b>{featuredMatch.percent}% match</b>
          </div>
          <EventCard
            featured
            event={featuredEvent}
            matchPercent={featuredMatch.percent}
            saved={saved.includes(featuredEvent.id)}
            onSave={() => toggleSaved(featuredEvent.id)}
            onOpen={() => openEvent(featuredEvent)}
            onShare={() => share(featuredEvent)}
          />
        </section>
      )}
      <section className="event-list">
        {results.length > 0 && (
          <div className="section-heading">
            <div>
              <h2>
                {query.trim()
                  ? `Results for “${query.trim()}”`
                  : hasActiveDiscoveryInputs
                    ? "Filtered events"
                    : recommended ? "More picks for you" : "All events"}
              </h2>
              <p>{results.length} {results.length === 1 ? "event" : "events"} found</p>
            </div>
          </div>
        )}
        {results.map(event => (
          <EventCard
            key={event.id}
            event={event}
            saved={saved.includes(event.id)}
            onSave={() => toggleSaved(event.id)}
            onOpen={() => openEvent(event)}
            onShare={() => share(event)}
            matchPercent={recommended ? eventMatchMap.get(event.id)?.percent : undefined}
          />
        ))}
        {!results.length && (
          <EmptyState
            icon="search"
            title={featuredEvent ? "That’s your only pick for now" : "No matching events"}
            text={featuredEvent
              ? `No other local events reached a ${cutoff}% match. Browse all events to see more.`
              : recommended
                ? "Try All events to include lower matches and dismissed events."
                : "Try another place, date, or price range."}
            action={recommended && (
              <Button variant="secondary" onClick={() => {
                setFeedMode("all")
                window.scrollTo({ top: 0, behavior: "instant" })
              }}>
                Browse all events
              </Button>
            )}
          />
        )}
      </section>
      <BottomNav active="explore" navigate={navigate} unread={unread} />
    </div>
  )
}

type EventDraft = {
  booking: string
  bookingUrl: string
  title: string
  category: string
  date: string
  startTime: string
  endTime: string
  venue: string
  location: string
  price: string
  description: string
  image: string
}

function CreateEvent({
  back,
  submit,
  initialEvent,
  onDelete,
  requestPhotoPermission,
}: {
  back: () => void
  submit: (event: EventItem) => void
  initialEvent?: EventItem
  onDelete?: () => void
  requestPhotoPermission: (onAllow: () => void) => void
}) {
  const imageInput = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState(1)
  const [attemptedStep, setAttemptedStep] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [buddyDiscovery, setBuddyDiscovery] = useState(initialEvent?.buddyDiscovery ?? true)
  const [draft, setDraft] = useState<EventDraft>({
    booking: initialEvent?.booking || "",
    bookingUrl: initialEvent?.bookingUrl || "",
    title: initialEvent?.title || "",
    category: initialEvent?.category || "Music",
    date: initialEvent?.dateValue || "",
    startTime: initialEvent?.time.split("–")[0] || "",
    endTime: initialEvent?.time.split("–")[1] || "",
    venue: initialEvent?.venue || "",
    location: initialEvent?.location || "",
    price: initialEvent ? String(initialEvent.price) : "",
    description: initialEvent?.description || "",
    image: initialEvent?.image || "",
  })
  const update = (field: keyof EventDraft, value: string) =>
    setDraft((current) => ({ ...current, [field]: value }))
  const uploadImage = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return
    void readImageFileAsCompressedDataUrl(file, 1200, 0.8).then((image) => {
      if (image) update("image", image)
    })
  }
  const chooseImage = () => {
    requestPhotoPermission(() => {
      if (!imageInput.current) return
      imageInput.current.value = ""
      imageInput.current.click()
    })
  }
  const today = useLocalTodayIso()
  const validDate = draft.date >= today && (!draft.startTime || interval({dateValue:draft.date,time:draft.startTime+(draft.endTime?"–"+draft.endTime:"")})[1]>Date.now())
  const validLink = !draft.bookingUrl.trim() || Boolean(externalLink(draft.bookingUrl.trim()))
  const basicsReady =
    draft.title.trim() && draft.category && validDate && draft.startTime
  const priceValid = draft.price !== "" && Number(draft.price) >= 0
  const detailsReady =
    draft.venue.trim() && draft.location.trim() && priceValid && validLink
  const formattedDate = useMemo(() => {
    if (!draft.date) return "Choose a date"
    const value = new Date(`${draft.date}T12:00:00`)
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(value)
  }, [draft.date])
  const makeListing = ():EventItem => {
    const eventDate = new Date(`${draft.date}T12:00:00`)
    return {
      id: initialEvent?.id || `created-${Date.now()}`,
      title: draft.title.trim(),
      category: draft.category,
      date: formattedDate,
      day: String(eventDate.getDate()).padStart(2, "0"),
      time: draft.endTime
        ? `${draft.startTime}–${draft.endTime}`
        : draft.startTime,
      venue: draft.venue.trim(),
      location: draft.location.trim(),
      price: Math.max(0, Number(draft.price) || 0),
      image: draft.image || eventPlaceholder,
      description: draft.description.trim(),
      distance: 0,
      buddyCount: 1,
      tag: "Just added",
      owner: true,
      booking:draft.booking.trim(),
      bookingUrl:externalLink(draft.bookingUrl.trim()),
      buddyDiscovery,
      dateValue: draft.date,
    }
  }
  return (
    <div className="screen create-event-screen">
      <TopHeader
        title={initialEvent ? "Edit event" : "Create an event"}
        back={back}
        action={
          initialEvent ? <span className="hosting-label">Hosting</span> : undefined
        }
      />
      <main>
        <div className="create-progress" aria-label={`Step ${step} of 3`}>
          {[1, 2, 3].map((item) => (
            <span key={item} className={item <= step ? "active" : ""} />
          ))}
        </div>
        <div className="create-heading">
          <span>Step {step} of 3</span>
          <h1>
            {step === 1
              ? "Start with the good stuff."
              : step === 2
                ? "Set the scene."
                : "Ready to make it real?"}
          </h1>
          <p>
            {step === 1
              ? "Give people the essentials so they know what the plan is."
              : step === 2
                ? "Add the details that help guests feel ready to show up."
                : "Check everything once more before sharing your event."}
          </p>
        </div>
        {initialEvent && step === 1 && (
          <div className="owner-edit-note">
            <Icon name="spark" size={17} />
            <p>
              <strong>You’re the host</strong>
              Changes will update the event for everyone attending.
            </p>
          </div>
        )}

        {step === 1 && (
          <section className="create-form">
            <p className="required-note">Local demo · Use fictional details and a test password. <b>*</b> Required fields</p>
            <div className="event-upload-field">
              <span className="field-label">Event cover <small>(optional)</small></span>
              <input
                ref={imageInput}
                type="file"
                accept="image/*"
                onChange={(event) => uploadImage(event.target.files?.[0])}
              />
              {draft.image ? (
                <div className="event-upload-preview">
                  <img src={draft.image} alt="Uploaded event cover preview" />
                  <div>
                    <button onClick={chooseImage}>
                      <Icon name="upload" size={15} /> Replace
                    </button>
                    <button onClick={() => update("image", "")}>
                      <Icon name="close" size={15} /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="upload-image-button"
                  onClick={chooseImage}
                >
                  <span><Icon name="upload" /></span>
                  <strong>Upload image</strong>
                  <small>Choose a JPG, PNG, or WebP from your device</small>
                </button>
              )}
            </div>
            <label>
              <span className="field-label">Event name <b>*</b></span>
              <input
                className={attemptedStep === 1 && !draft.title.trim() ? "field-error" : ""}
                value={draft.title}
                onChange={(event) => update("title", event.target.value)}
                placeholder="e.g. Sunset Rooftop Sessions"
                maxLength={70}
              />
              <span className="character-count">{draft.title.length}/70</span>
              {attemptedStep === 1 && !draft.title.trim() && (
                <small className="field-error-message">Please enter the event name.</small>
              )}
            </label>
            <label>
              <span className="field-label">Category <b>*</b></span>
              <select
                className={attemptedStep === 1 && !draft.category ? "field-error" : ""}
                value={draft.category}
                onChange={(event) => update("category", event.target.value)}
              >
                {["Music", "Nightlife", "Festivals", "Art", "Sports", "Workshops", "Food", "Other"].map(
                  (category) => <option key={category}>{category}</option>,
                )}
              </select>
            </label>
            <label>
              <span className="field-label">Date <b>*</b></span>
              <input
                className={attemptedStep === 1 && !validDate ? "field-error" : ""}
                type="date"
                min={today}
                value={draft.date}
                onChange={(event) => update("date", event.target.value)}
              />
              {attemptedStep === 1 && !validDate && (
                <small className="field-error-message">Choose today or a future date.</small>
              )}
            </label>
            <div className="create-form-row">
              <label>
                <span className="field-label">Starts <b>*</b></span>
                <input
                  className={attemptedStep === 1 && !draft.startTime ? "field-error" : ""}
                  type="time"
                  value={draft.startTime}
                  onChange={(event) => update("startTime", event.target.value)}
                />
                {attemptedStep === 1 && !draft.startTime && (
                  <small className="field-error-message">Choose a start time.</small>
                )}
              </label>
              <label>
                <span className="field-label">Ends <small>(optional)</small></span>
                <input
                  type="time"
                  value={draft.endTime}
                  onChange={(event) => update("endTime", event.target.value)}
                />
              </label>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="create-form">
            <p className="required-note">Local demo · Use fictional details and a test password. <b>*</b> Required fields</p>
            <label>
              <span className="field-label">Venue <b>*</b></span>
              <span className={`input-with-icon ${attemptedStep === 2 && !draft.venue.trim() ? "field-error" : ""}`}>
                <Icon name="pin" size={17} />
                <input
                  value={draft.venue}
                  onChange={(event) => update("venue", event.target.value)}
                  placeholder="Venue or meeting point"
                />
              </span>
              {attemptedStep === 2 && !draft.venue.trim() && (
                <small className="field-error-message">Please enter the venue or meeting point.</small>
              )}
            </label>
            <label>
              <span className="field-label">City <b>*</b></span>
              <input
                className={attemptedStep === 2 && !draft.location.trim() ? "field-error" : ""}
                value={draft.location}
                onChange={(event) => update("location", event.target.value)}
                placeholder="Enter city"
              />
              {attemptedStep === 2 && !draft.location.trim() && (
                <small className="field-error-message">Please enter the city.</small>
              )}
            </label>
            <label>
              <span className="field-label">Price per person <b>*</b></span>
              <span className={`input-with-icon ${attemptedStep === 2 && !priceValid ? "field-error" : ""}`}>
                <b>€</b>
                <input
                  type="number"
                  min="0"
                  value={draft.price}
                  onChange={(event) => update("price", event.target.value)}
                />
              </span>
              <span className="field-hint">Enter 0 if your event is free</span>
              {attemptedStep === 2 && !priceValid && (
                <small className="field-error-message">Please enter a valid price or 0 for a free event.</small>
              )}
            </label>
            <label>
              <span className="field-label">How to attend (optional)</span>
              <textarea rows={2} maxLength={300} value={draft.booking} placeholder="Walk in or contact the organizer" onChange={e=>update("booking",e.target.value)}/>
            </label>
            <label>
              <span className="field-label">Organizer link (optional)</span>
              <input type="url" placeholder="https://…" value={draft.bookingUrl} onChange={e=>update("bookingUrl",e.target.value)}/>
              <span className="field-hint">The organizer handles bookings outside PLUG.</span>
              {!validLink && <small className="field-error-message">Enter a valid HTTPS link.</small>}
            </label>
            <label>
              <span className="field-label">About the event <small>(optional)</small></span>
              <textarea
                rows={6}
                value={draft.description}
                onChange={(event) => update("description", event.target.value)}
                placeholder="What can people expect? Share the atmosphere, plan, and anything useful to know."
                maxLength={400}
              />
              <span className="character-count">{draft.description.length}/400</span>
            </label>
            <button
              type="button"
              className={`buddy-discovery-note ${buddyDiscovery ? "active" : "inactive"}`}
              onClick={() => setBuddyDiscovery((current) => !current)}
              aria-pressed={buddyDiscovery}
              aria-label={`Turn buddy discovery ${buddyDiscovery ? "off" : "on"}`}
            >
              <span className="buddy-discovery-icon"><Icon name="users" /></span>
              <div>
                <strong>
                  Buddy discovery is {buddyDiscovery ? "on" : "off"}
                </strong>
                <p>
                  {buddyDiscovery
                    ? "Guests can find someone to attend with after they join."
                    : "Guests won’t be shown buddy matches for this event."}
                </p>
              </div>
              <span
                className={`switch buddy-discovery-toggle ${buddyDiscovery ? "active" : ""}`}
                aria-hidden="true"
              >
                <span />
              </span>
            </button>
          </section>
        )}

        {step === 3 && (
          <section className="event-review">
            <div className="review-card">
              <div className="review-cover">
                <img src={draft.image || eventPlaceholder} alt="" />
                <span>{draft.category}</span>
              </div>
              <div className="review-copy">
                <span>{formattedDate} · {draft.startTime}</span>
                <h2>{draft.title}</h2>
                <p><Icon name="pin" size={14} /> {draft.venue}, {draft.location}</p>
                <strong>{Number(draft.price) ? `€${draft.price}` : "Free"}</strong>
              </div>
            </div>
            <div className="review-details">
              {(draft.booking||draft.bookingUrl) && <div><Icon name="info"/><span><small>How to attend</small><strong>{draft.booking} {draft.bookingUrl}</strong></span></div>}
              <div>
                <Icon name="calendar" />
                <span><small>When</small><strong>{formattedDate}, {draft.startTime}{draft.endTime ? `–${draft.endTime}` : ""}</strong></span>
              </div>
              <div>
                <Icon name="pin" />
                <span><small>Where</small><strong>{draft.venue}, {draft.location}</strong></span>
              </div>
              <div>
                <Icon name="info" />
                <span><small>About</small><strong>{draft.description || "No additional details provided."}</strong></span>
              </div>
            </div>
            {initialEvent && <section className="plan-panel">
              <h2>Review changes</h2>
              {changes(details(initialEvent),details(makeListing())).map(line=><p key={line}>{line}</p>)}
              <small>Changes to the title, schedule, location, price or entry details appear in Notifications for local profiles that saved, joined or shared this event.</small>
            </section>}
            {!initialEvent && <div className="publish-note">
              <Icon name="spark" />
              <p><strong>You’re about to host something great.</strong>Your event will appear on your calendar and in Explore for other profiles in this browser.</p>
            </div>}
          </section>
        )}
        {initialEvent && step === 1 && (
          <button
            className="delete-event-button"
            onClick={() => setConfirmDelete(true)}
          >
            Delete this event
          </button>
        )}
      </main>
      <div className="create-event-actions">
        {step > 1 && (
          <Button variant="secondary" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        )}
        <Button
          onClick={() => {
            if (step === 1 && !basicsReady) {
              setAttemptedStep(1)
              return
            }
            if (step === 2 && !detailsReady) {
              setAttemptedStep(2)
              return
            }
            setAttemptedStep(null)
            if (step < 3) setStep(step + 1)
            else submit(makeListing())
          }}
        >
          {step === 3
            ? initialEvent
              ? "Save changes"
              : "Publish event"
            : "Continue"}
          <Icon name={step === 3 ? "spark" : "chevron"} size={17} />
        </Button>
      </div>
      {confirmDelete && (
        <div className="sheet-layer" onClick={() => setConfirmDelete(false)}>
          <section
            className="delete-event-sheet"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="sheet-handle" />
            <span className="delete-icon"><Icon name="info" /></span>
            <h2>Delete this event?</h2>
            <p>
              This removes it from Explore and from everyone’s upcoming plans.
              This action can’t be undone.
            </p>
            <Button onClick={onDelete}>Yes, delete event</Button>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Keep event
            </Button>
          </section>
        </div>
      )}
    </div>
  )
}

function EventDetail({
  opinion,changeOpinion,conflicts,invited,
  event,
  saved,
  going,
  toggleSaved,
  toggleGoing,
  back,
  findBuddy,
  editEvent,
  share,
  match,
}: {
  event: EventItem
  saved: boolean
  going: boolean
  toggleSaved: () => void
  toggleGoing: () => void
  back: () => void
  findBuddy?: () => void
  editEvent?: () => void
  opinion: Opinions[string]
  changeOpinion:(value:Opinions[string])=>void
  conflicts:EventItem[]
  invited:string[]
  share: () => void
  match?: ReturnType<Matches["get"]>
}) {
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)
  const todayIso = useLocalTodayIso()
  const todayStart = useMemo(() => parseIsoLocalDate(todayIso), [todayIso])
  const pastEvent = isEventPast(event, todayStart)
  const isAttendedEvent =
    pastEvent && (going || pastEvents.some((item) => item.id === event.id))
  const link=externalLink(event.bookingUrl)
  useEffect(() => {
    setDescriptionExpanded(false)
  }, [event.id])

  return (
    <div className="screen detail-screen">
      <div className="detail-image">
        <img
          loading="lazy"
          src={event.image}
          alt={event.title}
          onError={handleEventImageError}
        />
        <div className="image-shade" />
        <button className="floating-back" aria-label="Go back" onClick={back}>
          <Icon name="arrow" />
        </button>
        <button
          className={`floating-save ${saved ? "saved" : ""}`}
          onClick={toggleSaved}
          aria-label={saved ? "Remove from saved" : "Save event"}
        >
          <Icon name="heart" />
        </button>
        <button
          className="floating-share"
          onClick={share}
          aria-label="Share event with friends"
        >
          <Icon name="share" />
        </button>
      </div>
      <main className="detail-sheet">
        <div className="event-label-row">
          <span className="category">{event.category}</span>
          {isAttendedEvent && (
            <span className="attended-badge">Attended</span>
          )}
          {match && !pastEvent && (
            <span className="recommended-result-badge">
              <Icon name="spark" size={10} />
              {match.isRecommended
                ? `Recommended · ${match.percent}% match`
                : `${match.percent}% match`}
            </span>
          )}
        </div>
        <h1>{event.title}</h1>
        {match && (
          <p>{match.matchedSignals.length ? "Matches " + match.matchedSignals.slice(0, 3).join(", ") + ". " : ""}
            Estimated interest from a model trained on simulated activity.
          </p>
        )}
        {event.owner && editEvent && (
          <button className="owner-event-control" onClick={editEvent}>
            <span><Icon name="spark" size={17} /></span>
            <div>
              <strong>You’re hosting this event</strong>
              <p>Edit details, update the time, or delete it.</p>
            </div>
            <span className="manage-event-label">
              Manage <Icon name="chevron" size={14} />
            </span>
          </button>
        )}
        <div className="detail-facts">
          <div>
            <span>
              <Icon name="calendar" />
            </span>
            <p>
              <small>Date & time</small>
              <strong>{event.date}</strong>
              <b>{event.time}</b>
            </p>
          </div>
          <div>
            <span>
              <Icon name="pin" />
            </span>
            <p>
              <small>Venue</small>
              <strong>{event.venue}</strong>
              <b>{event.location}</b>
            </p>
          </div>
          <div>
            <span>
              <Icon name="ticket" />
            </span>
            <p>
              <small>Price</small>
              <strong>{event.price === 0 ? "Free" : `€${event.price}`}</strong>
              <b>Per person</b>
            </p>
          </div>
        </div>
        {!pastEvent && <section className="plan-panel">
          <h2>How to attend</h2>
          <p>{event.booking || "Check entry details directly with the organizer."}</p>
          {link && <a href={link} target="_blank" rel="noopener noreferrer">Visit {new URL(link).hostname} ↗</a>}
          <small>Going adds this plan to your calendar. PLUG never reserves a place.</small>
          {conflicts.map(c=><strong key={c.id}>Overlaps with {c.title} · {c.time}</strong>)}
          {!!invited.length && <p>Group plan · Invited {invited.join(", ")}</p>}
          <div className="plan-tools">
            <button onClick={share}>Invite friends</button>
            {!event.owner && !going && <button onClick={()=>changeOpinion({hidden:!opinion.hidden})}>
              {opinion.hidden?"Restore recommendations":"Not interested"}
            </button>}
          </div>
          {opinion.hidden && <small>Hidden from recommendations. You can restore it here or find it in All events.</small>}
        </section>}
        {isAttendedEvent && !event.owner && <section className="plan-panel">
          <h2>How was it?</h2>
          <p>Private rating · Helps personalize similar events.</p>
          <div className="plan-tools">
            {[1,2,3,4,5].map(n=><button key={n} aria-label={n+" stars"} aria-pressed={opinion.stars===n} onClick={()=>changeOpinion({...opinion,stars:n})}>{n} ★</button>)}
          </div>
          <textarea aria-label="Private review" rows={2} maxLength={300} placeholder="Add a private review" value={opinion.note??""} onChange={e=>changeOpinion({...opinion,note:e.target.value})}/>
          {!!(opinion.stars||opinion.note) && <button onClick={()=>changeOpinion({})}>Clear review</button>}
        </section>}
        {going && !pastEvent && (
          <a
            className="detail-gcal-button"
            href={buildGoogleCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="calendar" size={15} />
            <span>Add to Google Calendar</span>
            <Icon name="chevron" size={14} />
          </a>
        )}
        <section className="about-event">
          <h2>About this event</h2>
          <div
            className={`event-description ${descriptionExpanded ? "expanded" : ""}`}
          >
            <p>{event.description}</p>
          </div>
          <button
            onClick={() => setDescriptionExpanded((current) => !current)}
            aria-expanded={descriptionExpanded}
          >
            {descriptionExpanded ? "Show less" : "Read more"}
            <Icon name="chevron" size={15} />
          </button>
        </section>
        {pastEvent || !findBuddy || event.buddyDiscovery === false ? null : going ? (
          <section className="buddy-callout">
            <div className="buddy-avatars">
              {people.slice(0, Math.min(3, event.buddyCount)).map((person) => (
                <span key={person.id} aria-hidden="true">
                  <Icon name="user" size={14} />
                </span>
              ))}
              {event.buddyCount > 3 && <span>+{event.buddyCount - 3}</span>}
            </div>
            <div>
              <strong>{event.buddyCount} people want company</strong>
              <p>You're going—now find someone excited to join you.</p>
            </div>
          </section>
        ) : (
          <section className="attendance-gate">
            <span><Icon name="users" /></span>
            <div>
              <strong>Want company at this event?</strong>
              <p>Confirm you're going first, then PLUG will help you find a buddy.</p>
            </div>
          </section>
        )}
      </main>
      <div className="sticky-cta">
        <Button variant="secondary" onClick={toggleSaved}>
          <Icon name="heart" />
          {saved ? "Saved" : "Save"}
        </Button>
        {pastEvent ? <strong>Event ended</strong> : event.owner ? <Button onClick={editEvent}>Manage event</Button> : going ? (
          <>
            <Button variant="soft" onClick={toggleGoing}>
              <Icon name="check" />
              Going
            </Button>
            {findBuddy && event.buddyDiscovery !== false && <Button onClick={findBuddy}>
              <span className="plug-me-in-icon">
                <i />
                <i />
                <Icon name="users" size={17} />
              </span>
              <span className="plug-me-in-copy">
                <strong>PLUG ME IN</strong>
                <small>Swipe to find your event buddy</small>
              </span>
              <span className="plug-swipe-arrows">
                <Icon name="chevron" size={13} />
                <Icon name="chevron" size={13} />
              </span>
            </Button>}
          </>
        ) : (
          <Button onClick={toggleGoing}>
            <Icon name="check" />
            I'm going
          </Button>
        )}
      </div>
    </div>
  )
}

function BuddyIntro({
  event,
  back,
  start,
}: {
  event: EventItem
  back: () => void
  start: () => void
}) {
  return (
    <div className="screen intro-screen">
      <TopHeader title="PLUG ME IN" back={back} />
      <main>
        <div className="intro-visual">
          <div className="orbit one">
            <span className="masked-avatar orbit-avatar" aria-hidden="true">
              <Icon name="user" size={26} />
            </span>
          </div>
          <div className="orbit two">
            <span className="masked-avatar orbit-avatar" aria-hidden="true">
              <Icon name="user" size={26} />
            </span>
          </div>
          <span className="intro-icon">
            <Icon name="users" size={32} />
          </span>
          <div className="connection line-one" />
          <div className="connection line-two" />
        </div>
        <div className="kicker">
          <Icon name="spark" size={14} />
          Event-specific matching
        </div>
        <h1>
          Meet someone who
          <br />
          <em>wants to be there too.</em>
        </h1>
        <p className="intro-copy">
          These demo profiles are ranked by shared interests, city, preferred time and group size. The fit estimate is trained on simulated introductions.
        </p>
        <div className="mini-event">
          <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
          <div>
            <small>You both want to attend</small>
            <strong>{event.title}</strong>
            <span>{event.date} · {event.venue}</span>
          </div>
        </div>
        <ol className="how-list">
          <li>
            <span>1</span>
            <p>
              <strong>Discover attendees</strong>
              Browse people interested in this event.
            </p>
          </li>
          <li>
            <span>2</span>
            <p>
              <strong>Choose privately</strong>
              Pass or express interest—no awkward notifications.
            </p>
          </li>
          <li>
            <span>3</span>
            <p>
              <strong>Chat after matching</strong>
              A conversation opens only when interest is mutual.
            </p>
          </li>
        </ol>
      </main>
      <div className="intro-cta">
        <Button onClick={start}>
          Start swiping people <Icon name="chevron" />
        </Button>
        <small>You’re always in control of who you connect with.</small>
      </div>
    </div>
  )
}

function SwipeScreen({
  event,
  back,
  onMatch,
  processed,
  onProcess,
  blocked,
  filters,
  setFilters,
  viewProfile,
  profile,
}: {
  event: EventItem
  back: () => void
  onMatch: (person: Person) => void
  processed: string[]
  onProcess: (person: Person) => void
  blocked: string[]
  filters: DiscoveryFilters
  setFilters: (filters: DiscoveryFilters) => void
  viewProfile: (person: Person) => void
  profile: UserProfile
}) {
  const [direction, setDirection] = useState<"left" | "right" | null>(null)
  const [dragX, setDragX] = useState(0)
  const [photoIndex, setPhotoIndex] = useState(0)
  const [filterOpen, setFilterOpen] = useState(false)
  const [draftFilters, setDraftFilters] = useState(filters)
  const [guideVisible, setGuideVisible] = useState(true)
  const [swipeCount, setSwipeCount] = useState(0)
  const pointerStart = useRef<number | null>(null)
  const didDrag = useRef(false)
  const filterInterests = Array.from(
    new Set(
      profile.interests
        .map((interest) =>
          interest === "Other" ? profile.customInterest.trim() : interest,
        )
        .filter(Boolean),
    ),
  )
  const filtersActive =
    filters.minAge !== 18 ||
    filters.maxAge !== 30 ||
    filters.interests.length > 0
  const rankedBuddies=useMemo(()=>people.map((candidate,i)=>{
    const socialStyle=styles[i%styles.length]
    const preferredTime=times[Math.floor(i/3)%times.length]
    const x=pair(profile,{...candidate,socialStyle,preferredTime},Number(event.time.slice(0,2)))
    return {...candidate,socialStyle,preferredTime,fit:probability(x,buddyWeights)}
  }).sort((a,b)=>b.fit-a.fit),[event,profile])
  const person = rankedBuddies.find(
    (candidate) =>
      !processed.includes(candidate.id) &&
      !blocked.includes(candidate.id) &&
      candidate.age >= filters.minAge &&
      candidate.age <= filters.maxAge &&
      (filters.interests.length === 0 ||
        filters.interests.some((interest) =>
          personInterests(candidate).some((item) =>
            item.toLowerCase().includes(interest.toLowerCase()),
          ),
        )),
  )
  useEffect(() => {
    setPhotoIndex(0)
  }, [person?.id])
  useEffect(() => {
    const savedSwipeCount = Number(
      safeGetSessionStorage("plug-buddy-swipe-count") || 0,
    )
    setSwipeCount(savedSwipeCount)
    setGuideVisible(
      savedSwipeCount < 3 &&
        safeGetSessionStorage("plug-buddy-guide-dismissed") !== "true",
    )
  }, [])
  const dismissGuide = () => {
    setGuideVisible(false)
    safeSetSessionStorage("plug-buddy-guide-dismissed", "true")
  }
  const act = (choice: "left" | "right") => {
    if (!person || direction) return
    setDirection(choice)
    setDragX(0)
    const nextSwipeCount = swipeCount + 1
    setSwipeCount(nextSwipeCount)
    safeSetSessionStorage("plug-buddy-swipe-count", String(nextSwipeCount))
    if (nextSwipeCount >= 3) setGuideVisible(false)
    window.setTimeout(() => {
      onProcess(person)
      if (choice === "right") {
        onMatch(person)
      } else {
        setDirection(null)
      }
    }, 260)
  }
  return (
    <div className="screen swipe-screen">
      <TopHeader
        title="Discover people"
        back={back}
        action={
          <button
            className={`round-button ${filterOpen ? "active-filter" : ""}`}
            onClick={() => setFilterOpen(true)}
            aria-label="Discovery filters"
          >
            <Icon name="tune" />
          </button>
        }
      />
      <div className="swipe-event">
        <img src={event.image} alt="" onError={handleEventImageError} />
        <p>
          <small>You are choosing a companion for</small>
          <strong>{event.title}</strong>
          <b>
            {event.date} · {event.venue}
          </b>
        </p>
        <span>
          <Icon name="users" size={14} />
          {event.buddyCount}
        </span>
      </div>
      <main className="card-stage">
        {person ? (
          <>
            {guideVisible && (
              <div className="swipe-instruction" role="status">
                <span><Icon name="info" size={14} /> Swipe card or use buttons</span>
                <span><Icon name="more" size={14} /> Tap card for profile</span>
                <button type="button" onClick={dismissGuide}>Got it</button>
              </div>
            )}
            <article
              key={person.id}
              className={`person-card ${
                direction ? `swipe-${direction}` : dragX ? "dragging" : ""
              }`}
              role="button"
              tabIndex={0}
              aria-label={`View ${person.name}'s profile. Swipe left to pass or right to connect.`}
              style={
                direction
                  ? undefined
                  : {
                      transform: `translateX(${dragX}px) rotate(${dragX / 24}deg)`,
                    }
              }
              onPointerDown={(e) => {
                pointerStart.current = e.clientX
                didDrag.current = false
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => {
                if (pointerStart.current === null) return
                if (Math.abs(e.clientX - pointerStart.current) > 6) {
                  didDrag.current = true
                }
                setDragX(
                  Math.max(-125, Math.min(125, e.clientX - pointerStart.current)),
                )
              }}
              onPointerUp={(e) => {
                if (pointerStart.current === null) return
                const distance = e.clientX - pointerStart.current
                if (Math.abs(distance) > 70) act(distance > 0 ? "right" : "left")
                else setDragX(0)
                pointerStart.current = null
              }}
              onPointerCancel={() => {
                didDrag.current = true
                pointerStart.current = null
                setDragX(0)
              }}
              onClick={() => {
                if (!didDrag.current && person) viewProfile(person)
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  viewProfile(person)
                }
              }}
            >
              <span
                className={`swipe-choice like-choice ${
                  dragX > 20 || direction === "right" ? "visible" : ""
                }`}
              >
                CONNECT
              </span>
              <span
                className={`swipe-choice pass-choice ${
                  dragX < -20 || direction === "left" ? "visible" : ""
                }`}
              >
                PASS
              </span>
              <div className="person-photo">
                <img
                  src={person.photos[photoIndex] || person.image}
                  alt={`${person.name}'s profile`}
                />
                {person.photos.length > 1 && (
                  <div
                    className="person-photo-dots"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => event.stopPropagation()}
                  >
                    {person.photos.map((photo, index) => (
                      <button
                        key={photo}
                        type="button"
                        className={index === photoIndex ? "active" : ""}
                        onClick={() => setPhotoIndex(index)}
                        aria-label={`View photo ${index + 1} of ${person.photos.length}`}
                      />
                    ))}
                  </div>
                )}
                <button
                  className="person-profile-open"
                  onClick={(event) => {
                    event.stopPropagation()
                    viewProfile(person)
                  }}
                  aria-label={`View ${person.name}'s profile`}
                >
                  <Icon name="more" />
                </button>
              </div>
              <div className="person-copy">
                <div className="person-name">
                  <div>
                    <h1>
                      {person.name}, {person.age}
                    </h1>
                    <small className="person-username">@{person.username}</small>
                  </div>
                  <span>{person.location}</span>
                </div>
                <p>{Math.round(person.fit*100)}% estimated fit · {person.socialStyle} · {person.preferredTime}</p>
                <p>{person.bio}</p>
                <div className="interest-row">
                  {personInterests(person).map((interest) => (
                    <span key={interest}>{interest}</span>
                  ))}
                </div>
                {person.favoriteCategories.length > 0 && (
                  <div className="person-categories-row">
                    {person.favoriteCategories.map((category) => (
                      <span key={category}>
                        <Icon name="spark" size={10} />
                        {category}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
            <div className="swipe-hint">
              <Icon name="info" size={14} />
              <span>
                Your choice stays private unless interest is mutual.
              </span>
            </div>
            <div className="swipe-actions">
              <button
                type="button"
                className={`pass ${
                  dragX < -20 || direction === "left" ? "gesture-active" : ""
                }`}
                onClick={() => act("left")}
                aria-label="Pass on this person"
                title="Pass"
              >
                <Icon name="close" size={27} />
              </button>
              <button
                type="button"
                className={`connect ${
                  dragX > 20 || direction === "right" ? "gesture-active" : ""
                }`}
                onClick={() => act("right")}
                aria-label="Connect with this person"
                title="Connect"
              >
                <Icon name="check" size={27} />
              </button>
            </div>
          </>
        ) : (
          <EmptyState
            icon={filtersActive ? "tune" : "users"}
            title={
              filtersActive ? "No one matches these filters" : "You’ve seen everyone"
            }
            text={
              filtersActive
                ? "Try widening your age range or removing an interest."
                : "There are no more available profiles for this event in this discovery session."
            }
            action={
              filtersActive ? (
                <Button
                  onClick={() => {
                    const reset = { minAge: 18, maxAge: 30, interests: [] }
                    setFilters(reset)
                    setDraftFilters(reset)
                  }}
                >
                  Reset filters
                </Button>
              ) : (
                <Button onClick={back}>Back to event</Button>
              )
            }
          />
        )}
      </main>
      {filterOpen && (
        <div className="sheet-layer" onClick={() => setFilterOpen(false)}>
          <section
            className="filter-sheet discovery-filter-sheet"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="sheet-handle" />
            <div className="sheet-heading">
              <div>
                <small>People preferences</small>
                <h2>Discovery filters</h2>
              </div>
              <button onClick={() => setFilterOpen(false)}>
                <Icon name="close" />
              </button>
            </div>
            <label>
              Age range
              <div className="age-filter-row">
                <span>
                  <small>Minimum</small>
                  <strong>{draftFilters.minAge}</strong>
                  <input
                    type="range"
                    min="18"
                    max="30"
                    value={draftFilters.minAge}
                    onChange={(event) =>
                      setDraftFilters((current) => ({
                        ...current,
                        minAge: Math.min(
                          Number(event.target.value),
                          current.maxAge,
                        ),
                      }))
                    }
                  />
                </span>
                <span>
                  <small>Maximum</small>
                  <strong>{draftFilters.maxAge}</strong>
                  <input
                    type="range"
                    min="18"
                    max="30"
                    value={draftFilters.maxAge}
                    onChange={(event) =>
                      setDraftFilters((current) => ({
                        ...current,
                        maxAge: Math.max(
                          Number(event.target.value),
                          current.minAge,
                        ),
                      }))
                    }
                  />
                </span>
              </div>
            </label>
            <label>
              Shared interests
              <div className="discovery-interest-options">
                {filterInterests.length ? (
                  filterInterests.map((interest) => (
                    <button
                      key={interest}
                      className={
                        draftFilters.interests.includes(interest)
                          ? "active"
                          : ""
                      }
                      style={
                        interest === "Photography"
                          ? {
                              backgroundColor: "var(--forest-2)",
                              color: "var(--sage-pale)",
                            }
                          : undefined
                      }
                      onClick={() =>
                        setDraftFilters((current) => ({
                          ...current,
                          interests: current.interests.includes(interest)
                            ? current.interests.filter((item) => item !== interest)
                            : [...current.interests, interest],
                        }))
                      }
                    >
                      {interest}
                    </button>
                  ))
                ) : (
                  <p className="discovery-interest-empty">
                    Add interests to your profile to filter by what you share.
                  </p>
                )}
              </div>
            </label>
            <div className="filter-actions">
              <Button
                variant="secondary"
                onClick={() => {
                  const reset = { minAge: 18, maxAge: 30, interests: [] }
                  setDraftFilters(reset)
                  setFilters(reset)
                }}
              >
                Reset
              </Button>
              <Button
                onClick={() => {
                  setFilters(draftFilters)
                  setFilterOpen(false)
                }}
              >
                Apply filters
              </Button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function MatchScreen({
  profile,
  event,
  person,
  chat,
  continueSwiping,
}: {
  profile: UserProfile
  event: EventItem
  person: Person
  chat: () => void
  continueSwiping: () => void
}) {
  return (
    <div className="screen match-screen">
      <div className="match-glow one" />
      <div className="match-glow two" />
      <main>
        <Logo small />
        <div className="kicker">
          <Icon name="spark" size={14} />
          Mutual interest
        </div>
        <h1>It’s a match!</h1>
        <p>
          You both want to attend
          <br />
          <strong>{event.title}</strong> together.
        </p>
        <div className="matched-faces">
          <div>
            <img
              src={profile.primaryPhoto || avatarFallback}
              alt={profile.name}
            />
            <span>{profile.name.split(" ")[0]}</span>
          </div>
          <span className="match-heart">
            <Icon name="heart" size={27} />
          </span>
          <div>
            <img src={person.image} alt={person.name} />
            <span>{person.name}</span>
          </div>
        </div>
        <div className="match-event">
          <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
          <div>
            <small>Your shared plan</small>
            <strong>{event.title}</strong>
            <span>{event.date} · {event.time.split("–")[0]}</span>
          </div>
        </div>
        <div className="match-friendship-note">
          <Icon name="info" size={15} />
          <span>
            This match opens chat for this event. Friendship still requires a
            separate request and acceptance.
          </span>
        </div>
      </main>
      <div className="match-actions">
        <Button onClick={chat}>
          <Icon name="chat" />
          Start Chatting
        </Button>
        <button onClick={continueSwiping}>Keep discovering people</button>
      </div>
    </div>
  )
}

function MessagesScreen({
  contacts, openChat, navigate, sharedEvents, unread, messages, matchEvents,
}: {
  contacts: Person[]
  openChat: (person: Person) => void
  navigate: (screen: Screen) => void
  sharedEvents: Record<string, SharedEventMessage[]>
  unread: string[]
  messages: Record<string,Message[]>
  matchEvents: Map<string,EventItem|undefined>
}) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const normalizedQuery = query.trim().toLowerCase().replace(/^@/, "")
  const filteredContacts = contacts.filter(
      (contact) =>
        !normalizedQuery ||
        `${contact.name} ${contact.username}`
          .toLowerCase()
          .includes(normalizedQuery),
    )
  const hasConversations = contacts.length > 0
  const hasResults = filteredContacts.length > 0
  const preview=(id:string)=>{
    const message=messages[id]?.at(-1)
    const share=sharedEvents[id]?.at(-1)
    if(share && (!message || share.id>message.id))return {text:"Shared "+share.event.title,time:share.time}
    return message??{text:matchEvents.has(id)?"New buddy match":"Start a conversation",time:""}
  }
  return (
    <div className="screen messages-screen">
      <TopHeader
        title="Chats"
        action={
          <button
            className="round-button"
            onClick={() => {
              setSearchOpen((value) => !value)
              if (searchOpen) setQuery("")
            }}
            aria-label={searchOpen ? "Close conversation search" : "Search conversations"}
          >
            <Icon name={searchOpen ? "close" : "search"} />
          </button>
        }
      />
      <main>
        <div className="messages-title">
          <div className="kicker">
            <Icon name="spark" size={14} />
            Your plans & people
          </div>
          <h1>Connections</h1>
          <p>Chat with event matches and friends in one place.</p>
        </div>
        <div className="connection-actions">
          <button onClick={() => navigate("new-chat")}>
            <span><Icon name="chat" size={17} /></span>
            <div><strong>New chat</strong><small>Message a friend</small></div>
            <Icon name="chevron" size={15} />
          </button>
          <button onClick={() => navigate("people-search")}>
            <span><Icon name="user-plus" size={17} /></span>
            <div><strong>Find friends</strong><small>Search PLUG</small></div>
            <Icon name="chevron" size={15} />
          </button>
        </div>
        {searchOpen && (
          <div className="conversation-search">
            <Icon name="search" size={18} />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or username"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Clear search">
                <Icon name="close" size={15} />
              </button>
            )}
          </div>
        )}
        {hasResults ? (
          <div className="conversation-list">
            {filteredContacts.map((contact) => {
                const latest=preview(contact.id)
                return (
                  <button
                    className="conversation-row"
                    key={contact.id}
                    onClick={() => openChat(contact)}
                  >
                    <div className="conversation-avatar">
                      <img src={contact.image} alt={contact.name} />
                      <span />
                    </div>
                    <div className="conversation-copy">
                      <div>
                        <strong>{contact.name}</strong>
                        <small>{latest.time}</small>
                      </div>
                      <span className="conversation-event">
                        {matchEvents.get(contact.id)?.title || sharedEvents[contact.id]?.at(-1)?.event.title || "Friend"}
                      </span>
                      <p>
                        {latest.text}
                      </p>
                    </div>
                    {unread.includes(contact.id) && <i>1</i>}
                  </button>
                )
              })}
          </div>
        ) : hasConversations && normalizedQuery ? (
          <EmptyState
            icon="search"
            title="No conversations found"
            text={`No active conversation matches “${query}”. Try another name.`}
            action={
              <Button variant="secondary" onClick={() => setQuery("")}>
                Clear search
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon="chat"
            title="No conversations yet"
            text="Start a chat with a friend, or use PLUG ME IN on an event to meet a companion."
            action={
              <Button onClick={() => navigate("new-chat")}>Message a friend</Button>
            }
          />
        )}
        <section className="safety-note">
          <Icon name="info" />
          <div>
            <strong>Meet comfortably</strong>
            <p>
              Choose a public meeting point and keep plans in the app until
              you’re ready.
            </p>
          </div>
        </section>
      </main>
      <BottomNav active="messages" navigate={navigate} unread={false} />
    </div>
  )
}

function chatTime(){
  return new Date().toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})
}

function ChatScreen({
  person,
  event,
  messages,
  setMessages,
  back,
  friendship,
  friendshipAction,
  viewProfile,
  openEvent,
  sharedEvents,
  isMatch,
}: {
  person: Person
  event: EventItem
  messages: Message[]
  setMessages: (messages: Message[]) => void
  back: () => void
  friendship: FriendshipStatus
  friendshipAction: () => void
  viewProfile: () => void
  openEvent: (event: EventItem) => void
  sharedEvents: SharedEventMessage[]
  isMatch: boolean
}) {
  const [text, setText] = useState("")
  const thread=useRef<HTMLElement>(null)
  useEffect(()=>{
    if(thread.current)thread.current.scrollTop=thread.current.scrollHeight
  },[messages.length,sharedEvents.length])
  const send = () => {
    if (!text.trim()) return
    setMessages([
      ...messages,
      { id: Date.now(), text: text.trim(), mine: true, time: chatTime() },
    ])
    setText("")
  }
  return (
    <div className="screen chat-screen">
      <header className="chat-header">
        <button className="round-button" onClick={back} aria-label="Go back">
          <Icon name="arrow" />
        </button>
        <button
          className="chat-avatar"
          onClick={viewProfile}
          aria-label={`View ${person.name}'s profile`}
        >
          <img src={person.image} alt={person.name} />
        </button>
        <div>
          <strong>{person.name}</strong>
          <span>
            <i />
            Active now
          </span>
        </div>
        <button
          className={`chat-follow ${friendship !== "none" ? "friends" : ""}`}
          onClick={friendshipAction}
        >
          <Icon
            name={friendship === "friends" ? "check" : "user-plus"}
            size={14}
          />
          {friendship === "friends"
            ? "Friends"
            : friendship === "sent"
              ? "Requested"
              : friendship === "incoming"
                ? "Accept"
                : "Add Friend"}
        </button>
      </header>
      {isMatch && (
        <button
          className="chat-event"
          onClick={() => openEvent(event)}
          aria-label={`Open details for ${event.title}`}
        >
          <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
          <div>
            <small>Your matched event</small>
            <strong>{event.title}</strong>
            <span>{event.date} · {event.venue}</span>
          </div>
          <Icon name="chevron" />
        </button>
      )}
      <main ref={thread} className="chat-messages">
        {isMatch ? (
          <div className="match-notice">
            <Icon name="heart" />
            You matched for {event.title}
          </div>
        ) : (
          <div className="friend-chat-notice">
            <Icon name="users" size={15} />
            Friend conversation
          </div>
        )}
        {[...messages,...sharedEvents].sort((a,b)=>a.id-b.id).map(message=>"text" in message ? (
          <div
            key={message.id}
            className={`message ${message.mine ? "mine" : ""}`}
          >
            <p>{message.text}</p>
            <span>{message.time}</span>
          </div>
        ) : (
          <button
            className="shared-event-message"
            key={"share"+message.id}
            onClick={() => openEvent(message.event)}
          >
            <img src={message.event.image} alt="" />
            <span>
              <small>Event shared in chat</small>
              <strong>{message.event.title}</strong>
              <p>{message.event.date} · {message.event.venue}</p>
            </span>
            <time>{message.time}</time>
            <Icon name="chevron" />
          </button>
        ))}
      </main>
      <div className="message-composer">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send()
          }}
          placeholder={`Message ${person.name}...`}
        />
        <button
          aria-label="Send message"
          onClick={send}
          disabled={!text.trim()}
          style={{ backgroundColor: "var(--palette-4)" }}
        >
          <Icon name="send" />
        </button>
      </div>
    </div>
  )
}

function PublicProfile({
  person,
  friendship,
  back,
  friendshipAction,
  declineRequest,
  message,
  canMessage,
  openEvent,
  blockUser,
}: {
  person: Person
  friendship: FriendshipStatus
  back: () => void
  friendshipAction: () => void
  declineRequest: () => void
  message: () => void
  canMessage: boolean
  openEvent: (event: EventItem) => void
  blockUser: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmBlock, setConfirmBlock] = useState(false)
  const personEvents = events.filter((event) =>
    personEventMap[person.id]?.includes(event.id.split("~")[0]),
  )
  return (
    <div className="screen public-profile-screen">
      <TopHeader
        title="PLUG profile"
        back={back}
        action={
          <button
            className="round-button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label="More profile options"
          >
            <Icon name="more" />
          </button>
        }
      />
      {menuOpen && (
        <div className="profile-options-menu">
          <button
            onClick={() => {
              setMenuOpen(false)
              setConfirmBlock(true)
            }}
          >
            <Icon name="shield" size={17} />
            Block {person.name}
          </button>
        </div>
      )}
      <main>
        <section className="public-profile-hero">
          <div className="public-profile-photo">
            <img src={person.photos[0] || person.image} alt={person.name} />
          </div>
          <h1>{person.name}, {person.age}</h1>
          <strong className="public-profile-username">@{person.username}</strong>
          <p><Icon name="pin" size={14} /> {person.location}</p>
          <div className="public-profile-actions">
            <Button
              variant={friendship === "none" ? "secondary" : "soft"}
              onClick={friendshipAction}
            >
              <Icon
                name={friendship === "friends" ? "check" : "user-plus"}
              />
              {friendship === "friends"
                ? "Remove Friend"
                : friendship === "sent"
                  ? "Cancel Request"
                  : friendship === "incoming"
                    ? "Accept Request"
                    : "Add Friend"}
            </Button>
            <Button onClick={message} disabled={!canMessage}>
              <Icon name="chat" />
              {canMessage ? "Message" : "Friends only"}
            </Button>
          </div>
          {friendship === "incoming" && (
            <button className="decline-friend-request" onClick={declineRequest}>
              Decline friend request
            </button>
          )}
        </section>
        {person.photos.length > 0 && (
          <section className="public-profile-card">
            <div className="section-heading">
              <h2>Profile photos</h2>
              <span>{person.photos.length}/6</span>
            </div>
            <div className="profile-photo-grid">
              {person.photos.map((photo, index) => (
                <div
                  className={index === 0 ? "primary" : ""}
                  key={`${person.id}-photo-${index}`}
                >
                  <img src={photo} alt={`${person.name} profile ${index + 1}`} />
                </div>
              ))}
            </div>
          </section>
        )}
        <section className="public-profile-card">
          <span className="home-section-label">About {person.name}</span>
          <p>{person.bio}</p>
          <p className="profile-detail">{person.detail}</p>
        </section>
        <section className="public-profile-card">
          <div className="section-heading">
            <h2>My interests</h2>
          </div>
          <div className="profile-interests">
            {personInterests(person).map((interest) => (
              <span key={interest}>{interest}</span>
            ))}
          </div>
        </section>
        {person.favoriteCategories.length > 0 && (
          <section className="public-profile-card">
            <div className="section-heading">
              <h2>Favorite event categories</h2>
            </div>
            <div className="favorite-grid">
              {categoryOptions
                .filter((category) =>
                  person.favoriteCategories.includes(category.label),
                )
                .map((category) => (
                  <div key={category.label}>
                    <Icon name={category.icon} />
                    <strong>{category.label}</strong>
                  </div>
                ))}
            </div>
          </section>
        )}
        <section className="public-profile-card">
          <div className="section-heading">
            <div>
              <span className="home-section-label">Possible shared plans</span>
              <h2>Going next</h2>
            </div>
          </div>
          <div className="public-event-list">
            {personEvents.map((event) => (
              <button key={event.id} onClick={() => openEvent(event)}>
                <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
                <span>
                  <small>{event.date}</small>
                  <strong>{event.title}</strong>
                  <p>{event.venue}</p>
                </span>
                <Icon name="chevron" />
              </button>
            ))}
          </div>
        </section>
        <section className="public-profile-note">
          <Icon name="info" />
          <p>
            PLUG profiles show shared interests and event plans so you know who
            you're making plans with.
          </p>
        </section>
      </main>
      {confirmBlock && (
        <div className="dialog-layer" onClick={() => setConfirmBlock(false)}>
          <section
            className="block-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <span><Icon name="shield" /></span>
            <h2>Block {person.name}?</h2>
            <p>
              They will no longer be able to message, match, follow, or interact
              with you. Their profile and conversations will be hidden.
            </p>
            <Button onClick={blockUser}>Block user</Button>
            <Button variant="secondary" onClick={() => setConfirmBlock(false)}>
              Cancel
            </Button>
          </section>
        </div>
      )}
    </div>
  )
}

function ProfileScreen({
  navigate,
  unread,
  theme,
  setTheme,
  going,
  saved,
  eventItems,
  friends,
  friendRequests,
  acceptRequest,
  declineRequest,
  removeFriend,
  openEvent,
  openPerson,
  logout,
  blocked,
  unblock,
  permissions,
  requestPermission,
  profile,
  updateProfile,
}: {
  navigate: (screen: Screen) => void
  unread: boolean
  theme: Theme
  setTheme: (theme: Theme) => void
  going: string[]
  saved: string[]
  eventItems: EventItem[]
  friends: string[]
  friendRequests: string[]
  acceptRequest: (id: string) => void
  declineRequest: (id: string) => void
  removeFriend: (id: string) => void
  openEvent: (event: EventItem) => void
  openPerson: (person: Person) => void
  logout: () => void
  blocked: string[]
  unblock: (id: string) => void
  permissions: Record<PermissionName, PermissionState>
  requestPermission: (permission: PermissionName, onAllow?: () => void) => void
  profile: UserProfile
  updateProfile: (changes: Partial<UserProfile>) => void
}) {
  const photoInput = useRef<HTMLInputElement>(null)
  const [editing, setEditing] = useState(false)
  const [profileSubmitted, setProfileSubmitted] = useState(false)
  const [notifications, setNotifications] = useState(false)
  const discoverable = profile.discoverable !== false
  const [eventTab, setEventTab] = useState<"upcoming" | "saved" | "history">(
    "upcoming",
  )
  const [socialTab, setSocialTab] = useState<"friends" | "requests">(
    "friends",
  )
  const visibleFriends = friends.filter((id) => !blocked.includes(id))
  const visibleRequests = friendRequests.filter((id) => !blocked.includes(id))
  const todayIso = useLocalTodayIso()
  const todayStart = useMemo(() => parseIsoLocalDate(todayIso), [todayIso])
  const { upcoming: upcomingProfileEvents, attended: attendedProfileEvents } =
    useMemo(
      () =>
        splitAttendingEvents(
          eventItems.filter((event) => going.includes(event.id)),
          todayStart,
        ),
      [eventItems, going, todayStart],
    )
  const unifiedAttendedEvents = useMemo(
    () =>
      mergeAttendedEventHistory(attendedProfileEvents, namespace ? [] : pastEvents, todayStart),
    [attendedProfileEvents, todayStart],
  )
  const normalizedUsername = profile.username.trim().replace(/^@/, "")
  const addProfilePhoto = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return
    void readImageFileAsCompressedDataUrl(file).then((photo) => {
      if (!photo) return
      const photos = [photo, ...profile.photos.filter((item) => item !== photo)]
      updateProfile({
        photos: photos.slice(0, 6),
        primaryPhoto: profile.primaryPhoto || photo,
      })
    })
  }
  const chooseProfilePhoto = () =>
    requestPermission("photos", () => {
      if (!photoInput.current) return
      photoInput.current.value = ""
      photoInput.current.click()
    })
  const removeProfilePhoto = (photo: string) => {
    const photos = profile.photos.filter((item) => item !== photo)
    updateProfile({
      photos,
      primaryPhoto:
        profile.primaryPhoto === photo ? photos[0] || "" : profile.primaryPhoto,
    })
  }
  const moveProfilePhoto = (index: number, direction: -1 | 1) => {
    const destination = index + direction
    if (destination < 0 || destination >= profile.photos.length) return
    const photos = [...profile.photos]
    ;[photos[index], photos[destination]] = [
      photos[destination],
      photos[index],
    ]
    updateProfile({ photos })
  }
  const finishEditing = () => {
    window.scrollTo({ top: 0, behavior: "instant" })
    if (!editing) {
      setProfileSubmitted(false)
      setEditing(true)
      return
    }
    setProfileSubmitted(true)
    if (
      !profile.name.trim() ||
      !normalizedUsername ||
      !profile.email.trim() ||
      !Number.isFinite(profile.age) ||
      profile.age < 18 ||
      !profile.location.trim() ||
      !profile.bio.trim() ||
      !profile.detail.trim() ||
      !profile.interests.length ||
      !profile.favoriteCategories.length ||
      (profile.interests.includes("Other") && !profile.customInterest.trim())
    ) {
      return
    }
    setProfileSubmitted(false)
    setEditing(false)
  }
  return (
    <div className={editing ? "screen profile-screen editing" : "screen profile-screen"}>
      <TopHeader
        title={editing ? "Edit profile" : "Profile"}
        action={
          <button className="text-button" onClick={finishEditing}>
            {editing ? "Done" : "Edit"}
          </button>
        }
      />
      <main>
        {editing && (
          <p className="required-note profile-required-note">
            <b>*</b> Required fields
          </p>
        )}
        {profileSubmitted && editing && <p role="alert" className="plan-hint">Complete the required fields, including your bio, event style, interests and favorite categories.</p>}
        <div className="profile-hero">
          <div className="profile-picture">
            {profile.primaryPhoto ? (
              <img src={profile.primaryPhoto} alt={profile.name} />
            ) : (
              <span className="profile-picture-fallback">
                {profile.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
            {editing && (
              <button onClick={chooseProfilePhoto}>Add photo</button>
            )}
          </div>
          {editing ? (
            <div className="profile-identity-editor">
              <label>
                <span className="field-label">Name <b>*</b></span>
                <input
                  className={profileSubmitted && !profile.name.trim() ? "field-error" : ""}
                  value={profile.name}
                  onChange={(e) => updateProfile({ name: e.target.value })}
                />
                {profileSubmitted && !profile.name.trim() && (
                  <small className="field-error-message">Please enter your name.</small>
                )}
              </label>
              <label>
                <span className="field-label">Username <b>*</b></span>
                <span className="profile-username-input">
                  <b>@</b>
                  <input
                    className={profileSubmitted && !normalizedUsername ? "field-error" : ""}
                    value={profile.username}
                    onChange={(e) =>
                      updateProfile({
                        username: e.target.value
                          .replace(/^@/, "")
                          .replace(/\s+/g, ""),
                      })
                    }
                  />
                </span>
                {profileSubmitted && !normalizedUsername && (
                  <small className="field-error-message">Please choose a username.</small>
                )}
              </label>
              <label>
                <span className="field-label">Age <b>*</b></span>
                <input
                  className={profileSubmitted && (!Number.isFinite(profile.age) || profile.age < 18) ? "field-error" : ""}
                  type="number"
                  min="18"
                  max="99"
                  value={profile.age}
                  onChange={(e) => updateProfile({ age: Number(e.target.value) })}
                  aria-label="Age"
                />
                {profileSubmitted && (!Number.isFinite(profile.age) || profile.age < 18) && (
                  <small className="field-error-message">Enter an age of 18 or older.</small>
                )}
              </label>
              <label className="profile-email-field">
                <span className="field-label">Email <b>*</b></span>
                <input
                  className={profileSubmitted && !profile.email.trim() ? "field-error" : ""}
                  type="email"
                  value={profile.email}
                  readOnly title="Email identifies this local profile"
                />
              </label>
            </div>
          ) : (
            <div className="profile-name-block">
              <h1>{profile.name}, {profile.age}</h1>
              <strong>@{normalizedUsername}</strong>
              <small>{profile.email}</small>
            </div>
          )}
          {editing ? (
            <label className="profile-location-field">
              <span className="field-label">City <b>*</b></span>
              <span className={`profile-location-editor ${profileSubmitted && !profile.location.trim() ? "field-error" : ""}`}>
                <Icon name="pin" size={15} />
                <input
                  value={profile.location}
                  onChange={(e) => updateProfile({ location: e.target.value })}
                  placeholder="Your city"
                />
              </span>
              {profileSubmitted && !profile.location.trim() && (
                <small className="field-error-message">Please enter your city.</small>
              )}
            </label>
          ) : (
            <p>
              <Icon name="pin" size={15} />
              {profile.location} · Joined this spring
            </p>
          )}
          {!editing && <div className="profile-social-stats">
            <button onClick={() => setSocialTab("friends")}>
              <strong>{visibleFriends.length}</strong>
              <span>Friends</span>
            </button>
            <button onClick={() => setSocialTab("requests")}>
              <strong>{visibleRequests.length}</strong>
              <span>Requests</span>
            </button>
          </div>}
        </div>
        <section className="profile-section profile-photo-section">
          <div className="section-heading">
            <div>
              <h2>Profile photos</h2>
              <p>Your search photo appears across discovery and participant lists.</p>
            </div>
            <span>{profile.photos.length}/6</span>
          </div>
          <input
            ref={photoInput}
            type="file"
            accept="image/*"
            onChange={(event) => addProfilePhoto(event.target.files?.[0])}
          />
          <div className="profile-photo-grid">
            {profile.photos.map((photo, index) => (
              <div
                className={photo === profile.primaryPhoto ? "primary" : ""}
                key={`${photo.slice(0, 32)}-${index}`}
              >
                <img src={photo} alt={`${profile.name} profile ${index + 1}`} />
                {photo === profile.primaryPhoto && (
                  <span className="primary-photo-badge">
                    <Icon name="search" size={10} /> Search photo
                  </span>
                )}
                {editing && (
                  <div className="profile-photo-actions">
                    {photo !== profile.primaryPhoto && (
                      <button onClick={() => updateProfile({ primaryPhoto: photo })}>
                        Set as search
                      </button>
                    )}
                    <span>
                      <button
                        onClick={() => moveProfilePhoto(index, -1)}
                        disabled={index === 0}
                        aria-label="Move photo earlier"
                      >
                        ‹
                      </button>
                      <button
                        onClick={() => moveProfilePhoto(index, 1)}
                        disabled={index === profile.photos.length - 1}
                        aria-label="Move photo later"
                      >
                        ›
                      </button>
                      <button
                        onClick={() => removeProfilePhoto(photo)}
                        aria-label="Remove photo"
                      >
                        <Icon name="close" size={12} />
                      </button>
                    </span>
                  </div>
                )}
              </div>
            ))}
            {editing && profile.photos.length < 6 && (
              <button className="add-profile-photo" onClick={chooseProfilePhoto}>
                <Icon name="plus" />
                <strong>Add photo</strong>
              </button>
            )}
          </div>
        </section>
        {!editing && <>
        <section className="profile-section social-list-section">
          <button
            className="find-friends-entry"
            onClick={() => navigate("people-search")}
          >
            <span><Icon name="user-plus" /></span>
            <div>
              <strong>Find friends</strong>
              <p>Search by name, username, or interests</p>
            </div>
            <Icon name="chevron" />
          </button>
          <div className="profile-event-tabs">
            <button
              className={socialTab === "friends" ? "active" : ""}
              onClick={() => setSocialTab("friends")}
            >
              Friends <span>{visibleFriends.length}</span>
            </button>
            <button
              className={socialTab === "requests" ? "active" : ""}
              onClick={() => setSocialTab("requests")}
            >
              Friend requests <span>{visibleRequests.length}</span>
            </button>
          </div>
          <div className="social-person-list">
            {(socialTab === "friends"
              ? people.filter((person) => visibleFriends.includes(person.id))
              : people.filter((person) => visibleRequests.includes(person.id))
            ).filter((person) => !blocked.includes(person.id)).map((person) => {
              return (
                <div key={person.id}>
                  <button
                    className="social-person-open"
                    onClick={() => openPerson(person)}
                  >
                    <img src={person.image} alt={person.name} />
                    <span>
                      <strong>{person.name}, {person.age}</strong>
                      <small className="social-person-username">@{person.username} · {person.location}</small>
                      <p>{person.bio}</p>
                      <small className="social-person-meta">
                        {personInterests(person).slice(0, 2).join(" · ")}
                        {person.favoriteCategories.length
                          ? ` · ${person.favoriteCategories[0]}`
                          : ""}
                      </small>
                    </span>
                  </button>
                  {socialTab === "friends" ? (
                    <button className="friends" onClick={() => removeFriend(person.id)}>
                      Remove
                    </button>
                  ) : (
                    <span className="friend-request-actions">
                      <button onClick={() => acceptRequest(person.id)}>Accept</button>
                      <button onClick={() => declineRequest(person.id)}>Decline</button>
                    </span>
                  )}
                </div>
              )
            })}
            {socialTab === "friends" && visibleFriends.length === 0 && (
              <div className="social-empty">
                <Icon name="users" />
                <strong>Your friends will appear here</strong>
                <p>Add someone from their PLUG profile.</p>
                <button onClick={() => navigate("explore")}>Explore events</button>
              </div>
            )}
            {socialTab === "requests" && visibleRequests.length === 0 && (
              <div className="social-empty">
                <Icon name="user-plus" />
                <strong>No pending requests</strong>
                <p>New friend requests will appear here and in Notifications.</p>
              </div>
            )}
          </div>
        </section>
        <section className="profile-section profile-events">
          <div className="profile-event-tabs">
            <button
              className={eventTab === "upcoming" ? "active" : ""}
              onClick={() => setEventTab("upcoming")}
            >
              Upcoming
              {upcomingProfileEvents.length > 0 && (
                <span>{upcomingProfileEvents.length}</span>
              )}
            </button>
            <button
              className={eventTab === "saved" ? "active" : ""}
              onClick={() => setEventTab("saved")}
            >
              Saved
              {saved.length > 0 && <span>{saved.length}</span>}
            </button>
            <button
              className={eventTab === "history" ? "active" : ""}
              onClick={() => setEventTab("history")}
            >
              Event history
            </button>
          </div>
          {eventTab === "upcoming" ? (
            upcomingProfileEvents.length ? (
              <div className="profile-event-list">
                {upcomingProfileEvents.map((event) => (
                  <button key={event.id} onClick={() => openEvent(event)}>
                    <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
                    <span>
                      <small>{event.date}</small>
                      <strong>{event.title}</strong>
                      <p>{event.venue}</p>
                    </span>
                    <Icon name="chevron" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="profile-event-empty">
                <Icon name="calendar" />
                <strong>No upcoming events</strong>
                <p>Events you confirm will appear here.</p>
                <button onClick={() => navigate("explore")}>Find an event</button>
              </div>
            )
          ) : eventTab === "saved" ? (
            saved.length ? (
              <div className="profile-event-list">
                {eventItems
                  .filter((event) => saved.includes(event.id))
                  .map((event) => (
                    <button key={event.id} onClick={() => openEvent(event)}>
                      <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
                      <span>
                        <small>{event.category} · Saved for later</small>
                        <strong>{event.title}</strong>
                        <p>{event.date} · {event.venue}</p>
                      </span>
                      <Icon name="chevron" />
                    </button>
                  ))}
              </div>
            ) : (
              <div className="profile-event-empty">
                <Icon name="heart" />
                <strong>No saved events yet</strong>
                <p>Tap the heart on an event to keep it here.</p>
                <button onClick={() => navigate("explore")}>Explore events</button>
              </div>
            )
          ) : (
            <div className="profile-event-list">
              {unifiedAttendedEvents.map((event) => (
                <button
                  key={event.id}
                  className="past-event is-attended"
                  onClick={() => openEvent(event)}
                >
                  <img loading="lazy" src={event.image} alt="" onError={handleEventImageError} />
                  <span>
                    <small>{event.date}</small>
                    <strong>{event.title}</strong>
                    <p>{event.venue}</p>
                  </span>
                  <span className="attended-label">Attended</span>
                  <Icon name="chevron" />
                </button>
              ))}
            </div>
          )}
        </section>
        </>}
        <section className="profile-section">
          <div className="section-heading">
            <h2>About me</h2>
            {editing && <span className="editing-label">Required</span>}
          </div>
          {editing ? (
            <label className="bio-field">Short bio
            <textarea
              value={profile.bio}
              onChange={(e) => updateProfile({ bio: e.target.value })}
              rows={4}
            />
            </label>
          ) : (
            <p>{profile.bio}</p>
          )}
          {editing ? (
            <label className="bio-field">My event-going style
            <textarea
              className="profile-detail-editor"
              value={profile.detail}
              onChange={(e) => updateProfile({ detail: e.target.value })}
              rows={4}
              placeholder="Tell people what going to an event with you is like"
            />
            </label>
          ) : (
            <p className="own-profile-detail">{profile.detail}</p>
          )}
        </section>
        <section className="profile-section">
          <div className="section-heading">
            <h2>My interests</h2>
            {editing && <span className="editing-label">Choose at least one</span>}
          </div>
          <div className="profile-interests">
            {(editing ? interestOptions : profile.interests).map(
              (interest) =>
                editing ? (
                  <button
                    key={interest}
                    className={
                      profile.interests.includes(interest) ? "selected" : ""
                    }
                    onClick={() =>
                      updateProfile(
                        profile.interests.includes(interest)
                          ? {
                              interests: profile.interests.filter(
                                (item) => item !== interest,
                              ),
                              ...(interest === "Other"
                                ? { customInterest: "" }
                                : {}),
                            }
                          : { interests: [...profile.interests, interest] },
                      )
                    }
                  >
                    {profile.interests.includes(interest) && (
                      <Icon name="check" size={12} />
                    )}
                    {interest}
                  </button>
                ) : (
                  <span key={interest}>
                    {interest === "Other" && profile.customInterest
                      ? profile.customInterest
                      : interest}
                  </span>
                ),
            )}
          </div>
          {editing && profile.interests.includes("Other") && (
            <label className="custom-interest-field profile-custom-interest">
              <span>Custom interest</span>
              <input
                value={profile.customInterest}
                onChange={(event) =>
                  updateProfile({ customInterest: event.target.value })
                }
                placeholder="e.g. Language exchange"
              />
            </label>
          )}
          {profileSubmitted &&
            profile.interests.includes("Other") &&
            !profile.customInterest.trim() && (
              <small className="field-error-message">
                Add a name for your custom interest.
              </small>
            )}
        </section>
        <section className="profile-section">
          <h2>Recommendation preferences</h2>
          <p>These preferences affect ranking. Use Explore filters for strict limits.</p>
          <div className="ranking-preferences">
            <label>Buddy plans
              <select disabled={!editing} value={profile.socialStyle??""} onChange={e=>updateProfile({socialStyle:e.target.value})}>
                <option value="">Any group</option>
                {styles.map(style=><option key={style}>{style}</option>)}
              </select>
            </label>
            <label>Event budget
              <select disabled={!editing} value={profile.budget ?? ""}
                onChange={e => updateProfile({budget: e.target.value === "" ? undefined : Number(e.target.value)})}>
                <option value="">Any price</option>
                {[0, 10, 15, 25, 40, 60].map(price =>
                  <option value={price} key={price}>{price ? "Up to €" + price : "Free"}</option>)}
              </select>
            </label>
            <label>Start time
              <select disabled={!editing} value={profile.preferredTime ?? ""}
                onChange={e => updateProfile({preferredTime: e.target.value})}>
                <option value="">Any time</option>
                {["Morning", "Afternoon", "Evening"].map(slot => <option key={slot}>{slot}</option>)}
              </select>
            </label>
          </div>
        </section>
        <section className="profile-section favorite-section">
          <div className="section-heading">
            <h2>Favorite event categories</h2>
            {editing && <span className="editing-label">Choose at least one</span>}
          </div>
          <div className="favorite-grid">
            {categoryOptions
              .filter(
                (category) =>
                  editing || profile.favoriteCategories.includes(category.label),
              )
              .map((category) =>
                editing ? (
                  <button
                    key={category.label}
                    className={
                      profile.favoriteCategories.includes(category.label)
                        ? "selected"
                        : ""
                    }
                    onClick={() => {
                      const selected = profile.favoriteCategories.includes(
                        category.label,
                      )
                      updateProfile({
                        favoriteCategories: selected
                          ? profile.favoriteCategories.filter(
                              (item) => item !== category.label,
                            )
                          : [...profile.favoriteCategories, category.label],
                      })
                    }}
                  >
                    <Icon name={category.icon} />
                    <strong>{category.label}</strong>
                    {profile.favoriteCategories.includes(category.label) && (
                      <span><Icon name="check" size={11} /></span>
                    )}
                  </button>
                ) : (
                  <div key={category.label}>
                    <Icon name={category.icon} />
                    <strong>{category.label}</strong>
                  </div>
                ),
              )}
          </div>
        </section>
        {!editing && <>
        <section className="profile-section theme-section">
          <div className="section-heading">
            <div>
              <h2>Appearance</h2>
              <p>Choose the mood that feels most like you.</p>
            </div>
          </div>
          <div className="theme-options">
            <button
              className={theme === "light" ? "active" : ""}
              onClick={() => setTheme("light")}
            >
              <span className="theme-preview light-preview">
                <i />
                <b />
              </span>
              <strong>Light mode</strong>
              {theme === "light" && <Icon name="check" size={16} />}
            </button>
            <button
              className={theme === "dark" ? "active" : ""}
              onClick={() => setTheme("dark")}
            >
              <span className="theme-preview dark-preview">
                <i />
                <b />
              </span>
              <strong>Dark mode</strong>
              {theme === "dark" && <Icon name="check" size={16} />}
            </button>
          </div>
        </section>
        <section className="profile-section preferences-section">
          <div className="section-heading">
            <h2>Settings</h2>
          </div>
          <div className="preference-row">
            <div>
              <strong>Event updates</strong>
              <p>Matches, messages and event reminders</p>
            </div>
            <button
              className={`switch ${notifications ? "active" : ""}`}
              onClick={() => {
                if (permissions.notifications === "allowed") {
                  setNotifications(!notifications)
                } else {
                  requestPermission("notifications", () =>
                    setNotifications(true),
                  )
                }
              }}
              aria-label="Toggle event updates"
            >
              <span />
            </button>
          </div>
          <div className="permission-settings">
            {(["location", "photos", "notifications"] as PermissionName[]).map(
              (permission) => (
                <button
                  key={permission}
                  onClick={() => requestPermission(permission)}
                  disabled={permissions[permission] === "allowed"}
                >
                  <span>
                    <Icon
                      name={
                        permission === "location"
                          ? "pin"
                          : permission === "photos"
                            ? "upload"
                            : "bell"
                      }
                      size={16}
                    />
                  </span>
                  <div>
                    <strong>
                      {permission[0].toUpperCase() + permission.slice(1)} access
                    </strong>
                    <p>
                      {permissions[permission] === "allowed"
                        ? "Enabled"
                        : permissions[permission] === "denied"
                          ? "Not allowed · Tap to enable"
                          : "Ask when needed"}
                    </p>
                  </div>
                  {permissions[permission] === "allowed" ? (
                    <Icon name="check" size={15} />
                  ) : (
                    <Icon name="chevron" size={15} />
                  )}
                </button>
              ),
            )}
          </div>
          <div className="preference-row">
            <div>
              <strong>Buddy discovery</strong>
              <p>Enable buddy matching for events I join</p>
            </div>
            <button
              className={`switch ${discoverable ? "active" : ""}`}
              aria-pressed={discoverable}
              onClick={() => updateProfile({ discoverable: !discoverable })}
              aria-label="Toggle buddy discovery"
            >
              <span />
            </button>
          </div>
          <button
            className="settings-link-row"
            onClick={() => navigate("change-password")}
          >
            <span><Icon name="lock" size={17} /></span>
            <div>
              <strong>Change password</strong>
              <p>Practice form · Passwords are never stored</p>
            </div>
            <Icon name="chevron" size={17} />
          </button>
        </section>
        <section className="profile-section blocked-users-section">
          <div className="section-heading">
            <div>
              <h2>Blocked users</h2>
              <p>Manage people who can’t contact or interact with you.</p>
            </div>
            <span>{blocked.length}</span>
          </div>
          {blocked.length ? (
            <div className="blocked-user-list">
              {people
                .filter((person) => blocked.includes(person.id))
                .map((person) => (
                  <div key={person.id}>
                    <span className="masked-avatar blocked-avatar" aria-hidden="true">
                      {profileInitials(person.name)}
                    </span>
                    <span>
                      <strong>{person.name}</strong>
                      <p>Blocked</p>
                    </span>
                    <button onClick={() => unblock(person.id)}>Unblock</button>
                  </div>
                ))}
            </div>
          ) : (
            <div className="blocked-empty">
              <Icon name="shield" />
              <p>You haven’t blocked anyone.</p>
            </div>
          )}
        </section>
        <button className="logout-button" onClick={logout}>
          Log out
        </button>
        </>}
      </main>
      <BottomNav active="profile" navigate={navigate} unread={unread} />
    </div>
  )
}

function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: IconName
  title: string
  text: string
  action?: React.ReactNode
}) {
  return (
    <div className="empty-state">
      <span>
        <Icon name={icon} size={28} />
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
      {action}
    </div>
  )
}

function readHosted(): EventItem[] {
  const local:EventItem[]=[]
  try {
    for(const key of Object.keys(localStorage)) {
      if(key!=="plug-hosted" && !(key.startsWith("plug:")&&key.endsWith(":plug-hosted")))continue
      const listings=JSON.parse(localStorage.getItem(key) || "[]") as EventItem[]
      for(const event of listings){
        if(event?.owner && event.id.startsWith("created-") && event.dateValue)
          local.push({...event,owner:key===namespace+"plug-hosted"})
      }
    }
  } catch { /* Local storage may be disabled. */ }
  return local
}

function readActivity(key: string, fallback: string[]): string[] {
  try {
    const ids = JSON.parse(safeGetLocalStorage(key) ?? "null")
    return Array.isArray(ids) ? ids.filter(id => typeof id==="string").map(restoreEventId) : fallback
  } catch {
    return fallback
  }
}

function readRecord<T>(key:string):Record<string,T> {
  try {
    const data=JSON.parse(safeGetLocalStorage(key) || "{}")
    return data && typeof data==="object" && !Array.isArray(data) ? data : {}
  } catch {return {}}
}

function restoreEventKeys<T>(data: Record<string, T>) {
  return Object.fromEntries(Object.entries(data).map(([id, value]) => [restoreEventId(id), value]))
}

type MatchRef = {personId:string;eventId:string;unread:boolean}
type ShareRef = {id:number;eventId:string;time:string}
type Conversations = {
  messages:Record<string,Message[]>
  shares:Record<string,ShareRef[]>
  matches:MatchRef[]
  order:string[]
  processed:Record<string,string[]>
}

export default function App() {
  const [session,setSession]=useState(0)
  useLayoutEffect(() => {
    if (session) window.scrollTo({ top: 0, behavior: "instant" })
  }, [session])
  return <Session key={session} resume={session>0} switchTo={(email)=>{
    namespace=email===defaultUserProfile.email?"":"plug:"+email+":"
    setSession(n=>n+1)
  }}/>
}

function Session({resume,switchTo}:{resume:boolean;switchTo:(email:string)=>void}) {
  const [screen, setScreen] = useState<Screen>(resume?"home":"welcome")
  const [opinions,setOpinions]=useState<Opinions>(()=>restoreEventKeys(readRecord("opinions")))
  const [groups,setGroups]=useState<Record<string,string[]>>(()=>restoreEventKeys(readRecord("groups")))
  useEffect(()=>{if(resume)safeSetLocalStorage("opinions",JSON.stringify(opinions))},[opinions,resume])
  useEffect(()=>{if(resume)safeSetLocalStorage("groups",JSON.stringify(groups))},[groups,resume])
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{
    const tick=()=>setNow(Date.now())
    const timer=setInterval(tick,30000)
    window.addEventListener("focus",tick)
    return ()=>{clearInterval(timer);window.removeEventListener("focus",tick)}
  },[])
  const [hosted,setHosted]=useState(readHosted)
  const [stored]=useState(() => {
    const data = readRecord<unknown>("conversations") as Partial<Conversations>
    for (const match of data.matches ?? []) match.eventId = restoreEventId(match.eventId)
    for (const refs of Object.values(data.shares ?? {})) {
      for (const ref of refs) ref.eventId = restoreEventId(ref.eventId)
    }
    if (data.processed) data.processed = restoreEventKeys(data.processed)
    return data
  })
  const [matches,setMatches]=useState<MatchRef[]>(stored.matches??[])
  const [shares,setShares]=useState<Record<string,ShareRef[]>>(()=>{
    if(stored.shares)return stored.shares
    const chats:Record<string,ShareRef[]>={}
    Object.entries(groups).forEach(([eventId,ids],index)=>{
      for(const id of ids)(chats[id]??=[]).push({eventId,id:index,time:"Group plan"})
    })
    return chats
  })
  const [selection, setSelectedEvent] = useState(events[0])
  const today=formatLocalIsoDate(new Date(now))
  useEffect(()=>{
    function refresh(e:StorageEvent){
      if(e.key?.endsWith("plug-hosted")){
        const listings=readHosted()
        setHosted(listings)
        if(selection.id.startsWith("created-") && !listings.some(item=>item.id===selection.id)){
          setScreen(current=>current==="detail"?"home":current)
        }
      }
    }
    window.addEventListener("storage",refresh)
    return ()=>window.removeEventListener("storage",refresh)
  },[selection.id])
  const [theme, setThemeState] = useState<Theme>("dark")
  const [userProfile, setUserProfile] =
    useState<UserProfile>(defaultUserProfile)
  const [blocked, setBlocked] = useState<string[]>([])
  const [feedMode, setFeedMode] = useState<FeedMode>("recommended")
  const [eventOrigin, setEventOrigin] = useState<Screen>("explore")
  const [saved, setSaved] = useState(() => readActivity("plug-saved", []))
  const [going, setGoing] = useState(() => readActivity("plug-going", namespace ? [] : [
    "maple",
    "study-cafe",
    "market",
    "film",
  ]))
  useEffect(() => {
    if(!resume)return
    safeSetLocalStorage("plug-saved", JSON.stringify(saved))
    safeSetLocalStorage("plug-going", JSON.stringify(going))
  }, [saved, going, resume])
  const [friends, setFriends] = useState<string[]>(["maya", "sam"])
  const [friendRequests, setFriendRequests] = useState<string[]>(["nora"])
  const [sentRequests, setSentRequests] = useState<string[]>([])
  const [processedProfiles,setProcessedProfiles]=useState<Record<string,string[]>>(stored.processed??{})
  const eventItems=useMemo(()=>{
    const keep=new Set([...saved,...going,...Object.keys(groups),...Object.keys(opinions),
      ...Object.keys(processedProfiles),...matches.map(m=>m.eventId),selection.id])
    return [...hosted,...catalogFor(anchor,today,keep)]
  },[hosted,today,saved,going,groups,opinions,processedProfiles,matches,selection.id])
  const byId=useMemo(()=>new Map(eventItems.map(e=>[e.id,e])),[eventItems])
  const selectedEvent=byId.get(selection.id)??selection
  const latestMatch=matches.find(m=>!blocked.includes(m.personId) && byId.has(m.eventId))
  const matchedPerson=people.find(p=>p.id===latestMatch?.personId)??people[1]
  const matchedEvent=latestMatch?byId.get(latestMatch.eventId)!:events[0]
  const matched=Boolean(latestMatch)
  const sharedUnread=matches.filter(m=>m.unread && !blocked.includes(m.personId) && byId.has(m.eventId)).map(m=>m.personId)
  const matchUnread=sharedUnread.length>0
  const [selectedPerson, setSelectedPerson] = useState<Person>(people[0])
  const [chatPerson, setChatPerson] = useState<Person>(people[1])
  const [chatIsMatch, setChatIsMatch] = useState(false)
  const [personOrigin, setPersonOrigin] = useState<Screen>("home")
  const [messagesByPerson,setMessagesByPerson]=useState<Record<string,Message[]>>(
    stored.messages??(namespace?{}:{leo:initialMessages}),
  )
  const [conversationOrder,setConversationOrder]=useState<string[]>(stored.order??Object.keys(shares))
  const [discoveryFilters, setDiscoveryFilters] = useState<DiscoveryFilters>({
    minAge: 18,
    maxAge: 30,
    interests: [],
  })
  const [permissions, setPermissions] = useState<
    Record<PermissionName, PermissionState>
  >({
    location: "prompt",
    photos: "prompt",
    notifications: "prompt",
  })
  const [pendingPermission, setPendingPermission] =
    useState<PermissionName | null>(null)
  const pendingPermissionAction = useRef<(() => void) | null>(null)
  const [shareEvent, setShareEvent] = useState<EventItem | null>(null)
  const sharedEvents=useMemo(()=>{
    const chats:Record<string,SharedEventMessage[]>={}
    for(const [id,items] of Object.entries(shares)){
      chats[id]=items.flatMap(({eventId,...ref})=>{
        const event=byId.get(eventId)
        return event?[{...ref,event}]:[]
      })
    }
    return chats
  },[shares,byId])
  const [toast, setToast] = useState("")
  useEffect(()=>{
    if(!resume)return
    const data:Conversations={messages:messagesByPerson,shares,matches,order:conversationOrder,processed:processedProfiles}
    if(!safeSetLocalStorage("conversations",JSON.stringify(data)))setToast("Browser storage unavailable. Chats may be lost on reload.")
  },[resume,messagesByPerson,shares,matches,conversationOrder,processedProfiles])
  const [watch,setWatch]=useState<WatchState>(()=>{
    const data=readRecord<unknown>("event-updates")
    return {following:(data.following as WatchState["following"])??{},notices:Array.isArray(data.notices)?data.notices:[]}
  })
  useEffect(()=>{
    if(!resume)return
    const ids=new Set([...saved,...going,...Object.keys(groups)])
    setWatch(prev=>syncUpdates(prev,hosted,ids))
    const exists=(id:string)=>!id.startsWith("created-")||hosted.some(e=>e.id===id)
    if(saved.some(id=>!exists(id)))setSaved(saved.filter(exists))
    if(going.some(id=>!exists(id)))setGoing(going.filter(exists))
  },[hosted,saved,going,groups,resume])
  useEffect(()=>{
    if(!resume)return
    if(screen==="notifications" && watch.notices.some(n=>!n.read)){
      setWatch({...watch,notices:watch.notices.map(n=>({...n,read:true}))})
      return
    }
    if(!safeSetLocalStorage("event-updates",JSON.stringify(watch)))setToast("Browser storage unavailable. Event updates may be lost.")
  },[watch,screen,resume])
  function saveHosted(next:EventItem[]){
    if(!safeSetLocalStorage("plug-hosted",JSON.stringify(next.filter(e=>e.owner)))){
      setToast("Unable to save. Check browser storage or try a smaller photo.")
      window.setTimeout(()=>setToast(""),4000)
      return false
    }
    setHosted(next)
    return true
  }
  const hasUserProfileUpdateRef = useRef(false)
  useEffect(() => {
    const savedTheme = safeGetLocalStorage("plug-theme")
    setThemeState(
      savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark",
    )
    try {
      setBlocked(
        JSON.parse(safeGetLocalStorage("plug-blocked-users") || "[]"),
      )
    } catch {
      setBlocked([])
    }
    try {
      const stored = JSON.parse(
        safeGetLocalStorage("plug-user-profile") || "null",
      ) as (Partial<UserProfile> & { customCategory?: string }) | null
      if (stored) {
        // Update only the original demo defaults, preserving edits and other accounts.
        if (!namespace) {
          if (stored.name === "Alex Morgan" || stored.name === "Alexandra Morgan")
            stored.name = defaultUserProfile.name
          if (stored.username === "alexmorgan") stored.username = defaultUserProfile.username
          if (stored.location === "Riverton") stored.location = defaultUserProfile.location
        }
        // Older demo profiles saved the bundled portrait as an inline WebP.
        const restorePhoto = (photo: string) => {
          if (namespace) return photo
          const oldPortrait = photo.startsWith("data:image/webp;base64,UklGRi6NAABXRUJQVlA4ICKNAADQGAKdASoAAgACPjEYikOi")
          return oldPortrait || photo === legacyProfilePhoto ? defaultProfilePhoto : photo
        }
        const photos = Array.isArray(stored.photos)
          ? stored.photos.filter((photo): photo is string => typeof photo === "string").map(restorePhoto)
          : defaultUserProfile.photos
        const storedInterests = Array.isArray(stored.interests)
          ? stored.interests
          : defaultUserProfile.interests
        const storedCategories = Array.isArray(stored.favoriteCategories)
          ? stored.favoriteCategories
          : defaultUserProfile.favoriteCategories
        const customInterest =
          stored.customInterest ||
          (storedCategories.includes("Other") ? stored.customCategory : "") ||
          ""
        setUserProfile({
          socialStyle: stored.socialStyle,
          discoverable: stored.discoverable,
          budget: stored.budget,
          preferredTime: stored.preferredTime,
          name: stored.name || defaultUserProfile.name,
          username: stored.username || defaultUserProfile.username,
          email: stored.email || defaultUserProfile.email,
          age:
            typeof stored.age === "number"
              ? stored.age
              : defaultUserProfile.age,
          location: stored.location || defaultUserProfile.location,
          bio: stored.bio || defaultUserProfile.bio,
          detail: stored.detail || defaultUserProfile.detail,
          interests:
            storedCategories.includes("Other") &&
            customInterest &&
            !storedInterests.includes("Other")
              ? [...storedInterests, "Other"]
              : storedInterests,
          favoriteCategories: storedCategories.filter(
            (category) => category !== "Other",
          ),
          customInterest,
          photos,
          primaryPhoto:
            stored.primaryPhoto && photos.includes(restorePhoto(stored.primaryPhoto))
              ? restorePhoto(stored.primaryPhoto)
              : photos[0] || "",
        })
      }
    } catch {
      setUserProfile(defaultUserProfile)
    }
  }, [])
  useEffect(() => {
    if (!hasUserProfileUpdateRef.current) return
    persistUserProfile(userProfile)
  }, [userProfile])
  const updateUserProfile = (changes: Partial<UserProfile>) => {
    hasUserProfileUpdateRef.current = true
    setUserProfile((current) => ({ ...current, ...changes }))
  }
  const completeAuth = (details: AuthDetails) => {
    const email=details.email.trim().toLowerCase()
    const previous=namespace
    namespace=email===defaultUserProfile.email?"":"plug:"+email+":"
    const exists=!namespace || Boolean(safeGetLocalStorage("plug-user-profile"))
    let error=""
    if(screen==="signup" && !details.demo) {
      if(exists) error="This profile exists. Use Log in."
      else {
        const photo=details.profilePhoto
        const profile:UserProfile={
          ...defaultUserProfile,...details,email,
          primaryPhoto:photo||"", photos:photo?[photo]:[],
        }
        if(!persistUserProfile(profile))error="Unable to store this profile. Check browser storage."
      }
    } else if(!exists) error="Profile not found on this device. Create a profile first."
    namespace=previous
    if(error){setToast(error);window.setTimeout(()=>setToast(""),3500);return}
    switchTo(email)
  }
  const navigate = (next: Screen) => {
    setScreen(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  const openEvent = (event: EventItem) => {
    setEventOrigin(screen)
    setSelectedEvent(event)
    navigate("detail")
  }
  const openPerson = (person: Person) => {
    if (blocked.includes(person.id)) return
    setSelectedPerson(person)
    setPersonOrigin(screen)
    navigate("public-profile")
  }
  const startChat = (
    person: Person,
    chatEvent?: EventItem,
    kind?: "match" | "friend",
  ) => {
    if (blocked.includes(person.id)) return
    const previous=matches.find(m=>m.personId===person.id && byId.has(m.eventId))
    const associatedEvent=chatEvent || (previous && byId.get(previous.eventId)) ||
      sharedEvents[person.id]?.at(-1)?.event || events[0]
    setChatPerson(person)
    setChatIsMatch(kind==="match" || Boolean(previous))
    setSelectedEvent(associatedEvent)
    setMatches(current=>current.map(m=>m.personId===person.id?{...m,unread:false}:m))
    setConversationOrder((current) => [
      person.id,
      ...current.filter((id) => id !== person.id),
    ])
    navigate("chat")
  }
  const blockUser = (id: string) => {
    const next = blocked.includes(id) ? blocked : [...blocked, id]
    setBlocked(next)
    safeSetLocalStorage("plug-blocked-users", JSON.stringify(next))
    setFriends((current) => current.filter((personId) => personId !== id))
    setFriendRequests((current) =>
      current.filter((personId) => personId !== id),
    )
    setSentRequests((current) =>
      current.filter((personId) => personId !== id),
    )
    setMatches(current=>current.filter(m=>m.personId!==id))
    setConversationOrder(current=>current.filter(personId=>personId!==id))
    navigate(personOrigin === "chat" ? "messages" : personOrigin)
  }
  const unblockUser = (id: string) => {
    const next = blocked.filter((personId) => personId !== id)
    setBlocked(next)
    safeSetLocalStorage("plug-blocked-users", JSON.stringify(next))
  }
  const toggleSaved = (id: string) => {
    const saving = !saved.includes(id)
    setSaved((current) =>
      current.includes(id)
        ? current.filter((savedId) => savedId !== id)
        : [...current, id],
    )
    setToast(saving ? "Saved to Profile" : "Removed from Saved Events")
    window.setTimeout(() => setToast(""), 1800)
  }
  const toggleGoing = (id: string) => {
    const event=eventItems.find(item=>item.id===id)
    if (!event || isEventPast(event))return
    if(!going.includes(id))setOpinions(prev=>({...prev,[id]:{}}))
    setGoing((current) =>
      current.includes(id)
        ? current.filter((eventId) => eventId !== id)
        : [...current, id],
    )
  }
  const friendshipStatus = (id: string): FriendshipStatus =>
    friends.includes(id)
      ? "friends"
      : sentRequests.includes(id)
        ? "sent"
        : friendRequests.includes(id)
          ? "incoming"
          : "none"
  const acceptFriendRequest = (id: string) => {
    setFriendRequests((current) => current.filter((personId) => personId !== id))
    setFriends((current) => (current.includes(id) ? current : [...current, id]))
    setToast(`${people.find((person) => person.id === id)?.name || "Friend"} is now your friend`)
    window.setTimeout(() => setToast(""), 2200)
  }
  const declineFriendRequest = (id: string) =>
    setFriendRequests((current) => current.filter((personId) => personId !== id))
  const friendshipAction = (id: string) => {
    const status = friendshipStatus(id)
    if (status === "friends") {
      setFriends((current) => current.filter((personId) => personId !== id))
    } else if (status === "sent") {
      setSentRequests((current) => current.filter((personId) => personId !== id))
    } else if (status === "incoming") {
      acceptFriendRequest(id)
    } else {
      setSentRequests((current) => [...current, id])
    }
  }
  const requestPermission = (
    permission: PermissionName,
    onAllow?: () => void,
  ) => {
    if (permissions[permission] === "allowed") {
      onAllow?.()
      return
    }
    pendingPermissionAction.current = onAllow || null
    setPendingPermission(permission)
  }
  const allowPermission = () => {
    if (!pendingPermission) return
    setPermissions((current) => ({
      ...current,
      [pendingPermission]: "allowed",
    }))
    pendingPermissionAction.current?.()
    pendingPermissionAction.current = null
    setPendingPermission(null)
  }
  const denyPermission = () => {
    if (!pendingPermission) return
    setPermissions((current) => ({
      ...current,
      [pendingPermission]: "denied",
    }))
    pendingPermissionAction.current = null
    setPendingPermission(null)
  }
  const sendSharedEvent = (ids: string[]) => {
    if (!shareEvent) return
    setGroups(prev=>({...prev,[shareEvent.id]:Array.from(new Set([...(prev[shareEvent.id]||[]),...ids]))}))
    setShares((current) => {
      const next = { ...current }
      ids.forEach((id) => {
        const existing = next[id] || []
        next[id] = [
          ...existing,
          {
            id: Date.now() + ids.indexOf(id),
            eventId: shareEvent.id,
            time: chatTime(),
          },
        ]
      })
      return next
    })
    setConversationOrder((current) => [
      ...ids,
      ...current.filter((id) => !ids.includes(id)),
    ])
    setToast(`Event shared with ${ids.length} friend${ids.length > 1 ? "s" : ""}`)
    setShareEvent(null)
    window.setTimeout(() => setToast(""), 2200)
  }
  const setTheme = (next: Theme) => {
    setThemeState(next)
    safeSetLocalStorage("plug-theme", next)
  }
  const friendPeople = people.filter(
    (person) => friends.includes(person.id) && !blocked.includes(person.id),
  )
  const orderedChatContacts = conversationOrder
    .map((id) => people.find((person) => person.id === id))
    .filter(
      (person): person is Person =>
        person !== undefined && !blocked.includes(person.id),
    )
  const plans = eventItems.filter(e=>going.includes(e.id))
  const upcoming = plans.filter(e=>interval(e)[1]>now).sort((a,b)=>interval(a)[0]-interval(b)[0])
  const eventMatchMap = useMemo(
    () => buildEventMatchMap(namespace ? eventItems : [...eventItems,...pastEvents], userProfile, saved, going, today, opinions, now),
    [eventItems, userProfile, saved, going, today, opinions, now],
  )
  const themed = (content: React.ReactNode) => (
    <div className={`theme-shell theme-${theme}`} onErrorCapture={e=>{
      const img=e.target
      if(img instanceof HTMLImageElement && !img.src.startsWith("data:image/svg+xml")){
        img.src=img.closest(".welcome-photo,.event-image,.detail-image,.dashboard-popular-grid,.share-event-preview")?eventPlaceholder:avatarFallback
      }
    }}>
      {content}
      {pendingPermission && (
        <PermissionDialog
          permission={pendingPermission}
          allow={allowPermission}
          deny={denyPermission}
        />
      )}
      {shareEvent && (
        <ShareEventSheet
          event={shareEvent}
          friends={friendPeople}
          close={() => setShareEvent(null)}
          send={sendSharedEvent}
        />
      )}
      {toast && <div className="app-toast"><Icon name="check" size={16} /> {toast}</div>}
    </div>
  )
  if (screen === "welcome")
    return themed(
      <Welcome
        onSignUp={() => navigate("signup")}
        onLogin={() => navigate("login")}
      />,
    )
  if (screen === "login")
    return themed(
      <AuthScreen
        mode="login"
        back={() => navigate("welcome")}
        switchMode={() => navigate("signup")}
        complete={completeAuth}
        profile={userProfile}
        requestPhotoPermission={(onAllow) =>
          requestPermission("photos", onAllow)
        }
      />,
    )
  if (screen === "signup")
    return themed(
      <AuthScreen
        mode="signup"
        back={() => navigate("welcome")}
        switchMode={() => navigate("login")}
        complete={completeAuth}
        profile={userProfile}
        requestPhotoPermission={(onAllow) =>
          requestPermission("photos", onAllow)
        }
      />,
    )
  if (screen === "change-password")
    return themed(
      <ChangePassword
        back={() => navigate("profile")}
        complete={() => navigate("profile")}
      />,
    )
  if (screen === "notifications")
    return themed(
      <NotificationsScreen
        notices={watch.notices}
        reminders={upcoming}
        listings={eventItems}
        groups={groups}
        back={() => navigate("home")}
        requests={people.filter((person) =>
          friendRequests.includes(person.id),
        )}
        accept={acceptFriendRequest}
        decline={declineFriendRequest}
        openPerson={openPerson}
        openEvent={openEvent}
        openMessages={() => navigate("messages")}
        matched={matched}
        matchedPerson={matchedPerson}
        openMatch={() => startChat(matchedPerson, matchedEvent, "match")}
      />,
    )
  if (screen === "people-search")
    return themed(
      <PeopleSearchScreen
        back={() => navigate("profile")}
        blocked={blocked}
        status={friendshipStatus}
        action={friendshipAction}
        decline={declineFriendRequest}
        openPerson={openPerson}
        profile={userProfile}
        going={going}
        saved={saved}
        friends={friends}
        friendRequests={friendRequests}
        sentRequests={sentRequests}
        eventsList={eventItems}
      />,
    )
  if (screen === "new-chat")
    return themed(
      <NewChatScreen
        back={() => navigate("messages")}
        friends={friendPeople}
        startChat={(person) => startChat(person, undefined, "friend")}
      />,
    )
  if (screen === "home")
    return themed(
      <HomeDashboard
        eventMatchMap={eventMatchMap}
        eventsList={eventItems}
        going={going}
        friends={friendPeople}
        openEvent={openEvent}
        navigate={navigate}
        share={setShareEvent}
        hasNotifications={watch.notices.some(n=>!n.read) || friendRequests.length > 0 || matchUnread || upcoming.some(e=>interval(e)[0]-now<86400000)}
        unread={matchUnread}
        profile={userProfile}
      />,
    )
  if (screen === "detail")
    return themed(
      <EventDetail
        opinion={opinions[selectedEvent.id]??{}}
        changeOpinion={value=>setOpinions(prev=>({...prev,[selectedEvent.id]:value}))}
        conflicts={upcoming.filter(e=>overlaps(e,selectedEvent))}
        invited={friendPeople.filter(p=>groups[selectedEvent.id]?.includes(p.id)).map(p=>p.name)}
        event={selectedEvent}
        saved={saved.includes(selectedEvent.id)}
        going={going.includes(selectedEvent.id)}
        toggleSaved={() => toggleSaved(selectedEvent.id)}
        toggleGoing={() => toggleGoing(selectedEvent.id)}
        back={() => navigate(eventOrigin)}
        findBuddy={userProfile.discoverable === false ? undefined : () => navigate("buddy-intro")}
        share={() => setShareEvent(selectedEvent)}
        match={eventOrigin === "explore" && feedMode === "all" ? undefined : eventMatchMap.get(selectedEvent.id)}
        editEvent={
          selectedEvent.owner ? () => navigate("edit-event") : undefined
        }
      />,
    )
  if (screen === "create-event")
    return themed(
      <CreateEvent
        back={() => navigate("home")}
        submit={(event) => {
          if(!saveHosted([event,...hosted]))return
          setGoing((current) => [...current, event.id])
          setSelectedEvent(event)
          setEventOrigin("home")
          navigate("detail")
        }}
        requestPhotoPermission={(onAllow) =>
          requestPermission("photos", onAllow)
        }
      />,
    )
  if (screen === "edit-event")
    return themed(
      <CreateEvent
        initialEvent={selectedEvent}
        back={() => navigate("detail")}
        submit={(event) => {
          if(!saveHosted(hosted.map(item=>item.id===event.id?event:item)))return
          setSelectedEvent(event)
          navigate("detail")
        }}
        onDelete={() => {
          if(!saveHosted(hosted.filter(item=>item.id!==selectedEvent.id)))return
          setGoing((current) =>
            current.filter((id) => id !== selectedEvent.id),
          )
          setSaved((current) =>
            current.filter((id) => id !== selectedEvent.id),
          )
          navigate("home")
        }}
        requestPhotoPermission={(onAllow) =>
          requestPermission("photos", onAllow)
        }
      />,
    )
  if (screen === "buddy-intro")
    return themed(
      <BuddyIntro
        event={selectedEvent}
        back={() => navigate("detail")}
        start={() => navigate("swipe")}
      />,
    )
  if (screen === "swipe")
    return themed(
      <SwipeScreen
        event={selectedEvent}
        back={() => navigate("detail")}
        processed={processedProfiles[selectedEvent.id] || []}
        blocked={blocked}
        filters={discoveryFilters}
        setFilters={setDiscoveryFilters}
        viewProfile={openPerson}
        profile={userProfile}
        onProcess={(person) =>
          setProcessedProfiles((current) => ({
            ...current,
            [selectedEvent.id]: [
              ...(current[selectedEvent.id] || []),
              person.id,
            ],
          }))
        }
        onMatch={(person) => {
          setMatches(prev=>[{personId:person.id,eventId:selectedEvent.id,unread:true},
            ...prev.filter(m=>m.personId!==person.id||m.eventId!==selectedEvent.id)])
          setConversationOrder(prev=>[person.id,...prev.filter(id=>id!==person.id)])
          setChatPerson(person)
          navigate("match")
        }}
      />,
    )
  if (screen === "match")
    return themed(
      <MatchScreen
        profile={userProfile}
        event={matchedEvent}
        person={matchedPerson}
        chat={() => startChat(matchedPerson, matchedEvent, "match")}
        continueSwiping={() => navigate("swipe")}
      />,
    )
  if (screen === "chat")
    return themed(
      <ChatScreen
        person={chatPerson}
        event={selectedEvent}
        messages={messagesByPerson[chatPerson.id] || []}
        setMessages={(messages) =>
          setMessagesByPerson((current) => ({
            ...current,
            [chatPerson.id]: messages,
          }))
        }
        back={() => navigate("messages")}
        friendship={friendshipStatus(chatPerson.id)}
        friendshipAction={() => friendshipAction(chatPerson.id)}
        viewProfile={() => openPerson(chatPerson)}
        openEvent={openEvent}
        sharedEvents={sharedEvents[chatPerson.id] || []}
        isMatch={chatIsMatch}
      />,
    )
  if (screen === "messages")
    return themed(
      <MessagesScreen
        messages={messagesByPerson}
        matchEvents={new Map(matches.slice().reverse().map(m=>[m.personId,byId.get(m.eventId)]))}
        contacts={orderedChatContacts}
        openChat={person=>startChat(person)}
        navigate={navigate}
        sharedEvents={sharedEvents}
        unread={sharedUnread}
      />,
    )
  if (screen === "public-profile")
    return themed(
      <PublicProfile
        person={selectedPerson}
        friendship={friendshipStatus(selectedPerson.id)}
        back={() => navigate(personOrigin)}
        friendshipAction={() => friendshipAction(selectedPerson.id)}
        declineRequest={() => declineFriendRequest(selectedPerson.id)}
        canMessage={
          friendshipStatus(selectedPerson.id) === "friends" ||
          (matches.some(m=>m.personId===selectedPerson.id))
        }
        message={() =>
          startChat(
            selectedPerson,
            undefined,
            matches.some(m=>m.personId===selectedPerson.id)
              ? "match"
              : "friend",
          )
        }
        openEvent={openEvent}
        blockUser={() => blockUser(selectedPerson.id)}
      />,
    )
  if (screen === "profile")
    return themed(
      <ProfileScreen
        navigate={navigate}
        unread={matchUnread}
        theme={theme}
        setTheme={setTheme}
        going={going}
        saved={saved}
        eventItems={eventItems}
        friends={friends}
        friendRequests={friendRequests}
        acceptRequest={acceptFriendRequest}
        declineRequest={declineFriendRequest}
        removeFriend={(id) =>
          setFriends((current) => current.filter((personId) => personId !== id))
        }
        openEvent={openEvent}
        openPerson={openPerson}
        logout={() => navigate("welcome")}
        blocked={blocked}
        unblock={unblockUser}
        permissions={permissions}
        requestPermission={requestPermission}
        profile={userProfile}
        updateProfile={updateUserProfile}
      />,
    )
  return themed(
      <Explore
        eventMatchMap={eventMatchMap}
        saved={saved}
        feedMode={feedMode}
        setFeedMode={setFeedMode}
        toggleSaved={toggleSaved}
        openEvent={openEvent}
        eventsList={eventItems}
        navigate={navigate}
        unread={matchUnread}
        share={setShareEvent}
        profile={userProfile}
      />,
    )
}
