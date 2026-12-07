import { replyFor } from './roleFitKnowledge.js'
import { resolveSources } from '../shared/guideSources.js'
import {
  CHAT_TIMEOUT_MS,
  MAX_CHAT_MESSAGES,
  MAX_MESSAGE_LENGTH,
  MAX_REQUEST_BYTES,
  conversationByteLength,
  isValidConversation,
} from '../shared/chatProtocol.js'

export function buildChatHistory(messages) {
  const history = messages
    .filter((message) => message.role === 'user' || message.role === 'assistant')
    .map((message) => ({
      role: message.role,
      content: message.content
        .filter((part) => part.type === 'text')
        .map((part) => part.text)
        .join('\n')
        .slice(0, MAX_MESSAGE_LENGTH),
    }))
    .filter((message) => message.content.trim())
    .slice(-MAX_CHAT_MESSAGES)

  while (history.length > 1 && conversationByteLength(history) > MAX_REQUEST_BYTES) history.shift()
  return history
}

export function curatedAnswer(question, reason = 'unavailable') {
  const reply = replyFor(question)
  const notes = reply.matches.map(
    (note) =>
      `${note.source}\n${note.experience}\n\nA question to explore together\n${note.question}`,
  )
  return [
    reason === 'timeout'
      ? 'The AI guide took too long to respond. Here are related curated notes, not a generated answer. Try again shortly.'
      : reason === 'busy'
        ? 'The AI guide is busy. Here are related curated notes, not a generated answer. Try again shortly.'
        : 'The AI guide is unavailable. Here are related curated notes, not a generated answer. You can try again shortly.',
    ...notes,
    reply.fallback,
  ]
    .filter(Boolean)
    .join('\n\n')
}

export const portfolioChatAdapter = {
  async run({ messages, abortSignal }) {
    const history = buildChatHistory(messages)
    let reason = 'unavailable'
    try {
      abortSignal.throwIfAborted()
      if (!isValidConversation(history)) throw new Error('No question to send')
      const response = await fetch(import.meta.env?.VITE_CHAT_API_URL || '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
        signal: AbortSignal.any([abortSignal, AbortSignal.timeout(CHAT_TIMEOUT_MS + 5000)]),
      })
      if (!response.ok) {
        reason =
          response.status === 429 ? 'busy' : response.status === 504 ? 'timeout' : 'unavailable'
        throw new Error('Guide unavailable')
      }
      const data = await response.json()
      if (typeof data.text !== 'string' || !data.text.trim()) throw new Error('Empty answer')
      return {
        content: [{ type: 'text', text: data.text }],
        metadata: {
          custom: {
            sources: resolveSources(data.sources?.map?.((source) => source?.id)),
            curated: false,
          },
        },
      }
    } catch (error) {
      if (abortSignal.aborted) throw error
      const question = history.at(-1)?.content || ''
      if (error.name === 'TimeoutError') reason = 'timeout'
      return {
        content: [{ type: 'text', text: curatedAnswer(question, reason) }],
        metadata: {
          custom: {
            sources: resolveSources(replyFor(question).matches.map((note) => note.id)),
            curated: true,
          },
        },
      }
    }
  },
}
