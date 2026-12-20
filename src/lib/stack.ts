/**
 * Masonry without CSS columns. CSS columns slice a card's pin or seal in half
 * where one column breaks into the next, so the cards are dealt into columns
 * here instead: each to the shortest column so far, keeping their order
 * within a column.
 */
export function stackInto<T>(items: T[], count: number, weight: (item: T) => number) {
  const stacks = Array.from({ length: count }, () => ({ height: 0, items: [] as { item: T; index: number }[] }));
  items.forEach((item, index) => {
    const shortest = stacks.reduce((a, b) => (b.height < a.height ? b : a));
    shortest.items.push({ item, index });
    shortest.height += weight(item);
  });
  return stacks.map((stack) => stack.items);
}
