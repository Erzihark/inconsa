/**
 * Cell widths for a 6-column `lg` grid (2-up on tablet) that never leaves an
 * empty cell: three cards per row, and the last short row stretches.
 */
export function gridSpan(i: number, total: number) {
  const tablet = total % 2 && i === total - 1 ? 'sm:max-lg:col-span-2 ' : ''
  if (total === 1) return `${tablet}lg:col-span-6`
  const rem = total % 3
  // One card left over: the last four go two by two.
  const wide = rem === 1 ? 4 : rem
  return tablet + (i >= total - wide ? 'lg:col-span-3' : 'lg:col-span-2')
}
