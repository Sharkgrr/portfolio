export const navigationSections = [
  { id: 'overview', label: 'Overview' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'recognition', label: 'Recognition' },
  { id: 'learning', label: 'Learning' },
]

const titles = new Map([
  ...navigationSections.map(({ id, label }) => [id, label]),
  ['role-fit', 'Ask the guide'],
  ['challenge', 'Engineering challenge'],
  ['skills', 'Toolkit'],
])
const aliases = new Map([
  ['experience', 'work'],
  ['more', 'about'],
])

export function resolveRoute(hash = '') {
  const requested = hash.replace(/^#/, '')
  const route = aliases.get(requested) || requested
  return titles.has(route) ? route : 'overview'
}

export function getRouteTitle(route) {
  return titles.get(route) || titles.get('overview')
}
