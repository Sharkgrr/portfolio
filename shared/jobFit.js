export const MAX_JOB_LENGTH = 3500
export const JOB_PREFIX = 'Compare this job description with Raphaela’s documented experience:\n\n'

export function buildJobQuestion(text) {
  const description = text.trim()
  if (!description) throw new Error('Paste a job description or choose a PDF first.')
  if (description.length > MAX_JOB_LENGTH) {
    throw new Error(
      `Please shorten the description to ${MAX_JOB_LENGTH} characters before sending.`,
    )
  }
  return JOB_PREFIX + description
}
