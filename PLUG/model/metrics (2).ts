export function classification(rows: { score: number; y: number }[]) {
  let tp = 0, fp = 0, positives = 0, negatives = 0, wins = 0
  // Count positive-negative pairs in score order, awarding half credit for ties.
  const sorted = rows.slice().sort((a, b) => a.score - b.score)
  for (let i = 0; i < sorted.length;) {
    const score = sorted[i].score
    if (!Number.isFinite(score)) throw new Error("Invalid model score")
    let pos = 0, neg = 0
    while (i < sorted.length && sorted[i].score === score) {
      if (sorted[i++].y) pos++
      else neg++
    }
    wins += pos * (negatives + neg / 2)
    positives += pos
    negatives += neg
    if (score >= 0.5) {
      tp += pos
      fp += neg
    }
  }
  return {
    precision: tp / (tp + fp || 1),
    recall: tp / (positives || 1),
    f1: 2 * tp / (positives + tp + fp || 1),
    rocAuc: positives && negatives ? wins / (positives * negatives) : null,
  }
}
