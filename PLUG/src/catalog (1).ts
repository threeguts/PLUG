export type EventItem = {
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
  buddyDiscovery?: boolean
  booking?: string
  bookingUrl?: string
  dateValue?: string
}

export const templates: Omit<EventItem, 'day' | 'date'>[] = [
  {
    id: 'maple',
    title: 'The Maple Tones — Live at The Loft',
    category: 'Music',
    time: '20:00–22:30',
    venue: 'The Loft',
    location: 'Psyrri, Athens',
    price: 15,
    distance: 1.8,
    image:
      'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=85',
    description:
      "An intimate indie performance at a small venue tucked into the lanes of Psyrri. Expect warm harmonies, close-up storytelling, and a relaxed crowd of curious music fans.\n\nDoors open early for a stripped-back acoustic support set and student-priced drinks. Come for the live music, stay for the post-show vinyl swap hosted by the band.",
    buddyCount: 28,
    tag: 'Acoustic & vinyl',
  },
  {
    id: 'ai-buildathon',
    title: 'AI & LLM Student Buildathon',
    category: 'Tech',
    time: '09:30–20:00',
    venue: 'Port Innovation Lab',
    location: 'Ladadika, Thessaloniki',
    price: 0,
    distance: 5.1,
    image:
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1000&q=85',
    description:
      'A one-day student buildathon for small teams creating practical AI and LLM prototypes around accessibility, climate action, and campus life. Mentors from local startups will help turn rough concepts into working demos.\n\nCome with a team or join one during the morning match-up. Breakfast, lunch, cloud credits, and beginner-friendly workshops are included, and no previous hackathon experience is required.',
    buddyCount: 88,
    tag: 'Hackathon · Free',
  },
  {
    id: 'rooftop',
    title: 'Underground Electronic & Techno Night',
    category: 'Nightlife',
    time: '22:00–03:30',
    venue: 'Old Port Warehouse',
    location: 'Old Port, Patra',
    price: 42,
    distance: 6.6,
    image:
      'https://images.unsplash.com/photo-1768006372422-54dbbf433252?auto=format&fit=crop&w=1000&q=85',
    description:
      'A high-energy underground electronic and techno night pairing rising student DJs with a reactive light installation inside a converted industrial hall.\n\nThe lineup moves from hypnotic melodic house to driving late-night techno, with a quieter ambient chillout room and alcohol-free craft bar open all evening. Ticket includes cloakroom access.',
    buddyCount: 126,
    tag: 'Selling fast',
  },
  {
    id: 'study-cafe',
    title: 'Exam Sprint & Lo-Fi Co-Study Night',
    category: 'Career',
    time: '18:00–22:00',
    venue: 'Campus Corner Café',
    location: 'Zografou, Athens',
    price: 0,
    distance: 1.4,
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=85',
    description:
      'Beat finals-season procrastination with structured 45-minute Pomodoro study blocks, warm lo-fi playlists, and big communal tables packed with motivated students.\n\nFree filter coffee, herbal tea, high-speed Wi-Fi, and power strips are set up at every table. Take 15-minute stretch breaks together and reward yourself with pastries at the end.',
    buddyCount: 41,
    tag: 'Free study hub',
  },
  {
    id: 'market',
    title: 'Street Food & Vinyl Night Market',
    category: 'Food',
    time: '17:00–23:00',
    venue: 'Pamvotida Market Yard',
    location: 'Molos, Ioannina',
    price: 0,
    distance: 3.4,
    image:
      'https://images.unsplash.com/photo-1780767571176-6e173e76593d?auto=format&fit=crop&w=1000&q=85',
    description:
      'A winter night market bringing together independent street-food kitchens, crate-digging vinyl stalls, local makers, and open-air DJs beneath the lights beside Lake Pamvotida.\n\nEntry is free, with student tasting plates available from €4. Expect Epirus cheese pies and grilled souvlaki, vegan pop-ups, spiced hot chocolate, and long communal tables made for meeting new people.',
    buddyCount: 74,
    tag: 'Free entry',
  },
  {
    id: 'indie-rooftop',
    title: 'Indie Rooftop Acoustic Session',
    category: 'Music',
    time: '16:30–19:30',
    venue: 'Panagia Roof Garden',
    location: 'Panagia, Kavala',
    price: 12,
    distance: 2.6,
    image:
      'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=1000&q=85',
    description:
      "Three emerging indie artists play stripped-back acoustic sets as the sun drops over Kavala's old town and the Aegean. The mood is close, warm, and made for discovering a new favorite song.\n\nYour ticket includes a welcome drink and access to the after-set listening lounge.",
    buddyCount: 46,
    tag: 'Golden hour favorite',
  },
  {
    id: 'winter-festival',
    title: 'Winter Lights & Indie Sound Festival',
    category: 'Festivals',
    time: '16:00–01:00',
    venue: 'Gasworks Courtyard',
    location: 'Gazi, Athens',
    price: 55,
    distance: 3.1,
    image:
      'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=85',
    description:
      "Three indoor-outdoor stages of live indie bands, synth-pop acts, projection mapping, and late-night DJs taking over the old gasworks in Gazi.\n\nYour pass covers all three stages, interactive light rooms, and the heated street-food courtyard. Early-bird student groups save on shuttle rides home after midnight.",
    buddyCount: 142,
    tag: 'Festival pass',
  },
  {
    id: 'design-jam',
    title: 'Rapid UI/UX Design Jam: Better City Life',
    category: 'Tech',
    time: '12:00–18:00',
    venue: 'Tobacco Warehouse Studio',
    location: 'Kapnapothikes, Xanthi',
    price: 8,
    distance: 4.2,
    image:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=85',
    description:
      'A fast-paced collaborative UI/UX design sprint where mixed-skill teams rethink one everyday city experience, from late-night transit to finding quiet affordable study spaces.\n\nFacilitators guide rapid research, sketching, interactive prototyping, and a friendly final critique. Bring a laptop if you have one; snacks, markers, and starter kits are provided.',
    buddyCount: 39,
    tag: 'Beginner friendly',
  },
  {
    id: 'pottery',
    title: 'Late-Night Ceramics & Espresso Workshop',
    category: 'Workshops',
    time: '19:00–21:30',
    venue: 'Koukaki Clay Studio',
    location: 'Koukaki, Athens',
    price: 15,
    distance: 4.7,
    image:
      'https://images.unsplash.com/photo-1760018861921-43af85ea6c4f?auto=format&fit=crop&w=1000&q=85',
    description:
      'A relaxed evening workshop with local ceramicist Daphne Laskari. Learn simple hand-building techniques and shape a stoneware mug, matcha bowl, or planter at your own pace.\n\nClay, glazing, kiln firing, and a freshly pulled espresso or oat matcha are included. No experience is needed, and finished pieces can be picked up the following week.',
    buddyCount: 19,
    tag: 'Clay & espresso',
  },
  {
    id: 'film',
    title: 'Outdoor Short Film Night',
    category: 'Film',
    time: '20:30–23:00',
    venue: 'Thiseio Cinema Garden',
    location: 'Thiseio, Athens',
    price: 8,
    distance: 5.4,
    image:
      'https://images.unsplash.com/photo-1762215609231-538f04f78d75?auto=format&fit=crop&w=1000&q=85',
    description:
      'A heated courtyard screening of bold short films from emerging student and local filmmakers, spanning indie animation, music documentaries, and experimental storytelling.\n\nGrab a wool blanket and settle in under the string lights before an informal Q&A with the directors. Fresh popcorn is included, and the café stays open until late.',
    buddyCount: 27,
    tag: 'Unexpected find',
  },
  {
    id: 'startup-mixer',
    title: 'Student Startup Pitch & Coffee Mixer',
    category: 'Career',
    time: '17:30–20:30',
    venue: 'Pineios Coffee Lab',
    location: 'Frourio, Larissa',
    price: 5,
    distance: 2.9,
    image:
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1000&q=85',
    description:
      'Six student founders get four minutes each to pitch fresh ideas in creator tools, climate tech, campus logistics, and social impact to a supportive room.\n\nAfter the pitches, meet builders, designers, and early-career mentors over specialty coffee and pastries. The vibe is intentionally low-ego—great for first-time networkers.',
    buddyCount: 52,
    tag: 'Founder pitch',
  },
  {
    id: 'yoga-park',
    title: 'Morning Park Breathwork & Flow Yoga',
    category: 'Wellness',
    time: '09:00–10:30',
    venue: 'Municipal Garden',
    location: 'City Centre, Xania',
    price: 0,
    distance: 3.7,
    image:
      'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=85',
    description:
      'Reset your Sunday with guided breathwork, an accessible outdoor flow yoga session, and ten minutes of quiet mindfulness beneath the trees in the Municipal Garden of Xania.\n\nAll levels are welcome and no experience or flexibility is expected. Bring a mat or beach towel and stay afterward for a free herbal tea circle with the student wellness collective.',
    buddyCount: 31,
    tag: 'Free community session',
  },
  {
    id: 'dance-cypher',
    title: 'Street Dance Cypher & Open Jam',
    category: 'Sports',
    time: '17:00–21:00',
    venue: 'Koules Dance Hall',
    location: 'Venetian Harbour, Heraklion',
    price: 7,
    distance: 4.5,
    image:
      'https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?auto=format&fit=crop&w=1000&q=85',
    description:
      'An open-floor street dance cypher featuring hip-hop, house, popping, and afrobeats grooves backed by live turntables and guest university dance crews.\n\nJump into the circle for fun 1v1 callouts or just hype up your friends from the sidelines. The first hour includes a relaxed beginner groove warm-up led by local choreographers.',
    buddyCount: 64,
    tag: 'All styles welcome',
  },
  {
    id: 'comedy-karaoke',
    title: 'Open-Mic Stand-Up Comedy & Karaoke',
    category: 'Nightlife',
    time: '19:30–23:30',
    venue: 'Valaoritou Comedy Club',
    location: 'Valaoritou, Thessaloniki',
    price: 12,
    distance: 4.9,
    image:
      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=85',
    description:
      'A high-spirit social night that opens with rapid-fire student stand-up comedy sets and rolls straight into crowd-picked karaoke classics.\n\nTaking the mic is completely optional—cheering loudly is encouraged. Arrive early to grab a group table reserved specifically for solo guests and new friends.',
    buddyCount: 67,
    tag: 'Big group energy',
  },
  {
    id: 'street-basketball',
    title: '3v3 Street Basketball Tournament',
    category: 'Sports',
    time: '14:00–18:00',
    venue: 'Nea Chora Courts',
    location: 'Nea Chora, Xania',
    price: 5,
    distance: 5.8,
    image:
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=85',
    description:
      'A friendly 3v3 streetball afternoon for mixed-ability student squads, with fast half-court games, rotating brackets, and courtside beats from campus DJs.\n\nSign up as a trio or join the free-agent pool when you arrive to get matched onto a team. Entry covers court time, cold water, and post-game pizza slices.',
    buddyCount: 43,
    tag: 'Teams forming now',
  },
  {
    id: 'sunset-run',
    title: 'Sunset 5K Social Run Club',
    category: 'Sports',
    time: '17:00–18:45',
    venue: 'Argonauts Promenade',
    location: 'Waterfront, Volos',
    price: 0,
    distance: 2.2,
    image:
      'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1000&q=85',
    description:
      'Pick a conversational 3K jog or a social 5K loop along the waterfront, paced by friendly student run leaders and timed for golden hour over the harbor.\n\nNo one gets left behind—there is always a dedicated party-pace group. The run wraps up with guided stretching, fresh fruit, and coffee plans nearby.',
    buddyCount: 58,
    tag: '5K & coffee',
  },
  {
    id: 'analog-walk',
    title: 'Analog 35mm Street Photo Walk',
    category: 'Art',
    time: '13:00–16:00',
    venue: 'Liston Photo Lab',
    location: 'Old Town, Corfu',
    price: 10,
    distance: 4.4,
    image:
      'https://images.unsplash.com/photo-1452780212940-6f5c0d14d848?auto=format&fit=crop&w=1000&q=85',
    description:
      "Wander the arcades of the Liston and the narrow lanes of Corfu’s old town with a documentary photographer sharing practical prompts on natural light, framing, and candid portraits.\n\nAny camera is welcome, from vintage SLRs to disposables and phones. The walk finishes back at the lab with a darkroom demo and discounted 35mm film processing.",
    buddyCount: 24,
    tag: 'Creative city walk',
  },
  {
    id: 'sustainability-forum',
    title: 'Youth Tech & Sustainability Forum',
    category: 'Career',
    time: '10:30–16:00',
    venue: 'Lighthouse Forum',
    location: 'Waterfront, Alexandroupoli',
    price: 0,
    distance: 6.1,
    image:
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85',
    description:
      'Students, civic hackers, and climate organizers gather for hands-on sessions covering clean energy software, circular campus projects, and sustainable urban mobility.\n\nThe format mixes snappy lightning talks with small roundtable workshops where everyone pitches in. Plant-based lunch is included, and top team ideas win micro-grants.',
    buddyCount: 81,
    tag: 'Make an impact',
  },
  {
    id: 'coastal-hike',
    title: 'Weekend Coastal Trail Hike',
    category: 'Outdoors',
    time: '08:00–18:30',
    venue: 'Arvanitia Beach Meeting Point',
    location: 'Arvanitia, Nafplio',
    price: 25,
    distance: 8.3,
    image:
      'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1000&q=85',
    description:
      'A guided student day hike along the coastal path from Arvanitia to Karathona, packed with panoramic sea views, beach picnic stops, and an easygoing group pace.\n\nTicket includes a group transfer back to Nafplio, an experienced trail leader, and hot drinks at the finish. Bring layered clothing, water, and sturdy sneakers.',
    buddyCount: 36,
    tag: 'Weekend escape',
  },
  {
    id: 'ai-code-coffee',
    title: 'Open-Source AI & Coffee Lab',
    category: 'Tech',
    time: '17:30–20:30',
    venue: 'Ilisia Coding Commons',
    location: 'Ilisia, Athens',
    price: 0,
    distance: 1.9,
    image:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=85',
    description:
      'A relaxed evening meetup for curious developers, designers, and students exploring open-weight AI models, creative coding, and side projects over freshly brewed pour-over coffee.\n\nBring your laptop for lightning demos, pair debugging, and informal tech networking. Beginner coders and non-technical builders are equally welcome.',
    buddyCount: 54,
    tag: 'Tech & coffee',
  },
  {
    id: 'indie-synth-loft',
    title: 'Indie & Electronic Live Showcase',
    category: 'Music',
    time: '20:00–23:30',
    venue: 'Kerameikos Sound Studio',
    location: 'Kerameikos, Athens',
    price: 14,
    distance: 2.3,
    image:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=85',
    description:
      'A double-bill live music showcase pairing guitar-driven indie bands with shimmering electronic synth sets and live visual art projections.\n\nDoors open with an indie vinyl listening bar before the main acts hit the floor. Ideal for music lovers looking for a friendly Friday crowd without club prices.',
    buddyCount: 62,
    tag: 'Indie & electronic',
  },
  {
    id: 'board-game-espresso',
    title: 'Board Games, Coffee & Street Bites',
    category: 'Food',
    time: '15:00–19:30',
    venue: 'Kosynthos Coffee Yard',
    location: 'Old Town, Xanthi',
    price: 6,
    distance: 3.2,
    image:
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=85',
    description:
      'Grab a table for modern strategy board games, quick social party games, specialty espresso tastings, and warm bougatsa and cheese pies.\n\nGame hosts teach every rulebook in five minutes so solo visitors can jump straight into a friendly table and meet new people.',
    buddyCount: 47,
    tag: 'Games & coffee',
  },
  {
    id: 'late-vinyl-dj',
    title: 'Electronic Vinyl & Jazz-House Lounge',
    category: 'Nightlife',
    time: '21:30–02:00',
    venue: 'Kastro Vinyl Bar',
    location: 'Kastro, Ioannina',
    price: 18,
    distance: 3.6,
    image:
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1000&q=85',
    description:
      'Selectors spin deep electronic music, nu-jazz, hip-hop instrumentals, and soulful house strictly on vinyl inside an intimate basement listening lounge.\n\nExpect warm analog sound, craft mocktails and cocktails, and plenty of room to dance or unwind on velvet booths with friends.',
    buddyCount: 71,
    tag: 'Vinyl nightlife',
  },
  {
    id: 'urban-climb-fitness',
    title: 'Evening Bouldering, Yoga & Smoothie Social',
    category: 'Sports',
    time: '18:30–21:00',
    venue: 'Taygetos Climbing Loft',
    location: 'Historic Centre, Kalamata',
    price: 16,
    distance: 2.1,
    image:
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1000&q=85',
    description:
      'An active midweek climbing and fitness session combining beginner-friendly bouldering routes, guided yoga mobility stretching, and a social smoothie hangout afterward.\n\nClimbing shoes are included in the entry fee, and coaches pair newcomers with relaxed climbing buddies all evening.',
    buddyCount: 49,
    tag: 'Climb & flow',
  },
  {
    id: 'sunrise-photo-coffee',
    title: 'Sunrise Street Photography & Espresso Walk',
    category: 'Art',
    time: '08:30–11:30',
    venue: 'Mandraki Espresso Bar',
    location: 'Mandraki, Rhodes',
    price: 9,
    distance: 3.5,
    image:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85',
    description:
      'Explore quiet morning alleys, golden architectural shadows, and neighborhood markets with fellow photography and visual art fans before finishing with fresh pastries and espresso.\n\nBring a mirrorless camera, 35mm film body, or smartphone—prompts cover street portraits, color storytelling, and candid motion.',
    buddyCount: 33,
    tag: 'Photo & café',
  },
  {
    id: 'climate-founders-night',
    title: 'Sustainability, Startups & Impact Mixer',
    category: 'Career',
    time: '18:00–21:00',
    venue: 'Achaia Green Hub',
    location: 'Psila Alonia, Patra',
    price: 0,
    distance: 4.8,
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=85',
    description:
      'Connect with student entrepreneurs, sustainability volunteers, and tech builders working on clean mobility, zero-waste food systems, and community action.\n\nIncludes rapid two-minute community intros, open project boards looking for collaborators, and plant-based snacks.',
    buddyCount: 77,
    tag: 'Impact & startups',
  },
  {
    id: 'alpine-trail-cycling',
    title: 'Coastal Trail Hike & Gravel Cycling Day',
    category: 'Outdoors',
    time: '09:00–16:30',
    venue: 'Anavros Trailhead',
    location: 'Anavros, Volos',
    price: 18,
    distance: 3.9,
    image:
      'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1000&q=85',
    description:
      'Choose between a scenic coastal hiking group or a social gravel cycling loop through the foothills of Mount Pelion, reuniting midday for a picnic by the sea.\n\nGreat for travelers, outdoor lovers, and active folks looking to unplug in nature and swap stories over hot drinks.',
    buddyCount: 44,
    tag: 'Hike & cycle',
  },
]

// Fictional local editions use local venues, prices and recipes.
const workshops: [string, string, string, string, number, number, string][] = [
  [
    'Music',
    'Jazz & vinyl listening club',
    'Record Room',
    '19:30–21:30',
    9,
    0,
    'Bring one track to introduce. A local trio closes the night with requests.',
  ],
  [
    'Tech',
    'Open source coding café',
    'Digital Lab',
    '14:00–16:30',
    0,
    19,
    'Pair with another developer to tackle a first issue. Bring a laptop or join the design table.',
  ],
  [
    'Sports',
    'Social 5K run',
    'Park Pavilion',
    '09:00–10:30',
    0,
    15,
    'Run at conversational pace with regrouping stops. Walkers can take a shorter loop.',
  ],
  [
    'Art',
    'Street photography walk',
    'Arts Centre',
    '15:00–17:00',
    6,
    16,
    'Practice framing and reflections in small groups. Any phone camera works.',
  ],
  [
    'Food',
    'Greek cooking workshop',
    'Community Kitchen',
    '18:00–20:30',
    18,
    4,
    'Cook a local specialty together and share a meal. Ask the host about allergens before attending.',
  ],
  [
    'Workshops',
    'Hand-built pottery studio',
    'Clay House',
    '11:00–13:00',
    22,
    8,
    'Shape a small bowl and try slip decoration. The studio will explain firing and pickup.',
  ],
  [
    'Film',
    'Short film showcase',
    'Screen Room',
    '20:00–22:00',
    7,
    9,
    'Watch five student shorts and meet the directors for an audience Q&A.',
  ],
  [
    'Wellness',
    'Gentle yoga and breathing',
    'Garden Studio',
    '10:00–11:15',
    8,
    11,
    'A slow flow with seated alternatives. Bring a mat and water.',
  ],
  [
    'Nightlife',
    'Late electronic DJ exchange',
    'Sound Cellar',
    '22:00–01:00',
    12,
    2,
    'Local selectors trade sets of house and techno. Meet the artists before the first set.',
  ],
  [
    'Career',
    'Community volunteering fair',
    'Civic Hall',
    '16:00–18:00',
    0,
    25,
    'Meet neighborhood projects and learn how to join a weekly volunteer team.',
  ],
]
const districts = [
  ['Rethymno', 'Old Town', 'Cretan cheese pies'],
  ['Kalamata', 'Historic Centre', 'olive bread'],
  ['Patra', 'Psila Alonia', 'tentoura biscuits'],
  ['Ioannina', 'Molos', 'Epirus flour pie'],
  ['Kavala', 'Panagia', 'almond kourabiedes'],
  ['Xanthi', 'Old Town', 'kariokes chocolate treats'],
  ['Larissa', 'Frourio', 'Thessalian greens pie'],
  ['Xania', 'Koum Kapi', 'kalitsounia'],
  ['Heraklion', 'Lakkos', 'Cretan dakos'],
  ['Rhodes', 'Mandraki', 'pitaroudia chickpea fritters'],
  ['Volos', 'Palia', 'Pelion spetzofai'],
  ['Corfu', 'Old Town', 'pastitsada'],
  ['Alexandroupoli', 'Waterfront', 'Thracian leek pie'],
  ['Nafplio', 'Pronia', 'Argolis orange cake'],
  ['Athens', 'Koukaki', 'spinach and feta pie'],
  ['Thessaloniki', 'Ladadika', 'custard bougatsa'],
]
districts.forEach(([city, district, dish], i) => {
  workshops.forEach(([category, title, venue, time, price, image, description], j) => {
    const localTitle = category === 'Food' ? title + ' – ' + dish : title
    templates.push({
      id: 'local-' + city + '-' + j,
      category,
      title: localTitle + ' · ' + city,
      venue: district + ' ' + venue,
      location: district + ', ' + city,
      time,
      price: price ? price + (i % 4) : 0,
      image: templates[image].image,
      description,
      distance: 1 + ((7 * i + j) % 9),
      buddyCount: 4 + ((13 * i + 17 * j) % 58),
      tag: district + ' sessions',
    })
  })
})
