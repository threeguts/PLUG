'use client'

import { useEffect, useMemo, useRef, useState } from "react"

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

type EventItem = {
  id: string
  title: string
  category: string
  date: string
  day: string
  time: string
  venue: string
  location: string
  price: number
  distance: number
  image: string
  description: string
  buddyCount: number
  tag: string
  owner?: boolean
  dateValue?: string
}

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

const defaultProfilePhoto =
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
  name: "Alex Morgan",
  username: "alexmorgan",
  email: "alex@example.com",
  age: 25,
  location: "Riverton",
  bio: "Curious local, live music regular, and always up for trying somewhere new.",
  detail:
    "I’m usually the person building the playlist, finding the after-show food spot, and convincing everyone that one more event is a good idea.",
  interests: ["Indie music", "Photography", "Cooking", "Pottery"],
  favoriteCategories: ["Music & concerts", "Workshops & classes"],
  customInterest: "",
  photos: [defaultProfilePhoto],
  primaryPhoto: defaultProfilePhoto,
}

const events: EventItem[] = [
  {
    id: "maple",
    title: "The Maple Tones — Live at The Loft",
    category: "Music",
    date: "Thu, 4 Dec",
    day: "04",
    time: "20:00–22:30",
    venue: "The Loft",
    location: "Old Town, Riverton",
    price: 15,
    distance: 1.8,
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=85",
    description:
      "An intimate indie performance at one of Riverton's best-loved small venues. Expect warm harmonies, close-up storytelling, and a relaxed crowd of curious music fans.\n\nDoors open early for a stripped-back acoustic support set and student-priced drinks. Come for the live music, stay for the post-show vinyl swap hosted by the band.",
    buddyCount: 28,
    tag: "Acoustic & vinyl",
    dateValue: "2026-12-04",
  },
  {
    id: "ai-buildathon",
    title: "AI & LLM Student Buildathon",
    category: "Tech",
    date: "Sat, 6 Dec",
    day: "06",
    time: "09:30–20:00",
    venue: "Innovation Dock",
    location: "M4H District, Rotterdam",
    price: 0,
    distance: 5.1,
    image:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=85",
    description:
      "A one-day student buildathon for small teams creating practical AI and LLM prototypes around accessibility, climate action, and campus life. Mentors from local startups will help turn rough concepts into working demos.\n\nCome with a team or join one during the morning match-up. Breakfast, lunch, cloud credits, and beginner-friendly workshops are included, and no previous hackathon experience is required.",
    buddyCount: 88,
    tag: "Hackathon · Free",
    dateValue: "2026-12-06",
  },
  {
    id: "rooftop",
    title: "Underground Electronic & Techno Night",
    category: "Nightlife",
    date: "Fri, 12 Dec",
    day: "12",
    time: "22:00–03:30",
    venue: "Kraftwerk Hall",
    location: "Kreuzberg, Berlin",
    price: 42,
    distance: 6.6,
    image:
      "https://images.unsplash.com/photo-1768006372422-54dbbf433252?auto=format&fit=crop&w=1000&q=85",
    description:
      "A high-energy underground electronic and techno night pairing rising student DJs with a reactive light installation inside a converted industrial hall.\n\nThe lineup moves from hypnotic melodic house to driving late-night techno, with a quieter ambient chillout room and alcohol-free craft bar open all evening. Ticket includes cloakroom access.",
    buddyCount: 126,
    tag: "Selling fast",
    dateValue: "2026-12-12",
  },
  {
    id: "study-cafe",
    title: "Exam Sprint & Lo-Fi Co-Study Night",
    category: "Career",
    date: "Sun, 14 Dec",
    day: "14",
    time: "18:00–22:00",
    venue: "Chapter House Café",
    location: "Campus Quarter, Riverton",
    price: 0,
    distance: 1.4,
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=85",
    description:
      "Beat finals-season procrastination with structured 45-minute Pomodoro study blocks, warm lo-fi playlists, and big communal tables packed with motivated students.\n\nFree filter coffee, herbal tea, high-speed Wi-Fi, and power strips are set up at every table. Take 15-minute stretch breaks together and reward yourself with pastries at the end.",
    buddyCount: 41,
    tag: "Free study hub",
    dateValue: "2026-12-14",
  },
  {
    id: "market",
    title: "Street Food & Vinyl Night Market",
    category: "Food",
    date: "Thu, 18 Dec",
    day: "18",
    time: "17:00–23:00",
    venue: "Riverside Yard",
    location: "Ribeira, Porto",
    price: 0,
    distance: 3.4,
    image:
      "https://images.unsplash.com/photo-1780767571176-6e173e76593d?auto=format&fit=crop&w=1000&q=85",
    description:
      "A winter night market bringing together independent street-food kitchens, crate-digging vinyl stalls, local makers, and open-air DJs beneath the lights by the Douro.\n\nEntry is free, with student tasting plates available from €4. Expect Portuguese classics, vegan pop-ups, spiced hot chocolate, and long communal tables made for meeting new people.",
    buddyCount: 74,
    tag: "Free entry",
    dateValue: "2026-12-18",
  },
  {
    id: "indie-rooftop",
    title: "Indie Rooftop Acoustic Session",
    category: "Music",
    date: "Sat, 20 Dec",
    day: "20",
    time: "16:30–19:30",
    venue: "Miradouro 21",
    location: "Alfama, Lisbon",
    price: 12,
    distance: 2.6,
    image:
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1000&q=85",
    description:
      "Three emerging indie artists play stripped-back acoustic sets as the sun drops over Lisbon's tiled rooftops. The mood is close, warm, and made for discovering a new favorite song.\n\nYour ticket includes a welcome drink and access to the after-set listening lounge. Capacity is capped at 80 guests so it stays easy to mingle and chat.",
    buddyCount: 46,
    tag: "Golden hour favorite",
    dateValue: "2026-12-20",
  },
  {
    id: "winter-festival",
    title: "Winter Lights & Indie Sound Festival",
    category: "Festivals",
    date: "Sat, 27 Dec",
    day: "27",
    time: "16:00–01:00",
    venue: "Warehouse District",
    location: "Canal Quarter, Riverton",
    price: 55,
    distance: 3.1,
    image:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=85",
    description:
      "Three indoor-outdoor stages of live indie bands, synth-pop acts, projection mapping, and late-night DJs taking over Riverton's historic canal warehouses between holidays.\n\nYour pass covers all three stages, interactive light rooms, and the heated street-food courtyard. Early-bird student groups save on shuttle rides home after midnight.",
    buddyCount: 142,
    tag: "Festival pass",
    dateValue: "2026-12-27",
  },
  {
    id: "design-jam",
    title: "Rapid UI/UX Design Jam: Better City Life",
    category: "Tech",
    date: "Sat, 10 Jan",
    day: "10",
    time: "12:00–18:00",
    venue: "The Tram Depot",
    location: "De Pijp, Amsterdam",
    price: 8,
    distance: 4.2,
    image:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=85",
    description:
      "A fast-paced collaborative UI/UX design sprint where mixed-skill teams rethink one everyday city experience, from late-night transit to finding quiet affordable study spaces.\n\nFacilitators guide rapid research, sketching, interactive prototyping, and a friendly final critique. Bring a laptop if you have one; snacks, markers, and starter kits are provided.",
    buddyCount: 39,
    tag: "Beginner friendly",
    dateValue: "2027-01-10",
  },
  {
    id: "pottery",
    title: "Late-Night Ceramics & Espresso Workshop",
    category: "Workshops",
    date: "Sun, 18 Jan",
    day: "18",
    time: "19:00–21:30",
    venue: "Soft Earth Studio & Café",
    location: "Market Quarter, Riverton",
    price: 15,
    distance: 4.7,
    image:
      "https://images.unsplash.com/photo-1760018861921-43af85ea6c4f?auto=format&fit=crop&w=1000&q=85",
    description:
      "A relaxed evening workshop with local ceramicist Lea Moreno. Learn simple hand-building techniques and shape a stoneware mug, matcha bowl, or planter at your own pace.\n\nClay, glazing, kiln firing, and a freshly pulled espresso or oat matcha are included. No experience is needed, and finished pieces can be picked up the following week.",
    buddyCount: 19,
    tag: "Clay & espresso",
    dateValue: "2027-01-18",
  },
  {
    id: "film",
    title: "Outdoor Short Film Night",
    category: "Film",
    date: "Fri, 23 Jan",
    day: "23",
    time: "20:30–23:00",
    venue: "Juniper Courtyard",
    location: "Riverside, Riverton",
    price: 8,
    distance: 5.4,
    image:
      "https://images.unsplash.com/photo-1762215609231-538f04f78d75?auto=format&fit=crop&w=1000&q=85",
    description:
      "A heated courtyard screening of bold short films from emerging student and local filmmakers, spanning indie animation, music documentaries, and experimental storytelling.\n\nGrab a wool blanket and settle in under the string lights before an informal Q&A with the directors. Fresh popcorn is included, and the café stays open until late.",
    buddyCount: 27,
    tag: "Unexpected find",
    dateValue: "2027-01-23",
  },
  {
    id: "startup-mixer",
    title: "Student Startup Pitch & Coffee Mixer",
    category: "Career",
    date: "Fri, 30 Jan",
    day: "30",
    time: "17:30–20:30",
    venue: "Foundry Coffee Lab",
    location: "Smithfield, Dublin",
    price: 5,
    distance: 2.9,
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1000&q=85",
    description:
      "Six student founders get four minutes each to pitch fresh ideas in creator tools, climate tech, campus logistics, and social impact to a supportive room.\n\nAfter the pitches, meet builders, designers, and early-career mentors over specialty coffee and pastries. The vibe is intentionally low-ego—great for first-time networkers.",
    buddyCount: 52,
    tag: "Founder pitch",
    dateValue: "2027-01-30",
  },
  {
    id: "yoga-park",
    title: "Morning Park Breathwork & Flow Yoga",
    category: "Wellness",
    date: "Sun, 1 Feb",
    day: "01",
    time: "09:00–10:30",
    venue: "Ciutadella Park",
    location: "El Born, Barcelona",
    price: 0,
    distance: 3.7,
    image:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=85",
    description:
      "Reset your Sunday with guided breathwork, an accessible outdoor flow yoga session, and ten minutes of quiet mindfulness beneath the palms in Ciutadella Park.\n\nAll levels are welcome and no experience or flexibility is expected. Bring a mat or beach towel and stay afterward for a free herbal tea circle with the student wellness collective.",
    buddyCount: 31,
    tag: "Free community session",
    dateValue: "2027-02-01",
  },
  {
    id: "dance-cypher",
    title: "Street Dance Cypher & Open Jam",
    category: "Sports",
    date: "Sat, 7 Feb",
    day: "07",
    time: "17:00–21:00",
    venue: "Underground Atrium",
    location: "Southbank, London",
    price: 7,
    distance: 4.5,
    image:
      "https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?auto=format&fit=crop&w=1000&q=85",
    description:
      "An open-floor street dance cypher featuring hip-hop, house, popping, and afrobeats grooves backed by live turntables and guest university dance crews.\n\nJump into the circle for fun 1v1 callouts or just hype up your friends from the sidelines. The first hour includes a relaxed beginner groove warm-up led by local choreographers.",
    buddyCount: 64,
    tag: "All styles welcome",
    dateValue: "2027-02-07",
  },
  {
    id: "comedy-karaoke",
    title: "Open-Mic Stand-Up Comedy & Karaoke",
    category: "Nightlife",
    date: "Fri, 13 Feb",
    day: "13",
    time: "19:30–23:30",
    venue: "The Lantern Room",
    location: "Nørrebro, Copenhagen",
    price: 12,
    distance: 4.9,
    image:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=85",
    description:
      "A high-spirit social night that opens with rapid-fire student stand-up comedy sets and rolls straight into crowd-picked karaoke classics.\n\nTaking the mic is completely optional—cheering loudly is encouraged. Arrive early to grab a group table reserved specifically for solo guests and new friends.",
    buddyCount: 67,
    tag: "Big group energy",
    dateValue: "2027-02-13",
  },
  {
    id: "street-basketball",
    title: "3v3 Street Basketball Tournament",
    category: "Sports",
    date: "Sat, 21 Feb",
    day: "21",
    time: "14:00–18:00",
    venue: "West Court",
    location: "Poblenou, Barcelona",
    price: 5,
    distance: 5.8,
    image:
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=85",
    description:
      "A friendly 3v3 streetball afternoon for mixed-ability student squads, with fast half-court games, rotating brackets, and courtside beats from campus DJs.\n\nSign up as a trio or join the free-agent pool when you arrive to get matched onto a team. Entry covers court time, cold water, and post-game pizza slices.",
    buddyCount: 43,
    tag: "Teams forming now",
    dateValue: "2027-02-21",
  },
  {
    id: "sunset-run",
    title: "Sunset 5K Social Run Club",
    category: "Sports",
    date: "Sun, 8 Mar",
    day: "08",
    time: "17:00–18:45",
    venue: "East River Steps",
    location: "Södermalm, Stockholm",
    price: 0,
    distance: 2.2,
    image:
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1000&q=85",
    description:
      "Pick a conversational 3K jog or a social 5K loop along the waterfront, paced by friendly student run leaders and timed for golden hour over the harbor.\n\nNo one gets left behind—there is always a dedicated party-pace group. The run wraps up with guided stretching, fresh fruit, and coffee plans nearby.",
    buddyCount: 58,
    tag: "5K & coffee",
    dateValue: "2027-03-08",
  },
  {
    id: "analog-walk",
    title: "Analog 35mm Street Photo Walk",
    category: "Art",
    date: "Sat, 14 Mar",
    day: "14",
    time: "13:00–16:00",
    venue: "North Gate Photo Lab",
    location: "Leith, Edinburgh",
    price: 10,
    distance: 4.4,
    image:
      "https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?auto=format&fit=crop&w=1000&q=85",
    description:
      "Wander Leith's painted shopfronts, docks, and cobbled lanes with a documentary photographer sharing practical prompts on natural light, framing, and candid portraits.\n\nAny camera is welcome, from vintage SLRs to disposables and phones. The walk finishes back at the lab with a darkroom demo and discounted 35mm film processing.",
    buddyCount: 24,
    tag: "Creative city walk",
    dateValue: "2027-03-14",
  },
  {
    id: "sustainability-forum",
    title: "Youth Tech & Sustainability Forum",
    category: "Career",
    date: "Sat, 21 Mar",
    day: "21",
    time: "10:30–16:00",
    venue: "Greenhouse Forum",
    location: "Schanzenviertel, Hamburg",
    price: 0,
    distance: 6.1,
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85",
    description:
      "Students, civic hackers, and climate organizers gather for hands-on sessions covering clean energy software, circular campus projects, and sustainable urban mobility.\n\nThe format mixes snappy lightning talks with small roundtable workshops where everyone pitches in. Plant-based lunch is included, and top team ideas win micro-grants.",
    buddyCount: 81,
    tag: "Make an impact",
    dateValue: "2027-03-21",
  },
  {
    id: "coastal-hike",
    title: "Weekend Coastal Trail Hike",
    category: "Outdoors",
    date: "Sat, 28 Mar",
    day: "28",
    time: "08:00–18:30",
    venue: "Brighton Station Meet Point",
    location: "North Laine, Brighton",
    price: 25,
    distance: 8.3,
    image:
      "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1000&q=85",
    description:
      "A guided student day hike along the white chalk cliffs of the Seven Sisters trail, packed with panoramic sea views, beach picnic stops, and an easygoing group pace.\n\nTicket includes return group coach transport from Brighton, an experienced trail leader, and hot drinks at the finish. Bring layered clothing, water, and sturdy sneakers.",
    buddyCount: 36,
    tag: "Weekend escape",
    dateValue: "2027-03-28",
  },
  {
    id: "ai-code-coffee",
    title: "Open-Source AI & Coffee Lab",
    category: "Tech",
    date: "Mon, 15 Dec",
    day: "15",
    time: "17:30–20:30",
    venue: "Bitcraft Commons",
    location: "Campus Quarter, Riverton",
    price: 0,
    distance: 1.9,
    image:
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=85",
    description:
      "A relaxed evening meetup for curious developers, designers, and students exploring open-weight AI models, creative coding, and side projects over freshly brewed pour-over coffee.\n\nBring your laptop for lightning demos, pair debugging, and informal tech networking. Beginner coders and non-technical builders are equally welcome.",
    buddyCount: 54,
    tag: "Tech & coffee",
    dateValue: "2026-12-15",
  },
  {
    id: "indie-synth-loft",
    title: "Indie & Electronic Live Showcase",
    category: "Music",
    date: "Fri, 16 Jan",
    day: "16",
    time: "20:00–23:30",
    venue: "Signal Works",
    location: "Canal Quarter, Riverton",
    price: 14,
    distance: 2.3,
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=85",
    description:
      "A double-bill live music showcase pairing guitar-driven indie bands with shimmering electronic synth sets and live visual art projections.\n\nDoors open with an indie vinyl listening bar before the main acts hit the floor. Ideal for music lovers looking for a friendly Friday crowd without club prices.",
    buddyCount: 62,
    tag: "Indie & electronic",
    dateValue: "2027-01-16",
  },
  {
    id: "board-game-espresso",
    title: "Board Games, Coffee & Street Bites",
    category: "Food",
    date: "Sun, 25 Jan",
    day: "25",
    time: "15:00–19:30",
    venue: "Roastery Yard",
    location: "De Pijp, Amsterdam",
    price: 6,
    distance: 3.2,
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=85",
    description:
      "Grab a table for modern strategy board games, quick social party games, specialty espresso tastings, and warm street-food bao and dumplings.\n\nGame hosts teach every rulebook in five minutes so solo visitors can jump straight into a friendly table and meet new people.",
    buddyCount: 47,
    tag: "Games & coffee",
    dateValue: "2027-01-25",
  },
  {
    id: "late-vinyl-dj",
    title: "Electronic Vinyl & Jazz-House Lounge",
    category: "Nightlife",
    date: "Sat, 31 Jan",
    day: "31",
    time: "21:30–02:00",
    venue: "Velvet Vault",
    location: "Ribeira, Porto",
    price: 18,
    distance: 3.6,
    image:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1000&q=85",
    description:
      "Selectors spin deep electronic music, nu-jazz, hip-hop instrumentals, and soulful house strictly on vinyl inside an intimate basement listening lounge.\n\nExpect warm analog sound, craft mocktails and cocktails, and plenty of room to dance or unwind on velvet booths with friends.",
    buddyCount: 71,
    tag: "Vinyl nightlife",
    dateValue: "2027-01-31",
  },
  {
    id: "urban-climb-fitness",
    title: "Evening Bouldering, Yoga & Smoothie Social",
    category: "Sports",
    date: "Wed, 11 Feb",
    day: "11",
    time: "18:30–21:00",
    venue: "Granite Loft",
    location: "Old Town, Riverton",
    price: 16,
    distance: 2.1,
    image:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=85",
    description:
      "An active midweek climbing and fitness session combining beginner-friendly bouldering routes, guided yoga mobility stretching, and a social smoothie hangout afterward.\n\nClimbing shoes are included in the entry fee, and coaches pair newcomers with relaxed climbing buddies all evening.",
    buddyCount: 49,
    tag: "Climb & flow",
    dateValue: "2027-02-11",
  },
  {
    id: "sunrise-photo-coffee",
    title: "Sunrise Street Photography & Espresso Walk",
    category: "Art",
    date: "Sat, 28 Feb",
    day: "28",
    time: "08:30–11:30",
    venue: "Atelier El Born",
    location: "El Born, Barcelona",
    price: 9,
    distance: 3.5,
    image:
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85",
    description:
      "Explore quiet morning alleys, golden architectural shadows, and neighborhood markets with fellow photography and visual art fans before finishing with fresh pastries and espresso.\n\nBring a mirrorless camera, 35mm film body, or smartphone—prompts cover street portraits, color storytelling, and candid motion.",
    buddyCount: 33,
    tag: "Photo & café",
    dateValue: "2027-02-28",
  },
  {
    id: "climate-founders-night",
    title: "Sustainability, Startups & Impact Mixer",
    category: "Career",
    date: "Thu, 5 Mar",
    day: "05",
    time: "18:00–21:00",
    venue: "Impact Hub",
    location: "Kreuzberg, Berlin",
    price: 0,
    distance: 4.8,
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=85",
    description:
      "Connect with student entrepreneurs, sustainability volunteers, and tech builders working on clean mobility, zero-waste food systems, and community action.\n\nIncludes rapid two-minute community intros, open project boards looking for collaborators, and plant-based snacks.",
    buddyCount: 77,
    tag: "Impact & startups",
    dateValue: "2027-03-05",
  },
  {
    id: "alpine-trail-cycling",
    title: "Coastal Trail Hike & Gravel Cycling Day",
    category: "Outdoors",
    date: "Thu, 19 Mar",
    day: "19",
    time: "09:00–16:30",
    venue: "Harbor Trailhead",
    location: "Södermalm, Stockholm",
    price: 18,
    distance: 3.9,
    image:
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1000&q=85",
    description:
      "Choose between a scenic coastal hiking group or a social gravel cycling loop through waterfront pine forests, reuniting midday for a lakeside campfire cooking picnic.\n\nGreat for travelers, outdoor lovers, and active folks looking to unplug in nature and swap stories over hot drinks.",
    buddyCount: 44,
    tag: "Hike & cycle",
    dateValue: "2027-03-19",
  },
]

const categoryPreferenceMap: Record<
  string,
  { categories: string[]; keywords: string[] }
> = {
  "Music & concerts": {
    categories: ["Music", "Festivals"],
    keywords: [
      "music",
      "indie",
      "acoustic",
      "concert",
      "band",
      "vinyl",
      "synth",
      "live",
      "electronic",
      "dj",
    ],
  },
  "Sports & fitness": {
    categories: ["Sports", "Wellness"],
    keywords: [
      "run",
      "5k",
      "basketball",
      "dance",
      "climb",
      "bouldering",
      "cycling",
      "fitness",
      "yoga",
      "sport",
    ],
  },
  "Tech & gaming": {
    categories: ["Tech"],
    keywords: [
      "ai",
      "llm",
      "tech",
      "coding",
      "design",
      "ui",
      "ux",
      "hackathon",
      "buildathon",
      "board game",
      "gaming",
      "open source",
      "software",
    ],
  },
  "Art & exhibitions": {
    categories: ["Art", "Film"],
    keywords: [
      "art",
      "photo",
      "photography",
      "35mm",
      "analog",
      "ceramics",
      "pottery",
      "creative",
      "visual",
      "darkroom",
    ],
  },
  "Workshops & classes": {
    categories: ["Workshops", "Tech", "Art"],
    keywords: [
      "workshop",
      "class",
      "hands on",
      "learn",
      "studio",
      "jam",
      "lab",
      "demo",
      "ceramic",
    ],
  },
  "Food & drink": {
    categories: ["Food"],
    keywords: [
      "food",
      "street food",
      "market",
      "coffee",
      "espresso",
      "matcha",
      "pastry",
      "cooking",
      "picnic",
      "drink",
      "tasting",
    ],
  },
  Nightlife: {
    categories: ["Nightlife", "Music"],
    keywords: [
      "night",
      "late night",
      "dj",
      "techno",
      "electronic",
      "karaoke",
      "comedy",
      "vinyl",
      "lounge",
    ],
  },
  "Outdoor & adventure": {
    categories: ["Outdoors", "Sports", "Wellness"],
    keywords: [
      "outdoor",
      "hike",
      "trail",
      "park",
      "coastal",
      "cliff",
      "cycling",
      "nature",
      "sunrise",
      "sunset",
    ],
  },
  Travel: {
    categories: ["Outdoors", "Festivals"],
    keywords: ["trail", "coastal", "escape", "walk", "city", "weekend"],
  },
  "Study & learning": {
    categories: ["Career", "Workshops", "Tech"],
    keywords: [
      "study",
      "co study",
      "pomodoro",
      "learn",
      "forum",
      "workshop",
      "mentor",
      "lab",
    ],
  },
  Networking: {
    categories: ["Career", "Tech"],
    keywords: [
      "mixer",
      "founder",
      "startup",
      "pitch",
      "network",
      "mentor",
      "meetup",
    ],
  },
  "Community & causes": {
    categories: ["Career", "Wellness", "Outdoors"],
    keywords: [
      "community",
      "sustainability",
      "climate",
      "accessibility",
      "circular",
      "volunteer",
      "impact",
    ],
  },
  "Film & culture": {
    categories: ["Film", "Art"],
    keywords: [
      "film",
      "cinema",
      "screening",
      "documentary",
      "animation",
      "culture",
      "portrait",
    ],
  },
  Festivals: {
    categories: ["Festivals", "Music"],
    keywords: ["festival", "stages", "pass", "lineup"],
  },
}

const interestKeywordMap: Record<string, string[]> = {
  "Indie music": ["indie", "acoustic", "band", "vinyl", "synth", "live music"],
  "Live music": ["live", "acoustic", "band", "showcase", "music", "festival"],
  "Electronic music": ["electronic", "techno", "synth", "dj", "house", "vinyl"],
  "Hip-hop & R&B": ["hip hop", "afrobeats", "cypher", "turntable", "groove"],
  Jazz: ["jazz", "nu jazz", "listening lounge", "vinyl", "acoustic"],
  Running: ["run", "5k", "3k", "jog", "pace"],
  Yoga: ["yoga", "breathwork", "mindfulness", "mobility", "stretching"],
  Climbing: ["climb", "bouldering", "granite", "routes"],
  Football: ["streetball", "3v3", "tournament", "teams", "squads"],
  Cycling: ["cycling", "gravel", "trail", "bike"],
  Gaming: ["board game", "gaming", "strategy", "tabletop", "party games"],
  "Tech meetups": [
    "ai",
    "llm",
    "tech",
    "buildathon",
    "hackathon",
    "coding",
    "developers",
    "ui",
    "ux",
    "open source",
    "startup",
  ],
  "Board games": ["board game", "tabletop", "strategy", "rulebook"],
  Photography: [
    "photo",
    "photography",
    "35mm",
    "analog",
    "darkroom",
    "camera",
    "portrait",
  ],
  Film: ["film", "cinema", "screening", "documentary", "animation"],
  Painting: ["creative", "ceramic", "workshop", "art", "visual"],
  Pottery: ["pottery", "ceramics", "clay", "glazing", "kiln", "stoneware"],
  Cooking: ["food", "street food", "cooking", "dumplings", "bao", "tasting", "pastry", "market"],
  Coffee: ["coffee", "espresso", "matcha", "roastery", "cafe", "pour over"],
  Nightlife: ["nightlife", "late night", "dj", "karaoke", "comedy", "techno", "lounge"],
  Hiking: ["hike", "trail", "cliffs", "forest", "coastal", "outdoor"],
  Travel: ["weekend escape", "coastal", "city", "walk", "lisbon", "porto", "barcelona"],
  "Study groups": ["study", "co study", "pomodoro", "exam", "cafe"],
  Networking: ["mixer", "networking", "founders", "startup", "pitch", "mentor"],
  Volunteering: ["volunteer", "sustainability", "climate", "impact", "community"],
  "Community events": ["community", "free", "communal", "social", "collective"],
}

type EventMatchResult = {
  score: number
  percent: number
  isRecommended: boolean
  matchedSignals: string[]
}

const scoreEventForProfile = (
  event: EventItem,
  profile: UserProfile,
): { rawScore: number; matchedSignals: string[] } => {
  const searchable = normalizeLookup(
    `${event.title} ${event.category} ${event.tag} ${event.description} ${event.venue} ${event.location}`,
  )
  const titleTagText = normalizeLookup(
    `${event.title} ${event.category} ${event.tag}`,
  )
  const matchedSignals: string[] = []
  let rawScore = 0

  const favoriteCategories = profile.favoriteCategories || []
  let categoryPoints = 0
  favoriteCategories.forEach((catLabel) => {
    const mapping = categoryPreferenceMap[catLabel]
    if (!mapping) return
    const directCat = mapping.categories.includes(event.category)
    const keywordHit = mapping.keywords.some((kw) =>
      searchable.includes(normalizeLookup(kw)),
    )
    if (directCat) {
      categoryPoints += 24
      matchedSignals.push(catLabel)
    } else if (keywordHit) {
      categoryPoints += 12
      matchedSignals.push(catLabel)
    }
  })
  rawScore += Math.min(categoryPoints, 34)

  const resolvedInterests = (profile.interests || [])
    .map((item) =>
      item === "Other" ? profile.customInterest.trim() : item,
    )
    .filter(Boolean)

  let interestMatches = 0
  let interestPoints = 0
  resolvedInterests.forEach((interest) => {
    const isCustom =
      profile.customInterest.trim() &&
      normalizeLookup(interest) === normalizeLookup(profile.customInterest.trim())
    const mappedKeywords = interestKeywordMap[interest]
    const tokens = mappedKeywords
      ? mappedKeywords
      : normalizeLookup(interest)
          .split(" ")
          .filter((token) => token.length >= 2)

    const inTitleOrTag = tokens.some((kw) =>
      titleTagText.includes(normalizeLookup(kw)),
    )
    const inBody = tokens.some((kw) =>
      searchable.includes(normalizeLookup(kw)),
    )
    if (inTitleOrTag || inBody) {
      interestMatches += 1
      matchedSignals.push(interest)
      const basePts =
        interestMatches === 1
          ? 19
          : interestMatches === 2
            ? 14
            : interestMatches === 3
              ? 10
              : 6
      interestPoints += basePts + (inTitleOrTag ? 4 : 0) + (isCustom ? 7 : 0)
    }
  })
  rawScore += Math.min(interestPoints, 46)

  const normalizedUserLocation = normalizeLookup(profile.location || "")
  const normalizedEventLocation = normalizeLookup(
    `${event.location} ${event.venue}`,
  )
  if (
    normalizedUserLocation &&
    normalizedEventLocation.includes(normalizedUserLocation)
  ) {
    rawScore += 10
    matchedSignals.push(profile.location)
  } else if (event.distance <= 3.0) {
    rawScore += 6
  } else if (event.distance <= 5.0) {
    rawScore += 3
  }

  const vibeWords = normalizeLookup(`${profile.bio} ${profile.detail}`)
    .split(" ")
    .filter((word) => word.length >= 5)
  const vibeHits = Array.from(new Set(vibeWords)).filter((word) =>
    searchable.includes(word),
  ).length
  rawScore += Math.min(vibeHits * 2, 6)

  if (event.price <= 15) {
    rawScore += 2
  }

  const tieBreaker =
    event.id.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 4
  rawScore += tieBreaker

  return { rawScore, matchedSignals: Array.from(new Set(matchedSignals)) }
}

const buildEventMatchMap = (
  list: EventItem[],
  profile: UserProfile,
): Map<string, EventMatchResult> => {
  const scored = list.map((event) => {
    const { rawScore, matchedSignals } = scoreEventForProfile(event, profile)
    const percent = Math.max(54, Math.min(98, Math.round(52 + rawScore * 0.5)))
    return { event, rawScore, percent, matchedSignals }
  })

  const sorted = [...scored].sort(
    (left, right) =>
      right.percent - left.percent ||
      right.rawScore - left.rawScore ||
      right.event.buddyCount - left.event.buddyCount,
  )

  const recommendedIds = new Set<string>()
  sorted.forEach((entry, index) => {
    if (index < 8 && entry.percent >= 74) {
      recommendedIds.add(entry.event.id)
    }
  })
  if (recommendedIds.size < 4) {
    sorted.slice(0, 4).forEach((entry) => {
      if (entry.percent >= 62 || recommendedIds.size < 3) {
        recommendedIds.add(entry.event.id)
      }
    })
  }

  const map = new Map<string, EventMatchResult>()
  scored.forEach((entry) => {
    map.set(entry.event.id, {
      score: entry.rawScore,
      percent: entry.percent,
      isRecommended: recommendedIds.has(entry.event.id),
      matchedSignals: entry.matchedSignals,
    })
  })
  return map
}

const normalizeLookup = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()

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
    venue: "Old Town Arts District",
    location: "Old Town, Riverton",
    price: 12,
    distance: 1.5,
    image:
      "https://images.unsplash.com/photo-1561214115-f2f134cc4912?auto=format&fit=crop&w=600&q=80",
    description:
      "An after-hours stroll through independent contemporary galleries in Old Town, complete with artist Q&As, warm studio lighting, and relaxed small-group conversations.",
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
    location: "Riverside, Riverton",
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
    name: "Maya Lin",
    username: "mayalin",
    email: "maya.lin@example.com",
    age: 24,
    location: "Riverton",
    image:
      "https://images.unsplash.com/photo-1769535855703-f24f1c9a4d7d?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1769535855703-f24f1c9a4d7d?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Illustrator, amateur drummer, and devoted finder of tiny music venues.",
    detail:
      "I moved to Riverton last year and I'm slowly working through every independent venue in the city. Usually early, always by the front.",
    interests: ["Indie music", "Coffee", "Photography", "Other"],
    customInterest: "Vinyl swap nights",
    favoriteCategories: ["Music & concerts", "Workshops & classes"],
  },
  {
    id: "leo",
    name: "Leo Bennett",
    username: "leobennett",
    email: "leo.bennett@example.com",
    age: 26,
    location: "Riverton",
    image:
      "https://images.unsplash.com/photo-1781935781399-9044dabd12db?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1781935781399-9044dabd12db?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "New to Riverton. Into live music, climbing, and finding the best late-night food.",
    detail:
      "Designer by day, playlist curator by night. Happy to meet at the venue or grab something nearby before the show.",
    interests: ["Live music", "Climbing", "Cooking", "Electronic music"],
    favoriteCategories: ["Nightlife", "Food & drink"],
  },
  {
    id: "nora",
    name: "Nora Vega",
    username: "noravega",
    email: "nora.vega@example.com",
    age: 23,
    location: "Riverton",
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
    name: "Samir Patel",
    username: "samirpatel",
    email: "samir.patel@example.com",
    age: 27,
    location: "Riverton",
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
    name: "Chloe Park",
    username: "chloepark",
    email: "chloe.park@example.com",
    age: 23,
    location: "Riverton",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Ceramics studio assistant, indie gig regular, and weekend espresso tinkerer.",
    detail:
      "Half my week goes into wheel-throwing mugs, the other half into tiny acoustic rooms around Old Town.",
    interests: ["Pottery", "Indie music", "Photography", "Coffee"],
    favoriteCategories: ["Workshops & classes", "Music & concerts"],
  },
  {
    id: "ethan",
    name: "Ethan Brooks",
    username: "ethanbrooks",
    email: "ethan.brooks@example.com",
    age: 25,
    location: "Riverton",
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
    name: "Sofia Alvarez",
    username: "sofiaalvarez",
    email: "sofia.alvarez@example.com",
    age: 22,
    location: "Riverton",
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
    name: "Marcus Reed",
    username: "marcusreed",
    email: "marcus.reed@example.com",
    age: 26,
    location: "Rotterdam",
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
    name: "Hana Kobayashi",
    username: "hanakobayashi",
    email: "hana.kobayashi@example.com",
    age: 24,
    location: "Amsterdam",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Product designer sketching in tram cafés and hunting for clay and game nights.",
    detail:
      "I love hands-on design jams, handmade ceramics, and welcoming tables where solo visitors feel right at home.",
    interests: ["Painting", "Pottery", "Board games", "Tech meetups"],
    favoriteCategories: ["Art & exhibitions", "Workshops & classes"],
  },
  {
    id: "kai",
    name: "Kai Lindqvist",
    username: "kailindqvist",
    email: "kai.lindqvist@example.com",
    age: 25,
    location: "Stockholm",
    image:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Architecture postgrad chasing waterfront 5K sunsets and gravel forest loops.",
    detail:
      "Big believer in conversational pace runs followed by cardamom buns and candid sunrise photos.",
    interests: ["Running", "Cycling", "Hiking", "Photography"],
    favoriteCategories: ["Sports & fitness", "Outdoor & adventure"],
  },
  {
    id: "priya",
    name: "Priya Nair",
    username: "priyanair",
    email: "priya.nair@example.com",
    age: 24,
    location: "Berlin",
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
    name: "Lucas Moreau",
    username: "lucasmoreau",
    email: "lucas.moreau@example.com",
    age: 23,
    location: "Lisbon",
    image:
      "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Exchange student hopping between rooftop acoustic gigs and weekend coastal trains.",
    detail:
      "Collecting indie festival wristbands and small-room gigs across Europe—say hi if you love live harmonies.",
    interests: ["Indie music", "Live music", "Travel", "Coffee"],
    favoriteCategories: ["Music & concerts", "Travel"],
  },
  {
    id: "zoe",
    name: "Zoe Carter",
    username: "zoecarter",
    email: "zoe.carter@example.com",
    age: 22,
    location: "Barcelona",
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
    name: "Mateo Silva",
    username: "mateosilva",
    email: "mateo.silva@example.com",
    age: 27,
    location: "Porto",
    image:
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Audio engineer crate-digging for nu-jazz records and late-night vinyl sets.",
    detail:
      "Happiest in warm basement listening rooms, riverside food markets, or comparing favorite synthesizers.",
    interests: ["Electronic music", "Jazz", "Nightlife", "Live music"],
    favoriteCategories: ["Nightlife", "Music & concerts"],
  },
  {
    id: "lena",
    name: "Lena Becker",
    username: "lenabecker",
    email: "lena.becker@example.com",
    age: 21,
    location: "Riverton",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=85",
    photos: [
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=85",
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=85",
    ],
    bio: "Media undergrad looking for focused Pomodoro study buddies and courtyard film nights.",
    detail:
      "Usually planted in Chapter House Café with headphones on, then sneaking out for Riverton indie shows.",
    interests: ["Study groups", "Film", "Indie music", "Community events"],
    favoriteCategories: ["Study & learning", "Film & culture"],
  },
  {
    id: "devon",
    name: "Devon Okafor",
    username: "devonokafor",
    email: "devon.okafor@example.com",
    age: 26,
    location: "London",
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

const pad2 = (value: number) => String(value).padStart(2, "0")

const getLocalTodayStart = (): Date => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

const formatLocalIsoDate = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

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
  parseEventLocalDate(event, todayStart).getTime() < todayStart.getTime()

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

const safeSetLocalStorage = (key: string, value: string): boolean => {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

const safeGetLocalStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

const safeSetSessionStorage = (key: string, value: string): boolean => {
  try {
    sessionStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

const safeGetSessionStorage = (key: string): string | null => {
  try {
    return sessionStorage.getItem(key)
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
    text: "Hey Alex! Glad we matched for The Maple Tones.",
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
            <p>The Maple Tones · Friday</p>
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
      complete({
        name: signingUp ? displayName.trim() : undefined,
        username: signingUp
          ? username.trim().replace(/^@/, "")
          : undefined,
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
          <p className="required-note"><b>*</b> Required fields</p>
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
              {!signingUp && <button type="button">Forgot password?</button>}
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
          onClick={() =>
            complete({
              name: displayName.trim() || profile.name,
              username:
                username.trim().replace(/^@/, "") || profile.username,
              email: email.trim() || profile.email,
              profilePhoto: profilePhoto || undefined,
              age: Number(age) >= 18 ? Number(age) : profile.age,
              location: location.trim() || profile.location,
              bio: bio.trim() || profile.bio,
              detail: detail.trim() || profile.detail,
              interests: selectedInterests.length
                ? selectedInterests
                : profile.interests,
              favoriteCategories: selectedCategories.length
                ? selectedCategories
                : profile.favoriteCategories,
              customInterest: selectedInterests.includes("Other")
                ? customInterest.trim()
                : selectedInterests.length
                  ? ""
                  : profile.customInterest,
            })
          }
        >
          <span aria-hidden="true">G</span>
          Continue with Google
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
          <p>Use at least eight characters and keep it unique to PLUG.</p>
        </div>
        <form
          className="auth-form"
          onSubmit={(event) => {
            event.preventDefault()
            setSubmitted(true)
            if (valid) complete()
          }}
        >
          <p className="required-note"><b>*</b> Required fields</p>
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
          <Button type="submit">Update password <Icon name="check" /></Button>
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
  return (
    <div className="sheet-layer" onClick={close}>
      <section className="share-sheet" onClick={(click) => click.stopPropagation()}>
        <span className="sheet-handle" />
        <div className="sheet-heading">
          <div>
            <small>Send through PLUG</small>
            <h2>Share with friends</h2>
          </div>
          <button onClick={close}><Icon name="close" /></button>
        </div>
        <div className="share-event-preview">
          <img src={event.image} alt="" />
          <span>
            <strong>{event.title}</strong>
            <p>{event.date} · {event.venue}</p>
          </span>
        </div>
        <p className="share-helper">Choose one or more friends.</p>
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
          Send event{selected.length > 1 ? ` to ${selected.length} friends` : ""}
        </Button>
      </section>
    </div>
  )
}

function NotificationsScreen({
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
          <button className="notification-item" onClick={() => openPerson(people[3])}>
            <img src={people[3].image} alt="" />
            <div>
              <p><strong>Sam accepted your friend request.</strong></p>
              <small>8 min ago · You’re now friends</small>
            </div>
            <Icon name="chevron" />
          </button>
          <button className="notification-item" onClick={() => openEvent(events[0])}>
            <img src={people[0].image} alt="" />
            <div>
              <p><strong>Maya</strong> is going to The Maple Tones.</p>
              <small>12 min ago · Friend activity</small>
            </div>
            <Icon name="chevron" />
          </button>
          <button className="notification-item unread" onClick={() => openEvent(events[3])}>
            <span className="notification-icon"><Icon name="ticket" /></span>
            <div>
              <p><strong>Event invitation:</strong> Maya invited you to Riverside Makers Market.</p>
              <small>35 min ago</small>
            </div>
            <Icon name="chevron" />
          </button>
          <button className="notification-item" onClick={() => openEvent(events[2])}>
            <span className="notification-icon"><Icon name="share" /></span>
            <div>
              <p><strong>Leo shared an event:</strong> Pottery for Beginners.</p>
              <small>1 hr ago</small>
            </div>
            <Icon name="chevron" />
          </button>
          <button className="notification-item" onClick={() => openEvent(events[0])}>
            <span className="notification-icon"><Icon name="info" /></span>
            <div>
              <p><strong>Event update:</strong> Doors now open at 19:30 for The Maple Tones.</p>
              <small>2 hrs ago</small>
            </div>
            <Icon name="chevron" />
          </button>
          <button className="notification-item unread" onClick={openMessages}>
            <img src={people[1].image} alt="" />
            <div>
              <p><strong>Leo sent a new message.</strong></p>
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
  recommendationBadge = false,
  matchPercent,
}: {
  event: EventItem
  saved: boolean
  onSave: () => void
  onOpen: () => void
  onShare?: () => void
  featured?: boolean
  recommendationBadge?: boolean
  matchPercent?: number
}) {
  return (
    <article
      className={`event-card ${featured ? "featured" : ""}`}
      onClick={onOpen}
    >
      <div className="event-image">
        <img
          src={event.image}
          alt={event.title}
          onError={handleEventImageError}
        />
        <span className="match-tag">
          <Icon name="spark" size={13} />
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
            {recommendationBadge && (
              <span className="recommended-result-badge">
                <Icon name="spark" size={10} />
                {matchPercent !== undefined
                  ? `Recommended · ${matchPercent}%`
                  : "Recommended"}
              </span>
            )}
          </div>
          <h3>{event.title}</h3>
          <p>
            <Icon name="pin" size={14} />
            {event.venue} · {event.location.split(",")[0]}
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
    [eventsList, going, todayStart],
  )
  const visibleAttending = showAllAttending
    ? upcomingAttending
    : upcomingAttending.slice(0, 1)

  const allAttendedHistory = useMemo(
    () => mergeAttendedEventHistory(attendedEvents, pastEvents, todayStart),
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

  const activeEvents = useMemo(() => {
    const upcoming = eventsList.filter((event) => !isEventPast(event, todayStart))
    return upcoming.length ? upcoming : eventsList
  }, [eventsList, todayStart])

  const friendActivity = friends.slice(0, 3).map((friend, index) => ({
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
                      <img src={event.image} alt="" />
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
              <span className="home-section-label">Trending now</span>
              <h2>Popular events</h2>
            </div>
            <button onClick={() => navigate("explore")}>Explore all</button>
          </div>
          <div className="dashboard-popular-grid">
            {activeEvents.slice(0, 2).map((event) => (
              <article key={event.id}>
                <button onClick={() => openEvent(event)}>
                  <img src={event.image} alt="" />
                  <span>{event.category}</span>
                  <h3>{event.title}</h3>
                  <p>{event.date} · {event.location.split(",")[0]}</p>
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
                        <img src={event.image} alt="" />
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

function Home({
  saved,
  going,
  eventsList,
  blocked,
  friends,
  toggleSaved,
  friendStatus,
  friendAction,
  openPerson,
  openEvent,
  navigate,
  unread,
  profile,
  resultsOnly = false,
}: {
  saved: string[]
  going: string[]
  eventsList: EventItem[]
  blocked: string[]
  friends: string[]
  toggleSaved: (id: string) => void
  friendStatus: (id: string) => FriendshipStatus
  friendAction: (id: string) => void
  openPerson: (person: Person) => void
  openEvent: (event: EventItem) => void
  navigate: (screen: Screen) => void
  unread: boolean
  profile: UserProfile
  resultsOnly?: boolean
}) {
  const [activeVibe, setActiveVibe] = useState("All")
  const [filterOpen, setFilterOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [searchMode, setSearchMode] = useState<"events" | "people">("events")
  const [homeDate, setHomeDate] = useState(
    resultsOnly ? "Pick a date" : "Tonight",
  )
  const [homeArea, setHomeArea] = useState("Near me")
  const [locationSearch, setLocationSearch] = useState("")
  const [radius, setRadius] = useState(resultsOnly ? 50 : 10)
  const [budgetMin, setBudgetMin] = useState(0)
  const [budgetMax, setBudgetMax] = useState(resultsOnly ? 100 : 60)
  const [showAll, setShowAll] = useState(false)
  const visiblePeople = people.filter((person) => !blocked.includes(person.id))
  const categories: { label: string; icon: IconName }[] = [
    { label: "All", icon: "compass" },
    { label: "Music", icon: "spark" },
    { label: "Nightlife", icon: "clock" },
    { label: "Festivals", icon: "ticket" },
    { label: "Art", icon: "compass" },
    { label: "Sports", icon: "users" },
    { label: "Workshops", icon: "plug" },
    { label: "Food", icon: "heart" },
    { label: "Other", icon: "more" },
  ]
  const todayIso = useLocalTodayIso()
  const todayStart = useMemo(() => parseIsoLocalDate(todayIso), [todayIso])
  const visibleEvents = useMemo(
    () =>
      eventsList.filter((event) => {
        if (isEventPast(event, todayStart)) return false
        const query =
          searchMode === "events" ? search.trim().toLowerCase() : ""
        const matchesSearch =
          !query ||
          `${event.title} ${event.category} ${event.venue} ${event.location}`
            .toLowerCase()
            .includes(query)
        const categoryAliases: Record<string, string[]> = {
          Art: ["Film", "Art"],
          Food: ["Food"],
          Sports: ["Sports"],
        }
        const matchesCategory =
          activeVibe === "All" ||
          event.category === activeVibe ||
          (categoryAliases[activeVibe] || []).includes(event.category)
        const searchedLocation = locationSearch.trim().toLowerCase()
        const matchesLocation =
          homeArea === "Search"
            ? `${event.location} ${event.venue}`
                .toLowerCase()
                .includes(searchedLocation)
            : homeArea === "Near me"
              ? event.distance <= radius
              : event.location.includes(homeArea)
        const matchesBudget =
          event.price >= budgetMin && event.price <= budgetMax
        const matchesDate =
          homeDate === "Pick a date" ||
          (homeDate === "Tonight"
            ? ["maple", "rooftop"].includes(event.id)
            : ["maple", "pottery", "market"].includes(event.id))
        return (
          matchesSearch &&
          matchesCategory &&
          matchesLocation &&
          matchesBudget &&
          matchesDate
        )
      }),
    [
      activeVibe,
      search,
      locationSearch,
      homeArea,
      radius,
      budgetMin,
      budgetMax,
      homeDate,
      searchMode,
      eventsList,
      todayStart,
    ],
  )
  const featuredEvent =
    visibleEvents[0] ||
    eventsList.find((event) => !isEventPast(event, todayStart)) ||
    eventsList[0]
  const upcomingEvents = useMemo(
    () =>
      splitAttendingEvents(
        eventsList.filter((event) => going.includes(event.id)),
        todayStart,
      ).upcoming,
    [eventsList, going, todayStart],
  )
  const peopleMatches = useMemo(() => {
    if (searchMode !== "people") return []
    const query = search.trim().toLowerCase()
    const filtered = people.filter((person) => {
      if (blocked.includes(person.id)) return false
      if (!query && friendStatus(person.id) !== "none") return false
      const resolvedInterests = personInterests(person)
      return (
        !query ||
        `${person.name} @${person.username} ${person.location} ${person.bio} ${resolvedInterests.join(" ")} ${person.favoriteCategories.join(" ")}`
          .toLowerCase()
          .includes(query)
      )
    })
    return filtered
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
      }))
      .sort(
        (left, right) =>
          right.match.score - left.match.score ||
          left.person.name.localeCompare(right.person.name),
      )
  }, [
    searchMode,
    search,
    blocked,
    friends,
    friendStatus,
    profile,
    going,
    saved,
    eventsList,
  ])
  const revealAll = () => {
    setShowAll(true)
    window.setTimeout(
      () =>
        document
          .getElementById("home-results")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      50,
    )
  }
  const submitSearch = () => {
    if (searchMode === "events" && search.trim()) revealAll()
  }
  return (
    <div className="screen home-screen">
      <header className="home-header">
        <Logo />
        <div className="home-actions">
          <button
            className="notification-button"
            onClick={() => navigate("notifications")}
            aria-label="Notifications"
          >
            <Icon name="bell" />
            <i />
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
          <h1>
            Ready to make
            <br />some <em>plans?</em>
          </h1>
        </section>
        <div className="native-search">
          <Icon name="search" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") submitSearch()
            }}
            placeholder={
              searchMode === "events"
                ? "Search events, artists or venues"
                : "Search people by name or interests"
            }
          />
          <button onClick={() => setFilterOpen(true)} aria-label="Open filters">
            <Icon name="tune" size={17} />
          </button>
        </div>
        <div className="search-mode-toggle">
          <button
            className={searchMode === "events" ? "active" : ""}
            onClick={() => {
              setSearchMode("events")
              setSearch("")
            }}
          >
            <Icon name="ticket" size={14} />
            Events
          </button>
          <button
            className={searchMode === "people" ? "active" : ""}
            onClick={() => {
              setSearchMode("people")
              setSearch("")
            }}
          >
            <Icon name="users" size={14} />
            People
          </button>
        </div>
        {searchMode === "people" && peopleMatches.length > 0 && (
          <section className="people-search-results">
            <div className="people-search-heading">
              <span>{search.trim() ? "People on PLUG" : "Suggested for you"}</span>
              <small>{peopleMatches.length} found</small>
            </div>
            {peopleMatches.map(({ person, match }) => {
              const status = friendStatus(person.id)
              const resolvedInterests = personInterests(person)
              return (
                <div className="people-search-row" key={person.id}>
                  <button
                    className="people-result-avatar"
                    onClick={() => openPerson(person)}
                  >
                    <img src={person.image} alt={person.name} />
                  </button>
                  <button
                    className="people-result-copy"
                    onClick={() => openPerson(person)}
                  >
                    <strong>{person.name}, {person.age}</strong>
                    <small className="people-result-username">@{person.username} · {person.location}</small>
                    <p>
                      {match.score > 0
                        ? match.matchReason
                        : resolvedInterests.slice(0, 2).join(" · ")}
                    </p>
                  </button>
                  <button
                    className={status !== "none" ? "friends" : ""}
                    onClick={() => friendAction(person.id)}
                  >
                    <Icon
                      name={status === "friends" ? "check" : "user-plus"}
                      size={13}
                    />
                    {status === "friends"
                      ? "Friends"
                      : status === "sent"
                        ? "Request Sent"
                        : status === "incoming"
                          ? "Accept"
                          : "Add Friend"}
                  </button>
                </div>
              )
            })}
          </section>
        )}
        {searchMode === "people" && search.trim() && peopleMatches.length === 0 && (
          <div className="people-search-empty">
            <Icon name="search" />
            <strong>No people found</strong>
            <p>Try another name or interest.</p>
          </div>
        )}
        <section className="vibe-section">
          <div className="section-heading">
            <h2>Explore vibes</h2>
            <button onClick={() => navigate("explore")}>See all</button>
          </div>
          <div className="vibe-scroll">
            {categories.map((category) => (
              <button
                key={category.label}
                className={activeVibe === category.label ? "active" : ""}
                onClick={() => {
                  setActiveVibe(category.label)
                  setShowAll(true)
                }}
              >
                <span><Icon name={category.icon} size={17} /></span>
                {category.label}
              </button>
            ))}
          </div>
        </section>
        {!resultsOnly && (
          <section className="home-upcoming">
            <div className="section-heading">
              <div>
                <span className="home-section-label">Plans you've locked in</span>
                <h2>Your upcoming events</h2>
              </div>
              {upcomingEvents.length > 0 && (
                <button onClick={() => navigate("profile")}>View plans</button>
              )}
            </div>
            {upcomingEvents.length ? (
              <div className="upcoming-scroll">
                {upcomingEvents.map((event) => (
                  <article key={event.id} onClick={() => openEvent(event)}>
                    <img src={event.image} alt={event.title} />
                    <div>
                      <span>
                        <Icon name="check" size={12} />
                        You're going
                      </span>
                      <h3>{event.title}</h3>
                      <p>{event.date} · {event.venue}</p>
                    </div>
                    <Icon name="chevron" />
                  </article>
                ))}
              </div>
            ) : (
              <button
                className="upcoming-empty"
                onClick={() => navigate("explore")}
              >
                <span><Icon name="calendar" /></span>
                <div>
                  <strong>No plans locked in yet</strong>
                  <p>Find an event and tap “I'm going” to add it here.</p>
                </div>
                <Icon name="chevron" />
              </button>
            )}
            <button
              className="host-event-callout"
              onClick={() => navigate("create-event")}
            >
              <span><Icon name="plus" /></span>
              <div>
                <strong>Create your own event</strong>
                <p>Have a plan in mind? Bring your people together.</p>
              </div>
              <Icon name="chevron" />
            </button>
          </section>
        )}
        {!resultsOnly && <section className="featured-section">
          <div className="section-heading">
            <div>
              <span className="home-section-label">Your main character moment</span>
              <h2>Picked for tonight</h2>
            </div>
            <button onClick={() => navigate("explore")}>See all</button>
          </div>
          <article
            className="hero-event"
            onClick={() => openEvent(featuredEvent)}
          >
            <img src={featuredEvent.image} alt={featuredEvent.title} />
            <div className="hero-event-shade" />
            <div className="hero-event-top">
              <span>
                <Icon name="spark" size={13} />
                Picked for you
              </span>
              <button
                className={saved.includes(featuredEvent.id) ? "saved" : ""}
                onClick={(event) => {
                  event.stopPropagation()
                  toggleSaved(featuredEvent.id)
                }}
              >
                <Icon name="heart" size={18} />
              </button>
            </div>
            <div className="hero-event-copy">
              <span>{featuredEvent.date} · {featuredEvent.time.split("–")[0]}</span>
              <h2>{featuredEvent.title}</h2>
              <p>
                <Icon name="pin" size={14} />
                {featuredEvent.venue}, {featuredEvent.location.split(",")[0]}
              </p>
              <div>
                <span className="hero-price">
                  {featuredEvent.price === 0 ? "Free" : `€${featuredEvent.price}`}
                </span>
                <span className="hero-people">
                  <span className="tiny-faces">
                    {visiblePeople.slice(0, 3).map((person) => (
                      <span
                        key={person.id}
                        className="masked-avatar hero-tiny-avatar"
                        aria-hidden="true"
                      >
                        {profileInitials(person.name)}
                      </span>
                    ))}
                  </span>
                  {visiblePeople.slice(0, 2).map((person) => person.name).join(", ")}
                  {" "}+{Math.max(featuredEvent.buddyCount - 2, 1)} are going
                </span>
              </div>
            </div>
          </article>
        </section>}
        {!resultsOnly && <section className="for-you-section">
          <div className="section-heading">
            <div>
              <span className="home-section-label">The algorithm gets you</span>
              <h2>Recommended for You</h2>
            </div>
            <button onClick={() => navigate("explore")}>See all</button>
          </div>
          <div className="recommend-scroll">
            {eventsList
              .filter((event) => event.id !== featuredEvent.id)
              .map((event) => ({
                event,
                match: buildEventMatchMap(eventsList, profile).get(event.id),
              }))
              .sort(
                (left, right) =>
                  (right.match?.percent ?? 0) - (left.match?.percent ?? 0),
              )
              .slice(0, 3)
              .map(({ event, match }) => (
                <article key={event.id} onClick={() => openEvent(event)}>
                  <div className="recommend-image">
                    <img
                      src={event.image}
                      alt={event.title}
                      onError={handleEventImageError}
                    />
                    <span>{event.category}</span>
                    <button
                      className={saved.includes(event.id) ? "saved" : ""}
                      onClick={(click) => {
                        click.stopPropagation()
                        toggleSaved(event.id)
                      }}
                    >
                      <Icon name="heart" size={16} />
                    </button>
                  </div>
                  <div className="recommend-copy">
                    <span className="reason-label">
                      <Icon name="spark" size={11} />
                      {match?.matchedSignals.length
                        ? `${match.percent}% match · ${match.matchedSignals[0]}`
                        : `${match?.percent ?? 80}% match`}
                    </span>
                    <h3>{event.title}</h3>
                    <p>{event.date} · {event.location.split(",")[0]}</p>
                    <strong>{event.price === 0 ? "Free" : `€${event.price}`}</strong>
                  </div>
                  <FriendAttendance event={event} compact />
                </article>
              ))}
          </div>
        </section>}
        {!resultsOnly && <section className="popular-section">
          <div className="section-heading">
            <div>
              <span className="home-section-label">Everyone's talking about</span>
              <h2>Popular this week</h2>
            </div>
            <button onClick={() => navigate("explore")}>View all</button>
          </div>
          <div className="weekly-list">
            {(visibleEvents.length ? visibleEvents : eventsList)
              .slice(-2)
              .map((event, index) => (
              <article key={event.id} onClick={() => openEvent(event)}>
                <span className="trend-number">0{index + 1}</span>
                <img src={event.image} alt={event.title} />
                <div>
                  <span>{event.category}</span>
                  <h3>{event.title}</h3>
                  <p>{event.date} · {event.venue}</p>
                </div>
                <Icon name="chevron" />
              </article>
              ))}
          </div>
        </section>}
        {(showAll || resultsOnly) && (
          <section className="home-results" id="home-results">
            <div className="section-heading">
              <div>
                <span className="home-section-label">Your current filters</span>
                <h2>All matching events</h2>
              </div>
              <button
                onClick={() => {
                  setActiveVibe("All")
                  setSearch("")
                  setLocationSearch("")
                  setHomeArea("Near me")
                  setRadius(10)
                  setHomeDate("Pick a date")
                  setBudgetMin(0)
                  setBudgetMax(100)
                }}
              >
                Reset
              </button>
            </div>
            {visibleEvents.length ? (
              visibleEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  saved={saved.includes(event.id)}
                  onSave={() => toggleSaved(event.id)}
                  onOpen={() => openEvent(event)}
                />
              ))
            ) : (
              <EmptyState
                icon="search"
                title="No events match yet"
                text="Try widening your radius, budget, or choosing another vibe."
              />
            )}
          </section>
        )}
        {!resultsOnly && <section className="people-promo">
          <div className="promo-orbits">
            {visiblePeople.slice(0, 3).map((person) => (
              <span
                key={person.id}
                className="masked-avatar promo-orbit-avatar"
                aria-hidden="true"
              >
                {profileInitials(person.name)}
              </span>
            ))}
          </div>
          <div>
            <span className="home-section-label">PLUG into your people</span>
            <h2>Don't go alone.</h2>
            <p>
              Your next favorite memory might start with someone you haven't met yet.
            </p>
            <Button onClick={() => navigate("explore")}>
              Find your people <Icon name="chevron" size={16} />
            </Button>
          </div>
        </section>}
      </main>
      {filterOpen && (
        <div className="sheet-layer" onClick={() => setFilterOpen(false)}>
          <section
            className="filter-sheet"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="sheet-handle" />
            <div className="sheet-heading">
              <div>
                <small>Make it your night</small>
                <h2>Quick filters</h2>
              </div>
              <button onClick={() => setFilterOpen(false)}>
                <Icon name="close" />
              </button>
            </div>
            <label>
              When
              <div className="sheet-options">
                {["Tonight", "This weekend", "Pick a date"].map((option) => (
                  <button
                    key={option}
                    className={homeDate === option ? "active" : ""}
                    onClick={() => setHomeDate(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </label>
            <label>
              Where
              <div className="location-search">
                <Icon name="search" size={17} />
                <input
                  value={locationSearch}
                  onChange={(event) => {
                    setLocationSearch(event.target.value)
                    if (event.target.value) setHomeArea("Search")
                  }}
                  placeholder="Search city, area or venue"
                />
                {locationSearch && (
                  <button
                    onClick={() => {
                      setLocationSearch("")
                      setHomeArea("Near me")
                    }}
                    aria-label="Clear location"
                  >
                    <Icon name="close" size={15} />
                  </button>
                )}
              </div>
              <div className="sheet-options">
                {["Near me", "Old Town", "Riverside"].map((option) => (
                  <button
                    key={option}
                    className={homeArea === option ? "active" : ""}
                    onClick={() => setHomeArea(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {homeArea === "Near me" && (
                <div className="range-control">
                  <div>
                    <span>Search radius</span>
                    <strong>{radius} km</strong>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={radius}
                    onChange={(event) => setRadius(Number(event.target.value))}
                    aria-label="Search radius in kilometers"
                  />
                  <div className="range-ends">
                    <span>1 km</span>
                    <span>50 km</span>
                  </div>
                </div>
              )}
            </label>
            <label>
              Budget
              <div className="budget-summary">
                <span>Your range</span>
                <strong>
                  €{budgetMin} — {budgetMax === 100 ? "€100+" : `€${budgetMax}`}
                </strong>
              </div>
              <div className="budget-ranges">
                <div className="range-control">
                  <div>
                    <span>Minimum</span>
                    <strong>€{budgetMin}</strong>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={budgetMin}
                    onChange={(event) =>
                      setBudgetMin(
                        Math.min(Number(event.target.value), budgetMax),
                      )
                    }
                    aria-label="Minimum event budget"
                  />
                </div>
                <div className="range-control">
                  <div>
                    <span>Maximum</span>
                    <strong>
                      {budgetMax === 100 ? "€100+" : `€${budgetMax}`}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={budgetMax}
                    onChange={(event) =>
                      setBudgetMax(
                        Math.max(Number(event.target.value), budgetMin),
                      )
                    }
                    aria-label="Maximum event budget"
                  />
                </div>
              </div>
            </label>
            <Button
              onClick={() => {
                setFilterOpen(false)
                revealAll()
              }}
            >
              Show events <Icon name="chevron" />
            </Button>
          </section>
        </div>
      )}
      <BottomNav
        active={resultsOnly ? "explore" : "home"}
        navigate={navigate}
        unread={unread}
      />
    </div>
  )
}

function Explore({
  saved,
  going,
  toggleSaved,
  openEvent,
  eventsList,
  navigate,
  unread,
  share,
  profile,
}: {
  saved: string[]
  going: string[]
  toggleSaved: (id: string) => void
  openEvent: (event: EventItem) => void
  eventsList: EventItem[]
  navigate: (screen: Screen) => void
  unread: boolean
  share: (event: EventItem) => void
  profile: UserProfile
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
  const [feedMode, setFeedMode] = useState<"recommended" | "all">("recommended")
  const todayIso = useLocalTodayIso()
  const todayStart = useMemo(() => parseIsoLocalDate(todayIso), [todayIso])
  const availableEvents = useMemo(
    () =>
      eventsList.filter(
        (event) => !going.includes(event.id) && !isEventPast(event, todayStart),
      ),
    [eventsList, going, todayStart],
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
  const pickedDateLabel = useMemo(() => {
    if (!pickedDate) return ""
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
    }).format(new Date(`${pickedDate}T12:00:00`))
  }, [pickedDate])
  const activeFilterCount =
    Number(Boolean(dateQuery || pickedDate)) +
    Number(Boolean(locationQuery)) +
    Number(Boolean(minPrice || maxPrice))
  const hasAdvancedFilters =
    activeFilterCount > 0
  const hasActiveDiscoveryInputs =
    Boolean(query.trim()) || category !== "All" || hasAdvancedFilters
  const eventMatchMap = useMemo(
    () => buildEventMatchMap(availableEvents, profile),
    [availableEvents, profile],
  )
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
    setFeedMode("recommended")
  }

  useEffect(() => {
    setFeedMode(hasActiveDiscoveryInputs ? "all" : "recommended")
  }, [hasActiveDiscoveryInputs])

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

  const rankedAvailableEvents = useMemo(
    () =>
      [...availableEvents].sort((left, right) => {
        const leftMatch = eventMatchMap.get(left.id)
        const rightMatch = eventMatchMap.get(right.id)
        return (
          (rightMatch?.percent ?? 0) - (leftMatch?.percent ?? 0) ||
          (rightMatch?.score ?? 0) - (leftMatch?.score ?? 0) ||
          right.buddyCount - left.buddyCount
        )
      }),
    [availableEvents, eventMatchMap],
  )

  const featuredEvent = useMemo(
    () =>
      rankedAvailableEvents.find(
        (event) => eventMatchMap.get(event.id)?.isRecommended,
      ) || rankedAvailableEvents[0],
    [rankedAvailableEvents, eventMatchMap],
  )
  const featuredMatch = featuredEvent
    ? eventMatchMap.get(featuredEvent.id)
    : undefined

  const filtered = useMemo(() => {
    const baseList =
      feedMode === "recommended" && !hasActiveDiscoveryInputs
        ? rankedAvailableEvents
        : availableEvents
    const matching = baseList.filter((event) => {
      const matchesSearch = `${event.title} ${event.venue} ${event.category} ${event.location} ${event.date} ${event.tag}`
        .toLowerCase()
        .includes(query.toLowerCase())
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
      const pickedDateTokens = dateFilterTokens(pickedDateLabel)
      const matchesDate =
        (!dateQueryTokens.length && !pickedDateTokens.length) ||
        (dateQueryTokens.length > 0 &&
          dateQueryTokens.every((token) => eventDateTokens.includes(token))) ||
        (pickedDateTokens.length > 0 &&
          pickedDateTokens.every((token) => eventDateTokens.includes(token)))
      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesLocation &&
        matchesDate
      )
    })
    return hasActiveDiscoveryInputs
      ? [...matching].sort(
          (left, right) =>
            (eventMatchMap.get(right.id)?.percent ?? 0) -
            (eventMatchMap.get(left.id)?.percent ?? 0),
        )
      : matching
  }, [
    query,
    category,
    minPrice,
    maxPrice,
    locationQuery,
    selectedLocationOption,
    dateQuery,
    pickedDateLabel,
    availableEvents,
    rankedAvailableEvents,
    feedMode,
    hasActiveDiscoveryInputs,
    eventMatchMap,
  ])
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
      <div className="explore-view-toggle">
        <button
          className={feedMode === "recommended" ? "active" : ""}
          onClick={() => setFeedMode("recommended")}
          aria-pressed={feedMode === "recommended"}
          disabled={hasActiveDiscoveryInputs}
          title={
            hasActiveDiscoveryInputs
              ? "Clear search and filters to return to Recommended"
              : undefined
          }
        >
          <span className="feed-toggle-icon"><Icon name="spark" size={17} /></span>
          <span>
            <strong>Recommended</strong>
            <small>Picked for you</small>
          </span>
          <i
            style={{
              color: "#24142d",
              background: "#efdff9",
              border: "1px solid #b195c0",
            }}
          >
            For you
          </i>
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
      {!query &&
        category === "All" &&
        !hasAdvancedFilters &&
        feedMode === "recommended" &&
        featuredEvent && (
        <section className="recommendation">
          <div className="recommended-feature-strip">
            <span><Icon name="spark" size={17} /></span>
            <div>
              <small>Your top match</small>
              <strong>Recommended for you</strong>
              <p>
                {featuredMatch?.matchedSignals.length
                  ? `Matched on ${featuredMatch.matchedSignals.slice(0, 3).join(", ")}.`
                  : "Based on your interests, categories, and location."}
              </p>
            </div>
            <b>{featuredMatch?.percent ?? 88}% match</b>
          </div>
          <EventCard
            featured
            event={featuredEvent}
            saved={saved.includes(featuredEvent.id)}
            onSave={() => toggleSaved(featuredEvent.id)}
            onOpen={() => openEvent(featuredEvent)}
            onShare={() => share(featuredEvent)}
            matchPercent={featuredMatch?.percent}
          />
        </section>
      )}
      <section className="event-list">
        <div className="section-heading">
          <div>
            <h2>
              {query
                ? `Results for “${query}”`
                : hasActiveDiscoveryInputs
                  ? "Filtered events"
                : feedMode === "recommended"
                  ? "More picks for you"
                  : "All events"}
            </h2>
            <p>{filtered.length} events found</p>
          </div>
        </div>
        {filtered
          .filter(
            (event) =>
              !featuredEvent ||
              event.id !== featuredEvent.id ||
              query ||
              category !== "All" ||
              hasAdvancedFilters ||
              feedMode === "all",
          )
          .map((event) => {
            const match = eventMatchMap.get(event.id)
            const showRecommendationBadge =
              Boolean(match?.isRecommended) &&
              (hasActiveDiscoveryInputs || feedMode === "recommended")
            return (
              <EventCard
                key={event.id}
                event={event}
                saved={saved.includes(event.id)}
                onSave={() => toggleSaved(event.id)}
                onOpen={() => openEvent(event)}
                onShare={() => share(event)}
                recommendationBadge={showRecommendationBadge}
                matchPercent={match?.isRecommended ? match.percent : undefined}
              />
            )
          })}
        {!filtered.length && (
          <EmptyState
            icon="search"
            title={
              locationQuery && !locationSuggestions.length
                ? "No events in that location"
                : "No matching events"
            }
            text="Try another place, date, or widen your price range."
          />
        )}
      </section>
      <BottomNav active="explore" navigate={navigate} unread={unread} />
    </div>
  )
}

type EventDraft = {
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
  const [buddyDiscovery, setBuddyDiscovery] = useState(true)
  const [draft, setDraft] = useState<EventDraft>({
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
  const basicsReady =
    draft.title.trim() && draft.category && draft.date && draft.startTime
  const priceValid = draft.price !== "" && Number(draft.price) >= 0
  const detailsReady =
    draft.venue.trim() && draft.location.trim() && priceValid
  const formattedDate = useMemo(() => {
    if (!draft.date) return "Choose a date"
    const value = new Date(`${draft.date}T12:00:00`)
    return new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(value)
  }, [draft.date])
  const publish = () => {
    const eventDate = new Date(`${draft.date}T12:00:00`)
    submit({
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
      dateValue: draft.date,
    })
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
            <p className="required-note"><b>*</b> Required fields</p>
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
                className={attemptedStep === 1 && !draft.date ? "field-error" : ""}
                type="date"
                value={draft.date}
                onChange={(event) => update("date", event.target.value)}
              />
              {attemptedStep === 1 && !draft.date && (
                <small className="field-error-message">Please choose an event date.</small>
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
            <p className="required-note"><b>*</b> Required fields</p>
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
            <div className="publish-note">
              <Icon name="spark" />
              <p><strong>You’re about to host something great.</strong>Your event will be visible in Explore as soon as you publish.</p>
            </div>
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
            else publish()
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
  event,
  saved,
  going,
  toggleSaved,
  toggleGoing,
  back,
  findBuddy,
  editEvent,
  share,
  profile,
  eventsList,
}: {
  event: EventItem
  saved: boolean
  going: boolean
  toggleSaved: () => void
  toggleGoing: () => void
  back: () => void
  findBuddy: () => void
  editEvent?: () => void
  share: () => void
  profile: UserProfile
  eventsList: EventItem[]
}) {
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)
  const todayIso = useLocalTodayIso()
  const todayStart = useMemo(() => parseIsoLocalDate(todayIso), [todayIso])
  const pastEvent = isEventPast(event, todayStart)
  const isAttendedEvent =
    pastEvent && (going || pastEvents.some((item) => item.id === event.id))
  const match = useMemo(
    () => buildEventMatchMap(eventsList, profile).get(event.id),
    [eventsList, profile, event.id],
  )

  useEffect(() => {
    setDescriptionExpanded(false)
  }, [event.id])

  return (
    <div className="screen detail-screen">
      <div className="detail-image">
        <img
          src={event.image}
          alt={event.title}
          onError={handleEventImageError}
        />
        <div className="image-shade" />
        <button className="floating-back" onClick={back}>
          <Icon name="arrow" />
        </button>
        <button
          className={`floating-save ${saved ? "saved" : ""}`}
          onClick={toggleSaved}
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
        {going ? (
          <section className="buddy-callout">
            <div className="buddy-avatars">
              {people.slice(0, 3).map((person) => (
                <span key={person.id} aria-hidden="true">
                  <Icon name="user" size={14} />
                </span>
              ))}
              <span>+{event.buddyCount - 3}</span>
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
        {going ? (
          <>
            <Button variant="soft" onClick={toggleGoing}>
              <Icon name="check" />
              Going
            </Button>
            <Button onClick={findBuddy}>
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
            </Button>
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
          Every profile you’ll see is from someone looking for company at this
          specific event—not random friendships or dating.
        </p>
        <div className="mini-event">
          <img src={event.image} alt="" />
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
  const person = people.find(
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
        <img src={event.image} alt="" />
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
                  <span>{person.location} · 1.8 km away</span>
                </div>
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
  event,
  person,
  chat,
  continueSwiping,
}: {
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
              src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=500&q=85"
              alt="Alex"
            />
            <span>Alex</span>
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
          <img src={event.image} alt="" />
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
  matched,
  matchUnread,
  event,
  person,
  openChat,
  contacts,
  openFriendChat,
  navigate,
  sharedEvents,
  sharedUnread,
  matchedFirst,
}: {
  matched: boolean
  matchUnread: boolean
  event: EventItem
  person: Person
  openChat: () => void
  contacts: Person[]
  openFriendChat: (person: Person) => void
  navigate: (screen: Screen) => void
  sharedEvents: Record<string, SharedEventMessage[]>
  sharedUnread: string[]
  matchedFirst: boolean
}) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const normalizedQuery = query.trim().toLowerCase().replace(/^@/, "")
  const matchedVisible =
    matched &&
    (!normalizedQuery ||
      `${person.name} ${person.username}`.toLowerCase().includes(normalizedQuery))
  const filteredContacts = contacts
    .filter((contact) => !matched || contact.id !== person.id)
    .filter(
      (contact) =>
        !normalizedQuery ||
        `${contact.name} ${contact.username}`
          .toLowerCase()
          .includes(normalizedQuery),
    )
  const hasConversations = matched || contacts.length > 0
  const hasResults = matchedVisible || filteredContacts.length > 0
  const latestShared = (id: string) => sharedEvents[id]?.at(-1)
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
            {matchedVisible && (
              <button
                className={`conversation-row ${matchedFirst ? "" : "matched-lower"}`}
                onClick={openChat}
              >
                <div className="conversation-avatar">
                  <img src={person.image} alt={person.name} />
                  <span />
                </div>
                <div className="conversation-copy">
                  <div>
                    <strong>{person.name}</strong>
                    <small>{latestShared(person.id)?.time || "Now"}</small>
                  </div>
                  <span className="conversation-event">
                    {latestShared(person.id)?.event.title || event.title}
                  </span>
                  <p>
                    {latestShared(person.id)
                      ? "Shared an event"
                      : "Want to meet outside The Loft around 7:40?"}
                  </p>
                </div>
                {(matchUnread || sharedUnread.includes(person.id)) && <i>1</i>}
              </button>
            )}
            {filteredContacts.map((contact) => {
                const latest = latestShared(contact.id)
                const sharedEvent =
                  events.find((item) =>
                    personEventMap[contact.id]?.includes(item.id),
                  ) || events[0]
                return (
                  <button
                    className="conversation-row"
                    key={contact.id}
                    onClick={() => openFriendChat(contact)}
                  >
                    <div className="conversation-avatar">
                      <img src={contact.image} alt={contact.name} />
                      <span />
                    </div>
                    <div className="conversation-copy">
                      <div>
                        <strong>{contact.name}</strong>
                        <small>{latest?.time || "New"}</small>
                      </div>
                      <span className="conversation-event">
                        {latest?.event.title || sharedEvent.title}
                      </span>
                      <p>
                        {latest
                          ? "Shared an event"
                          : "Started a conversation from their PLUG profile."}
                      </p>
                    </div>
                    {sharedUnread.includes(contact.id) && <i>1</i>}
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
  const send = () => {
    if (!text.trim()) return
    setMessages([
      ...messages,
      { id: Date.now(), text: text.trim(), mine: true, time: "Now" },
    ])
    setText("")
  }
  return (
    <div className="screen chat-screen">
      <header className="chat-header">
        <button className="round-button" onClick={back}>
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
          <img src={event.image} alt="" />
          <div>
            <small>Your matched event</small>
            <strong>{event.title}</strong>
            <span>{event.date} · {event.venue}</span>
          </div>
          <Icon name="chevron" />
        </button>
      )}
      <main className="chat-messages">
        <span className="day-label">Today</span>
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
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.mine ? "mine" : ""}`}
          >
            <p>{message.text}</p>
            <span>{message.time}</span>
          </div>
        ))}
        {sharedEvents.map((sharedMessage) => (
          <button
            className="shared-event-message"
            key={sharedMessage.id}
            onClick={() => openEvent(sharedMessage.event)}
          >
            <img src={sharedMessage.event.image} alt="" />
            <span>
              <small>Event shared in chat</small>
              <strong>{sharedMessage.event.title}</strong>
              <p>{sharedMessage.event.date} · {sharedMessage.event.venue}</p>
            </span>
            <time>{sharedMessage.time}</time>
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
    personEventMap[person.id]?.includes(event.id),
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
          <p><Icon name="pin" size={14} /> {person.location} · 1.8 km away</p>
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
                <img src={event.image} alt="" />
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
  const [discoverable, setDiscoverable] = useState(true)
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
      mergeAttendedEventHistory(attendedProfileEvents, pastEvents, todayStart),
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
    <div className="screen profile-screen">
      <TopHeader
        title="Profile"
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
                  onChange={(e) => updateProfile({ email: e.target.value })}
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
          <div className="profile-social-stats">
            <button onClick={() => setSocialTab("friends")}>
              <strong>{visibleFriends.length}</strong>
              <span>Friends</span>
            </button>
            <button onClick={() => setSocialTab("requests")}>
              <strong>{visibleRequests.length}</strong>
              <span>Requests</span>
            </button>
          </div>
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
                    <img src={event.image} alt="" />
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
                      <img src={event.image} alt="" />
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
                  <img src={event.image} alt="" />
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
        <section className="profile-section">
          <div className="section-heading">
            <h2>About me</h2>
            {editing && <span className="editing-label">Optional</span>}
          </div>
          {editing ? (
            <textarea
              value={profile.bio}
              onChange={(e) => updateProfile({ bio: e.target.value })}
              rows={4}
            />
          ) : (
            <p>{profile.bio}</p>
          )}
          {editing ? (
            <textarea
              className="profile-detail-editor"
              value={profile.detail}
              onChange={(e) => updateProfile({ detail: e.target.value })}
              rows={4}
              placeholder="Tell people what going to an event with you is like"
            />
          ) : (
            <p className="own-profile-detail">{profile.detail}</p>
          )}
        </section>
        <section className="profile-section">
          <div className="section-heading">
            <h2>My interests</h2>
            {editing && <span className="editing-label">Optional · Tap to edit</span>}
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
        <section className="profile-section favorite-section">
          <div className="section-heading">
            <h2>Favorite event categories</h2>
            {editing && <span className="editing-label">Optional · Choose favorites</span>}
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
              <p>Show my profile for events I join</p>
            </div>
            <button
              className={`switch ${discoverable ? "active" : ""}`}
              onClick={() => setDiscoverable(!discoverable)}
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
              <p>Update your account password</p>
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

export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome")
  const [eventItems, setEventItems] = useState<EventItem[]>(events)
  const [theme, setThemeState] = useState<Theme>("dark")
  const [userProfile, setUserProfile] =
    useState<UserProfile>(defaultUserProfile)
  const [blocked, setBlocked] = useState<string[]>([])
  const [selectedEvent, setSelectedEvent] = useState(events[0])
  const [eventOrigin, setEventOrigin] = useState<Screen>("explore")
  const [saved, setSaved] = useState<string[]>([])
  const [going, setGoing] = useState<string[]>([
    "maple",
    "study-cafe",
    "market",
    "film",
  ])
  const [friends, setFriends] = useState<string[]>(["maya", "sam"])
  const [friendRequests, setFriendRequests] = useState<string[]>(["nora"])
  const [sentRequests, setSentRequests] = useState<string[]>([])
  const [matchedPerson, setMatchedPerson] = useState<Person>(people[1])
  const [matchedEvent, setMatchedEvent] = useState<EventItem>(events[0])
  const [selectedPerson, setSelectedPerson] = useState<Person>(people[0])
  const [chatPerson, setChatPerson] = useState<Person>(people[1])
  const [chatIsMatch, setChatIsMatch] = useState(false)
  const [personOrigin, setPersonOrigin] = useState<Screen>("home")
  const [matched, setMatched] = useState(false)
  const [matchUnread, setMatchUnread] = useState(false)
  const [messagesByPerson, setMessagesByPerson] = useState<
    Record<string, Message[]>
  >({ leo: initialMessages })
  const [chatContacts, setChatContacts] = useState<string[]>([])
  const [conversationOrder, setConversationOrder] = useState<string[]>([])
  const [sharedUnread, setSharedUnread] = useState<string[]>([])
  const [processedProfiles, setProcessedProfiles] = useState<
    Record<string, string[]>
  >({})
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
  const [sharedEvents, setSharedEvents] = useState<
    Record<string, SharedEventMessage[]>
  >({})
  const [toast, setToast] = useState("")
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
        const photos = Array.isArray(stored.photos)
          ? stored.photos.filter((photo): photo is string => typeof photo === "string")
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
            stored.primaryPhoto && photos.includes(stored.primaryPhoto)
              ? stored.primaryPhoto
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
    const photo = details.profilePhoto
    const photos = photo
      ? [photo, ...userProfile.photos.filter((item) => item !== photo)].slice(0, 6)
      : userProfile.photos
    updateUserProfile({
      ...(details.name ? { name: details.name } : {}),
      ...(details.username
        ? { username: details.username.replace(/^@/, "") }
        : {}),
      email: details.email,
      ...(details.age ? { age: details.age } : {}),
      ...(details.location ? { location: details.location } : {}),
      ...(details.bio ? { bio: details.bio } : {}),
      ...(details.detail !== undefined ? { detail: details.detail } : {}),
      ...(details.interests ? { interests: details.interests } : {}),
      ...(details.favoriteCategories
        ? { favoriteCategories: details.favoriteCategories }
        : {}),
      ...(details.customInterest !== undefined
        ? { customInterest: details.customInterest }
        : {}),
      photos,
      primaryPhoto: photo || userProfile.primaryPhoto,
    })
    navigate("home")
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
    const associatedEvent =
      chatEvent ||
      eventItems.find((item) =>
        personEventMap[person.id]?.includes(item.id),
      ) ||
      eventItems[0]
    setChatPerson(person)
    setChatIsMatch(
      kind === "match" ||
        (kind === undefined && matched && person.id === matchedPerson.id),
    )
    setSelectedEvent(associatedEvent)
    setChatContacts((current) =>
      current.includes(person.id) ? current : [...current, person.id],
    )
    setConversationOrder((current) => [
      person.id,
      ...current.filter((id) => id !== person.id),
    ])
    setSharedUnread((current) => current.filter((id) => id !== person.id))
    if (person.id === matchedPerson.id) setMatchUnread(false)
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
    setChatContacts((current) => current.filter((personId) => personId !== id))
    if (matchedPerson.id === id) {
      setMatched(false)
      setMatchUnread(false)
    }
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
  const toggleGoing = (id: string) =>
    setGoing((current) =>
      current.includes(id)
        ? current.filter((eventId) => eventId !== id)
        : [...current, id],
    )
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
    setSharedEvents((current) => {
      const next = { ...current }
      ids.forEach((id) => {
        const existing = next[id] || []
        next[id] = [
          ...existing,
          {
            id: Date.now() + ids.indexOf(id),
            event: shareEvent,
            time: "Now",
          },
        ]
      })
      return next
    })
    setChatContacts((current) => Array.from(new Set([...current, ...ids])))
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
  const orderedChatContacts = [
    ...conversationOrder,
    ...chatContacts.filter((id) => !conversationOrder.includes(id)),
  ]
    .map((id) => people.find((person) => person.id === id))
    .filter(
      (person): person is Person =>
        person !== undefined && !blocked.includes(person.id),
    )
  const themed = (content: React.ReactNode) => (
    <div className={`theme-shell theme-${theme}`}>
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
        eventsList={eventItems}
        going={going}
        friends={friendPeople}
        openEvent={openEvent}
        navigate={navigate}
        share={setShareEvent}
        hasNotifications={friendRequests.length > 0 || matchUnread}
        unread={matchUnread}
        profile={userProfile}
      />,
    )
  if (screen === "detail")
    return themed(
      <EventDetail
        event={selectedEvent}
        saved={saved.includes(selectedEvent.id)}
        going={going.includes(selectedEvent.id)}
        toggleSaved={() => toggleSaved(selectedEvent.id)}
        toggleGoing={() => toggleGoing(selectedEvent.id)}
        back={() => navigate(eventOrigin)}
        findBuddy={() => navigate("buddy-intro")}
        share={() => setShareEvent(selectedEvent)}
        profile={userProfile}
        eventsList={eventItems}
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
          setEventItems((current) => [event, ...current])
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
          setEventItems((current) =>
            current.map((item) => (item.id === event.id ? event : item)),
          )
          setSelectedEvent(event)
          navigate("detail")
        }}
        onDelete={() => {
          setEventItems((current) =>
            current.filter((item) => item.id !== selectedEvent.id),
          )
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
          setMatchedPerson(person)
          setMatchedEvent(selectedEvent)
          setChatPerson(person)
          setMatched(true)
          setMatchUnread(true)
          navigate("match")
        }}
      />,
    )
  if (screen === "match")
    return themed(
      <MatchScreen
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
        matched={matched && !blocked.includes(matchedPerson.id)}
        matchUnread={matchUnread}
        event={matchedEvent}
        person={matchedPerson}
        openChat={() => startChat(matchedPerson, matchedEvent, "match")}
        contacts={orderedChatContacts}
        openFriendChat={(person) => startChat(person, undefined, "friend")}
        navigate={navigate}
        sharedEvents={sharedEvents}
        sharedUnread={sharedUnread}
        matchedFirst={
          conversationOrder.length === 0 ||
          conversationOrder[0] === matchedPerson.id
        }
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
          (matched && selectedPerson.id === matchedPerson.id)
        }
        message={() =>
          startChat(
            selectedPerson,
            undefined,
            matched && selectedPerson.id === matchedPerson.id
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
  if (screen === "explore")
    return themed(
      <Explore
        saved={saved}
        going={going}
        toggleSaved={toggleSaved}
        openEvent={openEvent}
        eventsList={eventItems}
        navigate={navigate}
        unread={matchUnread}
        share={setShareEvent}
        profile={userProfile}
      />,
    )
  return themed(
    <Home
      saved={saved}
      going={going}
      eventsList={eventItems}
      blocked={blocked}
      friends={friends}
      toggleSaved={toggleSaved}
      friendStatus={friendshipStatus}
      friendAction={friendshipAction}
      openPerson={openPerson}
      openEvent={openEvent}
      navigate={navigate}
      unread={matchUnread}
      profile={userProfile}
      resultsOnly
    />,
  )
}
