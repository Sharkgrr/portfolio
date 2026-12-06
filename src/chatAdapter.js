import { replyFor } from './roleFitKnowledge.js'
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

export function curatedAnswer(question) {
  const reply = replyFor(question)
  const notes = reply.matches.map(
    (note) =>
      `${note.source}\n${note.experience}\n\nA question to explore together\n${note.question}`,
  )
  return [
    'The AI guide is unavailable. Here is a curated portfolio note.',
    ...notes,
    reply.fallback,
  ]
    .filter(Boolean)
    .join('\n\n')
}

export const portfolioChatAdapter = {
  async run({ messages, abortSignal }) {
    const history = buildChatHistory(messages)
    try {
      abortSignal.throwIfAborted()
      if (!isValidConversation(history)) throw new Error('No question to send')
      const response = await fetch(import.meta.env?.VITE_CHAT_API_URL || '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
        signal: AbortSignal.any([abortSignal, AbortSignal.timeout(CHAT_TIMEOUT_MS + 5000)]),
      })
      if (!response.ok) throw new Error('Guide unavailable')
      const data = await response.json()
      if (!data.text?.trim()) throw new Error('Empty answer')
      return { content: [{ type: 'text', text: data.text }] }
    } catch (error) {
      if (abortSignal.aborted) throw error
      return { content: [{ type: 'text', text: curatedAnswer(history.at(-1)?.content || '') }] }
    }
  },
}
