// What each form field should hold, given the maker's one set of answers.
const join = (a, b, by) => [a, b].filter(Boolean).join(by);

export function fill(key, a) {
  switch (key) {
    case 'title': return join(a.name, a.tagline, ' - ');
    case 'body': return join(a.story, a.url, '\n\n');
    case 'enTitle': return a.name || a.en1 ? 'Show HN: ' + join(a.name, a.en1, ' – ') : '';
    default: return a[key] || '';
  }
}

// Keep whole sentences from the front, up to max characters.
export function trimTo(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const ends = [...cut.matchAll(/[.!?…。](?=\s|$)|\n/g)].map(m => m.index + 1);
  const end = ends.at(-1);
  if (end) return cut.slice(0, end).trimEnd();
  const space = cut.lastIndexOf(' ');
  return (space > 0 ? cut.slice(0, space) : cut).trimEnd();
}
