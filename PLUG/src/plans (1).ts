import type { EventItem } from './catalog'
export function interval(event: Pick<EventItem, 'time' | 'dateValue'>) {
  const [from, to] = event.time.split('–')
  const start = new Date(event.dateValue + 'T' + from)
  const end = new Date(event.dateValue + 'T' + (to || from))
  if (!to) end.setHours(end.getHours() + 2)
  else if (end <= start) end.setDate(end.getDate() + 1)
  return [start.getTime(), end.getTime()]
}
export function overlaps(a: EventItem, b: EventItem) {
  const [start, end] = interval(a)
  const [other, finish] = interval(b)
  return a.id !== b.id && start < finish && other < end
}
export function externalLink(value?: string) {
  if (!value) return ''
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}
