import test from 'node:test'
import assert from 'node:assert/strict'
import { buildChatHistory, portfolioChatAdapter } from '../src/chatAdapter.js'
import { MAX_REQUEST_BYTES, conversationByteLength } from '../shared/chatProtocol.js'
import { buildJobQuestion } from '../shared/jobFit.js'
const userMessage = (text) => ({ role: 'user', content: [{ type: 'text', text }] })

test('job comparisons work without any network request', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', () => {
    throw new Error('Network is forbidden')
  })
  const result = await portfolioChatAdapter.run({
    messages: [userMessage(buildJobQuestion('Requisitos: Java, Terraform e Kubernetes'))],
    abortSignal: new AbortController().signal,
  })
  assert.match(result.content[0].text, /Requisitos a confirmar/)
  assert.equal(result.metadata.custom.sources.length, 2)
  assert.equal(request.mock.callCount(), 0)
})

test('the chat answers locally with trusted references and never calls a provider or API', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', () => {
    throw new Error('Network is forbidden')
  })
  const result = await portfolioChatAdapter.run({
    messages: [userMessage('Quais APIs ela desenvolveu em Java?')],
    abortSignal: new AbortController().signal,
  })
  assert.match(result.content[0].text, /Spring Boot/)
  assert.equal(result.metadata.custom.local, true)
  assert.equal(result.metadata.custom.sources[0].caseId, 'apis')
  assert.doesNotMatch(result.content[0].text, /offline|unavailable|provider/)
  assert.equal(request.mock.callCount(), 0)
})
test('cancelling a request propagates cancellation instead of displaying a fallback', async (t) => {
  const controller = new AbortController()
  controller.abort()
  t.mock.method(globalThis, 'fetch', async () => {
    throw controller.signal.reason
  })
  await assert.rejects(
    portfolioChatAdapter.run({
      messages: [userMessage('React')],
      abortSignal: controller.signal,
    }),
    { name: 'AbortError' },
  )
})

test('long Unicode conversations stay within the server byte budget and keep the newest question', () => {
  const messages = Array.from({ length: 11 }, (_, index) =>
    userMessage(`${index}: ${'東京'.repeat(1800)}`),
  )
  const history = buildChatHistory(messages)
  assert.ok(conversationByteLength(history) <= MAX_REQUEST_BYTES)
  assert.ok(history.length < messages.length)
  assert.equal(history.at(-1).content, messages.at(-1).content[0].text)
})

test('non-text messages do not discard useful earlier conversation context', () => {
  const messages = [
    userMessage('Java API'),
    ...Array.from({ length: 15 }, () => ({ role: 'assistant', content: [{ type: 'image' }] })),
    userMessage('How did you test it?'),
  ]
  assert.deepEqual(
    buildChatHistory(messages).map((message) => message.content),
    ['Java API', 'How did you test it?'],
  )
})

test('empty questions and already-cancelled requests never call the API', async (t) => {
  const request = t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Unexpected request')
  })
  await portfolioChatAdapter.run({
    messages: [userMessage(' ')],
    abortSignal: new AbortController().signal,
  })
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(
    portfolioChatAdapter.run({ messages: [userMessage('React')], abortSignal: controller.signal }),
  )
  assert.equal(request.mock.callCount(), 0)
})
