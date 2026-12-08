import { resolveSources } from '../shared/guideSources.js'
import { answerLocally } from '../shared/localGuide.js'
import {
  MAX_CHAT_MESSAGES,
  MAX_MESSAGE_LENGTH,
  MAX_REQUEST_BYTES,
  conversationByteLength,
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

export const portfolioChatAdapter = {
  async run({ messages, abortSignal }) {
    abortSignal.throwIfAborted()
    const answer = answerLocally(buildChatHistory(messages))
    return {
      content: [{ type: 'text', text: answer.text }],
      metadata: { custom: { sources: resolveSources(answer.sourceIds), local: true } },
    }
  },
}
