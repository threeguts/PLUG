import { normalizeLookup } from './features.ts'

export const styles = ['One-on-one', 'Small group', 'Open group']
export const times = ['Morning', 'Afternoon', 'Evening']
type Buddy = {
  interests: string[]
  favoriteCategories: string[]
  location: string
  preferredTime?: string
  socialStyle?: string
}
export function pair(a: Buddy, b: Buddy, hour: number) {
  const overlap = (left: string[], right: string[]) =>
    Math.min(3, left.filter((x) => x !== 'Other' && right.includes(x)).length)
  const slot = times[hour < 12 ? 0 : hour < 18 ? 1 : 2]
  return [
    1,
    overlap(a.interests, b.interests),
    overlap(a.favoriteCategories, b.favoriteCategories),
    Number(normalizeLookup(a.location) === normalizeLookup(b.location)),
    Number(b.preferredTime === slot),
    Number(a.preferredTime === slot),
    a.socialStyle && b.socialStyle ? (a.socialStyle === b.socialStyle ? 1 : -1) : 0,
  ]
}
export const probability = (x: number[], w: number[]) =>
  1 / (1 + Math.exp(-x.reduce((s, n, i) => s + n * w[i], 0)))
