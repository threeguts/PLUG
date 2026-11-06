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
  age: number
  image: string
  bio: string
  interests: string[]
  detail: string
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

const events: EventItem[] = [
  {
    id: "maple",
    title: "The Maple Tones — Live at The Loft",
    category: "Music",
    date: "Fri, 24 May",
    day: "24",
    time: "20:00–22:30",
    venue: "The Loft",
    location: "Old Town, Riverton",
    price: 15,
    distance: 1.8,
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=85",
    description:
      "An intimate indie performance at one of Riverton's best-loved small venues. Expect warm harmonies, close-up storytelling, and a relaxed crowd of curious music fans.",
    buddyCount: 28,
    tag: "93% match",
  },
  {
    id: "film",
    title: "Outdoor Short Film Night",
    category: "Film",
    date: "Fri, 7 Jun",
    day: "07",
    time: "21:00–23:00",
    venue: "Juniper Courtyard",
    location: "Riverside, Riverton",
    price: 8,
    distance: 5.4,
    image:
      "https://images.unsplash.com/photo-1762215609231-538f04f78d75?auto=format&fit=crop&w=1000&q=85",
    description:
      "A moonlit screening of bold short films from emerging local filmmakers, followed by an informal conversation with the creators.",
    buddyCount: 17,
    tag: "Unexpected find",
  },
  {
    id: "pottery",
    title: "Pottery for Beginners",
    category: "Workshops",
    date: "Sun, 26 May",
    day: "26",
    time: "14:00–16:30",
    venue: "Soft Earth Studio",
    location: "Market Quarter, Riverton",
    price: 20,
    distance: 4.7,
    image:
      "https://images.unsplash.com/photo-1760018861921-43af85ea6c4f?auto=format&fit=crop&w=1000&q=85",
    description:
      "A welcoming, hands-on workshop with local ceramicist Lea Moreno. Learn the basics and make a small piece to take home.",
    buddyCount: 9,
    tag: "Popular nearby",
  },
  {
    id: "market",
    title: "Riverside Makers Market",
    category: "Festivals",
    date: "Sat, 1 Jun",
    day: "01",
    time: "11:00–17:00",
    venue: "Riverside Yard",
    location: "Riverside, Riverton",
    price: 0,
    distance: 3.2,
    image:
      "https://images.unsplash.com/photo-1780767571176-6e173e76593d?auto=format&fit=crop&w=1000&q=85",
    description:
      "Independent artists, handmade goods, street food, and local creative businesses come together for a relaxed day by the river.",
    buddyCount: 34,
    tag: "Community pick",
  },
  {
    id: "rooftop",
    title: "Rooftop Board Game Night",
    category: "Nightlife",
    date: "Thu, 30 May",
    day: "30",
    time: "19:00–22:00",
    venue: "Northside Roof Club",
    location: "Northside, Riverton",
    price: 5,
    distance: 6.8,
    image:
      "https://images.unsplash.com/photo-1768006372422-54dbbf433252?auto=format&fit=crop&w=1000&q=85",
    description:
      "A casual evening of modern board games, easy conversation, and sunset city views. Come alone—friendly hosts will help you join a table.",
    buddyCount: 22,
    tag: "New this week",
  },
]

const pastEvents = [
  {
    id: "past-gallery",
    title: "After Hours Gallery Walk",
    date: "12 Apr",
    venue: "Old Town Arts District",
    image:
      "https://images.unsplash.com/photo-1561214115-f2f134cc4912?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "past-jazz",
    title: "Courtyard Jazz Sessions",
    date: "29 Mar",
    venue: "The Green Room",
    image:
      "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=600&q=80",
  },
]

const people: Person[] = [
  {
    id: "maya",
    name: "Maya",
    age: 24,
    image:
      "https://images.unsplash.com/photo-1769535855703-f24f1c9a4d7d?auto=format&fit=crop&w=800&q=85",
    bio: "Illustrator, amateur drummer, and devoted finder of tiny music venues.",
    interests: ["Indie music", "Illustration", "Coffee walks"],
    detail:
      "I moved to Riverton last year and I'm slowly working through every independent venue in the city. Usually early, always by the front.",
  },
  {
    id: "leo",
    name: "Leo",
    age: 26,
    image:
      "https://images.unsplash.com/photo-1781935781399-9044dabd12db?auto=format&fit=crop&w=800&q=85",
    bio: "New to Riverton. Into live music, climbing, and finding the best late-night food.",
    interests: ["Live music", "Climbing", "Street food"],
    detail:
      "Designer by day, playlist curator by night. Happy to meet at the venue or grab something nearby before the show.",
  },
  {
    id: "nora",
    name: "Nora",
    age: 23,
    image:
      "https://images.unsplash.com/photo-1553543195-2416c71a4fd1?auto=format&fit=crop&w=800&q=85",
    bio: "Film student, concert photographer, and fan of spontaneous city plans.",
    interests: ["Photography", "Films", "Festivals"],
    detail:
      "I usually bring a small camera and love meeting people who notice the little details. Quiet at first, enthusiastic very quickly.",
  },
  {
    id: "sam",
    name: "Sam",
    age: 27,
    image:
      "https://images.unsplash.com/photo-1726140871824-5092b960af0e?auto=format&fit=crop&w=800&q=85",
    bio: "Teacher, vinyl collector, and weekend explorer.",
    interests: ["Vinyl", "Hiking", "Local food"],
    detail:
      "Always looking for a good live set and someone to debate the encore with afterward.",
  },
]

const personEventMap: Record<string, string[]> = {
  maya: ["maple", "pottery"],
  leo: ["maple", "rooftop"],
  nora: ["film", "market"],
  sam: ["market", "maple"],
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
}: {
  mode: "login" | "signup"
  back: () => void
  switchMode: () => void
  complete: () => void
}) {
  const signingUp = mode === "signup"
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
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
        name.trim() &&
          emailValid &&
          passwordValid &&
          password === confirmPassword &&
          accepted,
      )
    : emailValid && Boolean(password)
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (formValid) complete()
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
            <label>
              <span className="field-label">Username <b>*</b></span>
              <span className={`auth-input ${submitted && !name.trim() ? "field-error" : ""}`}>
                <Icon name="user" size={18} />
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="How should people know you?"
                  autoComplete="name"
                />
              </span>
              {submitted && !name.trim() && (
                <small>Please enter your name.</small>
              )}
            </label>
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
        <button className="social-auth-button" onClick={complete}>
          <span>G</span>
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
            <button className="notification-item match-notification" onClick={openMatch}>
              <span className="notification-icon"><Icon name="heart" /></span>
              <div>
                <p><strong>You matched with {matchedPerson.name}!</strong></p>
                <small>Tap to open your event conversation</small>
              </div>
              <Icon name="chevron" />
            </button>
          )}
          {requests.map((person) => (
            <article className="notification-item friend-request" key={person.id}>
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
          <button className="notification-item" onClick={() => openEvent(events[3])}>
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
          <button className="notification-item" onClick={openMessages}>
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
}: {
  back: () => void
  blocked: string[]
  status: (id: string) => FriendshipStatus
  action: (id: string) => void
  decline: (id: string) => void
  openPerson: (person: Person) => void
}) {
  const [query, setQuery] = useState("")
  const results = people.filter((person) => {
    if (blocked.includes(person.id)) return false
    const search = query.trim().toLowerCase()
    return (
      !search ||
      `${person.name} @${person.name.toLowerCase()} ${person.interests.join(" ")}`
        .toLowerCase()
        .includes(search)
    )
  })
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
        {results.length ? (
          <div className="people-directory-results">
            {results.map((person) => {
              const friendship = status(person.id)
              return (
                <article key={person.id}>
                  <button onClick={() => openPerson(person)}>
                    <img src={person.image} alt="" />
                    <span>
                      <strong>{person.name}, {person.age}</strong>
                      <small>@{person.name.toLowerCase()}</small>
                      <p>{person.interests.slice(0, 2).join(" · ")}</p>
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
            })}
          </div>
        ) : (
          <EmptyState
            icon="search"
            title="No people found"
            text="Try another name, username, or interest."
          />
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
    `${person.name} ${person.interests.join(" ")}`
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
          <img key={person.id} src={person.image} alt="" />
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
}: {
  event: EventItem
  saved: boolean
  onSave: () => void
  onOpen: () => void
  onShare?: () => void
  featured?: boolean
}) {
  return (
    <article
      className={`event-card ${featured ? "featured" : ""}`}
      onClick={onOpen}
    >
      <div className="event-image">
        <img src={event.image} alt={event.title} />
        <span className="match-tag">
          <Icon name="spark" size={13} />
          {event.tag}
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
          <span className="category">{event.category}</span>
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
}: {
  eventsList: EventItem[]
  going: string[]
  friends: Person[]
  openEvent: (event: EventItem) => void
  navigate: (screen: Screen) => void
  share: (event: EventItem) => void
  hasNotifications: boolean
  unread: boolean
}) {
  const attending = eventsList.filter((event) => going.includes(event.id))
  const friendActivity = friends.slice(0, 3).map((friend, index) => ({
    friend,
    event: eventsList[(index + 1) % eventsList.length],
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
            AM
          </button>
        </div>
      </header>
      <main>
        <section className="home-intro">
          <span>Hey, Alex</span>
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
          {attending.length ? (
            <div className="dashboard-event-list">
              {attending.map((event) => (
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
          ) : (
            <button className="upcoming-empty" onClick={() => navigate("explore")}>
              <span><Icon name="calendar" /></span>
              <div>
                <strong>No events locked in yet</strong>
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
            {eventsList.slice(0, 2).map((event) => (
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
  const visibleEvents = useMemo(
    () =>
      eventsList.filter((event) => {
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
    ],
  )
  const featuredEvent = visibleEvents[0] || eventsList[0]
  const upcomingEvents = eventsList.filter((event) => going.includes(event.id))
  const peopleMatches =
    searchMode === "people"
      ? people.filter((person) => {
          if (blocked.includes(person.id)) return false
          const query = search.trim().toLowerCase()
          return (
            !query ||
            `${person.name} ${person.bio} ${person.interests.join(" ")}`
              .toLowerCase()
              .includes(query)
          )
        })
      : []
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
            AM
          </button>
        </div>
      </header>
      <main>
        <section className="home-intro">
          <span>Hey, Alex</span>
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
              <span>People on PLUG</span>
              <small>{peopleMatches.length} found</small>
            </div>
            {peopleMatches.map((person) => {
              const status = friendStatus(person.id)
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
                    <p>{person.interests.slice(0, 2).join(" · ")}</p>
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
                      <img key={person.id} src={person.image} alt="" />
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
              .slice(0, 3)
              .map((event, index) => (
                <article key={event.id} onClick={() => openEvent(event)}>
                  <div className="recommend-image">
                    <img src={event.image} alt={event.title} />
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
                      {index === 0
                        ? "Because you like indie film"
                        : index === 1
                          ? "Based on your interests"
                          : "Popular with people like you"}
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
              <img key={person.id} src={person.image} alt="" />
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
  toggleSaved,
  openEvent,
  eventsList,
  navigate,
  unread,
  share,
  requestLocation,
}: {
  saved: string[]
  toggleSaved: (id: string) => void
  openEvent: (event: EventItem) => void
  eventsList: EventItem[]
  navigate: (screen: Screen) => void
  unread: boolean
  share: (event: EventItem) => void
  requestLocation: (onAllow?: () => void) => void
}) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [date, setDate] = useState("Any date")
  const [location, setLocation] = useState("Riverton")
  const [price, setPrice] = useState("Any price")
  const [feedMode, setFeedMode] = useState<"recommended" | "all">("recommended")
  const categories = [
    "All",
    "Music",
    "Festivals",
    "Art",
    "Nightlife",
    "Sports",
    "Workshops",
    "Other",
  ]
  const filtered = useMemo(
    () =>
      eventsList.filter((event) => {
        const matchesSearch = `${event.title} ${event.venue} ${event.category} ${event.location} ${event.date}`
          .toLowerCase()
          .includes(query.toLowerCase())
        const matchesCategory =
          category === "All" || event.category === category
        const matchesPrice =
          price === "Any price" ||
          (price === "Free" && event.price === 0) ||
          (price === "Under €10" && event.price < 10) ||
          (price === "Under €25" && event.price < 25)
        const matchesLocation =
          location === "Near me"
            ? event.distance <= 5
            : location === "Riverton" ||
              event.location.toLowerCase().includes(location.toLowerCase())
        const matchesDate =
          date === "Any date" ||
          (date === "Today" && ["maple", "rooftop"].includes(event.id)) ||
          (date === "This weekend" &&
            ["maple", "pottery", "market"].includes(event.id)) ||
          (date === "Next week" && ["film", "market"].includes(event.id))
        return (
          matchesSearch &&
          matchesCategory &&
          matchesPrice &&
          matchesLocation &&
          matchesDate
        )
      }),
    [query, category, price, location, date, eventsList],
  )
  return (
    <div className="screen explore">
      <TopHeader
        action={
          <button
            className="avatar-button"
            onClick={() => navigate("profile")}
            aria-label="Open profile"
          >
            AM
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
          className={`filter-button ${filtersOpen ? "active" : ""}`}
          onClick={() => setFiltersOpen(!filtersOpen)}
          aria-label="Event filters"
        >
          <Icon name="tune" />
        </button>
      </div>
      {filtersOpen && (
        <div className="filter-panel">
          <label>
            Date
            <select value={date} onChange={(e) => setDate(e.target.value)}>
              <option>Any date</option>
              <option>Today</option>
              <option>This weekend</option>
              <option>Next week</option>
            </select>
          </label>
          <label>
            Location
            <select
              value={location}
              onChange={(e) => {
                const next = e.target.value
                if (next === "Near me") {
                  requestLocation(() => setLocation(next))
                } else {
                  setLocation(next)
                }
              }}
            >
              <option>Riverton</option>
              <option>Near me</option>
              <option>Old Town</option>
              <option>Riverside</option>
              <option>Northside</option>
            </select>
          </label>
          <label>
            Price
            <select value={price} onChange={(e) => setPrice(e.target.value)}>
              <option>Any price</option>
              <option>Free</option>
              <option>Under €10</option>
              <option>Under €25</option>
            </select>
          </label>
        </div>
      )}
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
      <div className="explore-view-toggle">
        <button
          className={feedMode === "recommended" ? "active" : ""}
          onClick={() => setFeedMode("recommended")}
        >
          <Icon name="spark" size={14} /> Recommended
        </button>
        <button
          className={feedMode === "all" ? "active" : ""}
          onClick={() => setFeedMode("all")}
        >
          <Icon name="compass" size={14} /> All events
        </button>
      </div>
      {!query && category === "All" && feedMode === "recommended" && (
        <section className="recommendation">
          <div className="algorithm-callout">
            <span><Icon name="spark" /></span>
            <div>
              <strong>Powered by your PLUG activity</strong>
              <p>
                Discover events picked for you based on your interests,
                favorite categories, and activity on PLUG.
              </p>
            </div>
          </div>
          <div className="section-heading">
            <div>
              <h2>Recommended for You</h2>
              <p>Personal picks based on your interests.</p>
            </div>
            <span>93% match</span>
          </div>
          <div className="recommendation-reason">
            <Icon name="spark" size={16} />
            <p>
              <strong>Why this pick</strong>
              You like indie music and intimate local venues. It also fits your
              preferred budget and distance.
            </p>
          </div>
          <EventCard
            featured
            event={eventsList[0]}
            saved={saved.includes(eventsList[0].id)}
            onSave={() => toggleSaved(eventsList[0].id)}
            onOpen={() => openEvent(eventsList[0])}
            onShare={() => share(eventsList[0])}
          />
        </section>
      )}
      <section className="event-list">
        <div className="section-heading">
          <div>
            <h2>{query ? `Results for “${query}”` : "Browse all events"}</h2>
            <p>{filtered.length} events found</p>
          </div>
          <button>See all</button>
        </div>
        {filtered
          .filter(
            (event) =>
              event.id !== eventsList[0].id || query || category !== "All",
          )
          .map((event) => (
            <EventCard
              key={event.id}
              event={event}
              saved={saved.includes(event.id)}
              onSave={() => toggleSaved(event.id)}
              onOpen={() => openEvent(event)}
              onShare={() => share(event)}
            />
          ))}
        {!filtered.length && (
          <EmptyState
            icon="search"
            title="Nothing here yet"
            text="Try another keyword or loosen your filters."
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
    const reader = new FileReader()
    reader.onload = () => update("image", String(reader.result || ""))
    reader.readAsDataURL(file)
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
          <span className="draft-label">{initialEvent ? "Hosting" : "Draft"}</span>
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
            <div className="buddy-discovery-note">
              <span><Icon name="users" /></span>
              <div>
                <strong>Buddy discovery is on</strong>
                <p>Guests can find someone to attend with after they join.</p>
              </div>
              <Icon name="check" size={17} />
            </div>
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
}) {
  return (
    <div className="screen detail-screen">
      <div className="detail-image">
        <img src={event.image} alt={event.title} />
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
        <span className="category">{event.category}</span>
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
        <section className="about-event">
          <h2>About this event</h2>
          <p>{event.description}</p>
          <button>
            Read more <Icon name="chevron" size={15} />
          </button>
        </section>
        {going ? (
          <section className="buddy-callout">
            <div className="buddy-avatars">
              {people.slice(0, 3).map((person) => (
                <img key={person.id} src={person.image} alt="" />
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
            <img src={people[0].image} alt="" />
          </div>
          <div className="orbit two">
            <img src={people[1].image} alt="" />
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
}) {
  const [direction, setDirection] = useState<"left" | "right" | null>(null)
  const [dragX, setDragX] = useState(0)
  const [filterOpen, setFilterOpen] = useState(false)
  const [draftFilters, setDraftFilters] = useState(filters)
  const pointerStart = useRef<number | null>(null)
  const filterInterests = [
    "Live music",
    "Photography",
    "Festivals",
    "Local food",
    "Climbing",
    "Film",
  ]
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
          candidate.interests.some((item) =>
            item.toLowerCase().includes(interest.toLowerCase()),
          ),
        )),
  )
  const act = (choice: "left" | "right") => {
    if (!person || direction) return
    setDirection(choice)
    setDragX(0)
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
            <article
              key={person.id}
              className={`person-card ${
                direction ? `swipe-${direction}` : dragX ? "dragging" : ""
              }`}
              style={
                direction
                  ? undefined
                  : {
                      transform: `translateX(${dragX}px) rotate(${dragX / 24}deg)`,
                    }
              }
              onPointerDown={(e) => {
                pointerStart.current = e.clientX
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => {
                if (pointerStart.current === null) return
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
                pointerStart.current = null
                setDragX(0)
              }}
            >
              <span
                className={`swipe-choice like-choice ${
                  dragX > 20 || direction === "right" ? "visible" : ""
                }`}
              >
                LIKE
              </span>
              <span
                className={`swipe-choice pass-choice ${
                  dragX < -20 || direction === "left" ? "visible" : ""
                }`}
              >
                PASS
              </span>
              <div className="person-photo">
                <img src={person.image} alt={`${person.name}'s profile`} />
                <span className="verified">
                  <Icon name="check" size={13} />
                  Also attending this event
                </span>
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
                  <h1>
                    {person.name}, {person.age}
                  </h1>
                  <span>1.8 km away</span>
                </div>
                <p>{person.bio}</p>
                <div className="interest-row">
                  {person.interests.map((interest) => (
                    <span key={interest}>{interest}</span>
                  ))}
                </div>
              </div>
            </article>
            <div className="swipe-discovery-cue">
              <span><Icon name="arrow" size={15} /> PASS</span>
              <div><i /><i /><i /></div>
              <span>LIKE <Icon name="chevron" size={15} /></span>
            </div>
            <div className="swipe-hint">
              <Icon name="info" size={14} />
              <span>
                Your choice stays private unless interest is mutual. You can also
                swipe.
              </span>
            </div>
            <div className="swipe-actions">
              <button className="pass" onClick={() => act("left")}>
                <Icon name="close" size={20} />
                PASS
              </button>
              <button className="like" onClick={() => act("right")}>
                <Icon name="heart" size={20} />
                LIKE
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
                {filterInterests.map((interest) => (
                  <button
                    key={interest}
                    className={
                      draftFilters.interests.includes(interest)
                        ? "active"
                        : ""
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
                ))}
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
  const normalizedQuery = query.trim().toLowerCase()
  const matchedVisible =
    matched &&
    (!normalizedQuery || person.name.toLowerCase().includes(normalizedQuery))
  const filteredContacts = contacts
    .filter((contact) => !matched || contact.id !== person.id)
    .filter(
      (contact) =>
        !normalizedQuery ||
        contact.name.toLowerCase().includes(normalizedQuery),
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
              placeholder="Search by name"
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
        <button onClick={send} disabled={!text.trim()}>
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
            <img src={person.image} alt={person.name} />
            <span><Icon name="check" size={13} /> Verified</span>
          </div>
          <h1>{person.name}, {person.age}</h1>
          <p><Icon name="pin" size={14} /> Riverton · 1.8 km away</p>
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
        <section className="public-profile-card">
          <span className="home-section-label">About {person.name}</span>
          <p>{person.bio}</p>
          <p className="profile-detail">{person.detail}</p>
        </section>
        <section className="public-profile-card">
          <div className="section-heading">
            <h2>Into right now</h2>
          </div>
          <div className="profile-interests">
            {person.interests.map((interest) => (
              <span key={interest}>{interest}</span>
            ))}
          </div>
        </section>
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
}) {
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
  const [name, setName] = useState("Alex Morgan")
  const [age, setAge] = useState(25)
  const [location, setLocation] = useState("Riverton")
  const [profileImage, setProfileImage] = useState(
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=85",
  )
  const [bio, setBio] = useState(
    "Curious local, live music regular, and always up for trying somewhere new.",
  )
  const [profileDetail, setProfileDetail] = useState(
    "I’m usually the person building the playlist, finding the after-show food spot, and convincing everyone that one more event is a good idea.",
  )
  const [profileInterests, setProfileInterests] = useState([
    "Indie music",
    "Photography",
    "Local food",
    "Workshops",
  ])
  const [favoriteCategories, setFavoriteCategories] = useState([
    "Live music",
    "Creative workshops",
  ])
  const availableInterests = [
    "Indie music",
    "Photography",
    "Local food",
    "Workshops",
    "Nightlife",
    "Festivals",
    "Film",
    "Sports",
  ]
  const availableCategories: { label: string; icon: IconName }[] = [
    { label: "Live music", icon: "spark" },
    { label: "Nightlife", icon: "clock" },
    { label: "Festivals", icon: "ticket" },
    { label: "Art & film", icon: "compass" },
    { label: "Creative workshops", icon: "plug" },
    { label: "Food & drinks", icon: "heart" },
    { label: "Other", icon: "more" },
  ]
  const visibleFriends = friends.filter((id) => !blocked.includes(id))
  const visibleRequests = friendRequests.filter((id) => !blocked.includes(id))
  const finishEditing = () => {
    if (!editing) {
      setProfileSubmitted(false)
      setEditing(true)
      return
    }
    setProfileSubmitted(true)
    if (!name.trim() || !Number.isFinite(age) || age < 18 || !location.trim()) {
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
            <img
              src={profileImage}
              alt="Alex Morgan"
            />
            {editing && (
              <button
                onClick={() =>
                  requestPermission("photos", () =>
                    setProfileImage((current) =>
                      current.includes("1535713875002")
                        ? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=85"
                        : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=85",
                    ),
                  )
                }
              >
                Change photo
              </button>
            )}
          </div>
          {editing ? (
            <div className="profile-identity-editor">
              <label>
                <span className="field-label">Name <b>*</b></span>
                <input
                  className={profileSubmitted && !name.trim() ? "field-error" : ""}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                {profileSubmitted && !name.trim() && (
                  <small className="field-error-message">Please enter your name.</small>
                )}
              </label>
              <label>
                <span className="field-label">Age <b>*</b></span>
                <input
                  className={profileSubmitted && (!Number.isFinite(age) || age < 18) ? "field-error" : ""}
                  type="number"
                  min="18"
                  max="99"
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  aria-label="Age"
                />
                {profileSubmitted && (!Number.isFinite(age) || age < 18) && (
                  <small className="field-error-message">Enter an age of 18 or older.</small>
                )}
              </label>
            </div>
          ) : (
            <h1>{name}, {age}</h1>
          )}
          {editing ? (
            <label className="profile-location-field">
              <span className="field-label">City <b>*</b></span>
              <span className={`profile-location-editor ${profileSubmitted && !location.trim() ? "field-error" : ""}`}>
                <Icon name="pin" size={15} />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Your city"
                />
              </span>
              {profileSubmitted && !location.trim() && (
                <small className="field-error-message">Please enter your city.</small>
              )}
            </label>
          ) : (
            <p>
              <Icon name="pin" size={15} />
              {location} · Joined this spring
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
                      <strong>{person.name}</strong>
                      <p>{person.bio}</p>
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
              {going.length > 0 && <span>{going.length}</span>}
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
            going.length ? (
              <div className="profile-event-list">
                {eventItems
                  .filter((event) => going.includes(event.id))
                  .map((event) => (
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
              {pastEvents.map((event) => (
                <div key={event.id} className="past-event">
                  <img src={event.image} alt="" />
                  <span>
                    <small>{event.date}</small>
                    <strong>{event.title}</strong>
                    <p>{event.venue}</p>
                  </span>
                  <span className="attended-label">Attended</span>
                </div>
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
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
            />
          ) : (
            <p>{bio}</p>
          )}
          {editing ? (
            <textarea
              className="profile-detail-editor"
              value={profileDetail}
              onChange={(e) => setProfileDetail(e.target.value)}
              rows={4}
              placeholder="Tell people what going to an event with you is like"
            />
          ) : (
            <p className="own-profile-detail">{profileDetail}</p>
          )}
        </section>
        <section className="profile-section">
          <div className="section-heading">
            <h2>My interests</h2>
            {editing && <span className="editing-label">Optional · Tap to edit</span>}
          </div>
          <div className="profile-interests">
            {(editing ? availableInterests : profileInterests).map(
              (interest) =>
                editing ? (
                  <button
                    key={interest}
                    className={
                      profileInterests.includes(interest) ? "selected" : ""
                    }
                    onClick={() =>
                      setProfileInterests((current) =>
                        current.includes(interest)
                          ? current.filter((item) => item !== interest)
                          : [...current, interest],
                      )
                    }
                  >
                    {profileInterests.includes(interest) && (
                      <Icon name="check" size={12} />
                    )}
                    {interest}
                  </button>
                ) : (
                  <span key={interest}>{interest}</span>
                ),
            )}
          </div>
        </section>
        <section className="profile-section favorite-section">
          <div className="section-heading">
            <h2>Favorite event categories</h2>
            {editing && <span className="editing-label">Optional · Choose favorites</span>}
          </div>
          <div className="favorite-grid">
            {availableCategories
              .filter(
                (category) =>
                  editing || favoriteCategories.includes(category.label),
              )
              .map((category) =>
                editing ? (
                  <button
                    key={category.label}
                    className={
                      favoriteCategories.includes(category.label)
                        ? "selected"
                        : ""
                    }
                    onClick={() =>
                      setFavoriteCategories((current) =>
                        current.includes(category.label)
                          ? current.filter((item) => item !== category.label)
                          : [...current, category.label],
                      )
                    }
                  >
                    <Icon name={category.icon} />
                    <strong>{category.label}</strong>
                    {favoriteCategories.includes(category.label) && (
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
                    <img src={person.image} alt="" />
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
        <section className="profile-trust">
          <Icon name="check" />
          <div>
            <strong>Profile verified</strong>
            <p>Your profile helps event buddies know who they’ll meet.</p>
          </div>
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
  const [blocked, setBlocked] = useState<string[]>([])
  const [selectedEvent, setSelectedEvent] = useState(events[0])
  const [eventOrigin, setEventOrigin] = useState<Screen>("explore")
  const [saved, setSaved] = useState<string[]>([])
  const [going, setGoing] = useState<string[]>(["maple"])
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
  useEffect(() => {
    const savedTheme = localStorage.getItem('plug-theme');
    setThemeState(savedTheme ? savedTheme : 'dark');
    try {
      setBlocked(
        JSON.parse(localStorage.getItem("plug-blocked-users") || "[]"),
      )
    } catch {
      setBlocked([])
    }
  }, [])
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
    localStorage.setItem("plug-blocked-users", JSON.stringify(next))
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
    localStorage.setItem("plug-blocked-users", JSON.stringify(next))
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
    localStorage.setItem("plug-theme", next)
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
        complete={() => navigate("home")}
      />,
    )
  if (screen === "signup")
    return themed(
      <AuthScreen
        mode="signup"
        back={() => navigate("welcome")}
        switchMode={() => navigate("login")}
        complete={() => navigate("home")}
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
      />,
    )
  if (screen === "explore")
    return themed(
      <Explore
        saved={saved}
        toggleSaved={toggleSaved}
        openEvent={openEvent}
        eventsList={eventItems}
        navigate={navigate}
        unread={matchUnread}
        share={setShareEvent}
        requestLocation={(onAllow) =>
          requestPermission("location", onAllow)
        }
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
      resultsOnly
    />,
  )
}
