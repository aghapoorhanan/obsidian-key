export const passages = [
  'The first thing you notice is the weight of the quiet. Every key has a distinct feel, and every pause leaves room for the next thought.',
  'A well made instrument disappears into the work. Under your hands there is only rhythm, the small space between each word, and the pleasure of a clean return.',
  'Late in the evening, when the room grows still, the light falls across the desk. A single line becomes a paragraph, and the paragraph becomes a page.',
]

export function typingMetrics(value: string, target: string, elapsedMs: number, attempted: number, correctAttempts: number) {
  const correct = Array.from(value).filter((character, index) => character === target[index]).length
  return {
    wpm: elapsedMs > 0 ? Math.round((correct / 5) / (Math.max(1000, elapsedMs) / 60000)) : 0,
    accuracy: attempted > 0 ? Math.round((correctAttempts / attempted) * 100) : 0,
  }
}

export function insertedText(previous: string, next: string) {
  let start = 0
  while (start < previous.length && previous[start] === next[start]) start++
  let trailing = 0
  while (trailing < previous.length - start && trailing < next.length - start &&
    previous[previous.length - 1 - trailing] === next[next.length - 1 - trailing]) trailing++
  return { start, added: next.slice(start, next.length - trailing) }
}
