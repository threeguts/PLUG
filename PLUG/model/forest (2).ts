import type { Vector } from '../src/features.ts'

// Bootstrap rows and randomly subsample features at each binary CART split.
type Row = { x: Vector; y: number }
type Tree = number | { key: keyof Vector; cut: number; left: Tree; right: Tree }
export function forest(rows: Row[], random: () => number) {
  function grow(data: Row[], depth: number): Tree {
    const total = data.reduce((n, r) => n + r.y, 0)
    const leaf = (total + 1) / (data.length + 2)
    if (depth === 7 || data.length < 50 || !total || total === data.length) return leaf
    const keys = (Object.keys(data[0].x) as (keyof Vector)[]).filter((k) => k !== 'bias')
    let best = (total * total) / data.length,
      split: { key: keyof Vector; cut: number } | undefined
    for (let i = 0; i < 5; i++) {
      const key = keys.splice(Math.floor(random() * keys.length), 1)[0]
      for (const cut of [-0.5, 0, 0.4, 0.75, 1]) {
        let a = 0,
          n = 0
        for (const row of data)
          if (row.x[key] <= cut) {
            n++
            a += row.y
          }
        const m = data.length - n
        if (n < 20 || m < 20) continue
        const score = (a * a) / n + (total - a) ** 2 / m
        if (score > best) {
          best = score
          split = { key, cut }
        }
      }
    }
    if (!split) return leaf
    const { key, cut } = split
    return {
      key,
      cut,
      left: grow(
        data.filter((r) => r.x[key] <= cut),
        depth + 1,
      ),
      right: grow(
        data.filter((r) => r.x[key] > cut),
        depth + 1,
      ),
    }
  }
  const trees = Array.from({ length: 20 }, () =>
    grow(
      rows.map(() => rows[Math.floor(random() * rows.length)]),
      0,
    ),
  )
  return (x: Vector) =>
    trees.reduce<number>((sum, t) => {
      while (typeof t !== 'number') t = x[t.key] <= t.cut ? t.left : t.right
      return sum + t
    }, 0) / trees.length
}
