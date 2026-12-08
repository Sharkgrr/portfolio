export const MAX_CHAT_MESSAGES = 11
export const MAX_MESSAGE_LENGTH = 4000
export const MAX_REQUEST_BYTES = 20_000
export const CHAT_TIMEOUT_MS = 30_000

export function isValidConversation(messages) {
  return (
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.length <= MAX_CHAT_MESSAGES &&
    messages.every(
      (message) =>
        message &&
        ['user', 'assistant'].includes(message.role) &&
        typeof message.content === 'string' &&
        message.content.trim().length > 0 &&
        message.content.length <= MAX_MESSAGE_LENGTH,
    ) &&
    messages.at(-1).role === 'user'
  )
}

export function conversationByteLength(messages) {
  return new TextEncoder().encode(JSON.stringify({ messages })).byteLength
}
