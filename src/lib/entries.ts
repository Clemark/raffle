/** One line = one entry. Blank lines are ignored; duplicates are kept. */
export function parseEntries(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function sortEntries(text: string): string {
  return parseEntries(text)
    .sort((a, b) => a.localeCompare(b))
    .join("\n");
}

export function shuffleEntries(text: string): string {
  const list = parseEntries(text);
  for (let i = list.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.join("\n");
}

/** Fair random number from 0 to n - 1. */
export function randomIndex(n: number): number {
  const limit = Math.floor(2 ** 32 / n) * n;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limit);
  return buf[0] % n;
}

/** Removes only the entry at this position. */
export function removeOne(text: string, index: number): string {
  return parseEntries(text)
    .filter((_, i) => i !== index)
    .join("\n");
}

/** Removes every entry with this name. Twitch names ignore case, so this does too. */
export function removeAll(text: string, name: string): string {
  const target = name.toLowerCase();
  return parseEntries(text)
    .filter((n) => n.toLowerCase() !== target)
    .join("\n");
}
