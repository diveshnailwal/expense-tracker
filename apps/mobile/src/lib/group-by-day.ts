import { dayKey, formatDayHeading } from '@expense/shared'

// FlashList has no "sections". So the list is one flat array where a day heading
// is just another item, and stickyHeaderIndices says which items stick to the top.
export type DayListItem<T> =
  | { kind: 'day'; key: string; title: string }
  // first/last: where the row sits in its day, so the screen can round the card's corners
  | { kind: 'tx'; key: string; tx: T; first: boolean; last: boolean }

// Expects transactions newest first (the API order), so one day's rows are next to each other
export function groupByDay<T extends { id: number; date: string }>(txs: T[], now = new Date()) {
  const items: DayListItem<T>[] = []
  const headerIndices: number[] = []
  let currentDay = ''

  for (const tx of txs) {
    const day = dayKey(tx.date)
    if (day !== currentDay) {
      headerIndices.push(items.length)
      items.push({ kind: 'day', key: `day-${day}`, title: formatDayHeading(tx.date, now) })
      currentDay = day
    }
    const prev = items[items.length - 1]
    items.push({ kind: 'tx', key: `tx-${tx.id}`, tx, first: prev?.kind === 'day', last: false })
  }

  // A row is the last of its day when the next item is a heading, or there is no next item
  items.forEach((item, i) => {
    if (item.kind === 'tx') item.last = items[i + 1]?.kind !== 'tx'
  })

  return { items, headerIndices }
}
