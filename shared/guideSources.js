import { experience } from './experience.js'

export function resolveSources(ids) {
  if (!Array.isArray(ids)) return []
  return experience
    .filter((item) => ids.includes(item.id))
    .map(({ id, caseId, source, summary }) => ({
      id,
      caseId,
      source,
      summary,
    }))
}

// The model can select existing evidence IDs, never supply navigation targets.
export function parseGuideAnswer(answer) {
  const ids = []
  const text = answer
    .replace(/\[experience:([^\]\r\n]*)\]/g, (_, id) => {
      ids.push(id.trim())
      return ''
    })
    .trim()
  const sources = resolveSources(ids)
  return { text, ...(sources.length ? { sources } : {}) }
}
