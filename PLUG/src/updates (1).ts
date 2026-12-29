import { templates, type EventItem } from './catalog.ts'

// City names were part of persisted workshop IDs. Keep the original edition
// and date when restoring a saved plan, group, rating or chat reference.
const previousCities = new Map(Object.entries({
  Riverton: 'Rethymno', Rotterdam: 'Kalamata', Berlin: 'Patra', Porto: 'Ioannina',
  Lisbon: 'Kavala', Amsterdam: 'Xanthi', Dublin: 'Larissa', Barcelona: 'Xania',
  London: 'Heraklion', Copenhagen: 'Rhodes', Stockholm: 'Volos', Edinburgh: 'Corfu',
  Hamburg: 'Alexandroupoli', Brighton: 'Nafplio',
}))

export function restoreEventId(id: string) {
  return id.replace(/^local-([A-Za-z]+)-(?=\d+(?:~\d+)?$)/, (prefix, city) =>
    previousCities.has(city) ? 'local-' + previousCities.get(city) + '-' : prefix,
  )
}

const days = 43
const offsetFor = (index: number) =>
  index < 27 ? Math.floor(index / 3) : 1 + (((index - 27) * 11) % 42)
const dayNumber = (iso: string) => Date.parse(iso + 'T00:00:00Z') / 86400000
const format = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

// Generate one upcoming edition per listing. Reconstruct older referenced editions
// directly from their IDs, without replaying every day since the first visit.
export function catalogFor(
  anchor: string,
  today: string,
  keep: Iterable<string> = [],
): EventItem[] {
  const start = dayNumber(anchor)
  const elapsed = Math.max(0, dayNumber(today) - start)
  const editions = new Map<string, EventItem>()
  const add = (index: number, cycle: number) => {
    const item = templates[index]
    const offset = offsetFor(index)
    const date = new Date((start + offset + cycle * days) * 86400000)
    const id = cycle ? item.id + '~' + cycle : item.id
    editions.set(id, {
      ...item,
      id,
      dateValue: date.toISOString().slice(0, 10),
      day: String(date.getUTCDate()).padStart(2, '0'),
      date: format.format(date),
    })
  }
  templates.forEach((item, index) => {
    const offset = offsetFor(index)
    const cycle = Math.max(0, Math.ceil((elapsed - offset) / days))
    add(index, cycle)
    // An overnight edition can still be active after midnight.
    if (
      cycle &&
      offset + (cycle - 1) * days === elapsed - 1 &&
      item.time.split('–')[1] < item.time.slice(0, 5)
    )
      add(index, cycle - 1)
  })
  for (const id of keep) {
    const [base, number = '0'] = id.split('~')
    const index = templates.findIndex((t) => t.id === base)
    const cycle = Number(number)
    if (index >= 0 && Number.isInteger(cycle) && cycle >= 0 && cycle <= Math.ceil(elapsed / days))
      add(index, cycle)
  }
  return [...editions.values()]
}

export function details(e: EventItem) {
  return {
    Title: e.title,
    Date: e.dateValue,
    Time: e.time,
    Venue: e.venue,
    City: e.location,
    Price: e.price === 0 ? 'Free' : '€' + e.price,
    'Entry instructions': e.booking || 'None',
    'Organizer link': e.bookingUrl || 'None',
  }
}
export type Snapshot = ReturnType<typeof details>
export function changes(previous: Snapshot, current: Snapshot) {
  return (Object.keys(current) as (keyof Snapshot)[])
    .filter((key) => previous[key] !== current[key])
    .map((key) => key + ' · ' + previous[key] + ' → ' + current[key])
}

export type EventNotice = { id: string; title: string; lines: string[]; read: boolean }
export type WatchState = { following: Record<string, Snapshot>; notices: EventNotice[] }

// Compare the latest host listings with the last version this profile saw.
export function syncUpdates(
  previous: WatchState,
  hosted: EventItem[],
  ids: Set<string>,
): WatchState {
  const following: Record<string, Snapshot> = {}
  for (const event of hosted) {
    if (!event.owner && ids.has(event.id)) following[event.id] = details(event)
  }
  const fresh: EventNotice[] = []
  for (const [id, before] of Object.entries(previous.following)) {
    if (!ids.has(id)) continue
    const after = following[id]
    const lines = after ? changes(before, after) : ['The organizer removed this event.']
    if (lines.length) fresh.push({ id, title: after?.Title ?? before.Title, lines, read: false })
  }
  return { following, notices: [...fresh, ...previous.notices].slice(0, 40) }
}
