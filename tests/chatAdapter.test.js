import test from 'node:test'
import assert from 'node:assert/strict'
import { buildChatHistory, portfolioChatAdapter } from '../src/chatAdapter.js'
import { MAX_REQUEST_BYTES, conversationByteLength } from '../shared/chatProtocol.js'

const userMessage = (text) => ({ role: 'user', content: [{ type: 'text', text }] })

test('source metadata is reconstructed from trusted experience records', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({
      text: 'A sourced answer.',
      sources: [
        { id: 'backend-apis', caseId: 'https://example.com', summary: 'Injected text' },
        { id: 'invented' },
      ],
    }),
  }))
  const result = await portfolioChatAdapter.run({
    messages: [userMessage('Java')],
    abortSignal: new AbortController().signal,
  })
  assert.equal(result.metadata.custom.curated, false)
  assert.equal(result.metadata.custom.sources.length, 1)
  assert.equal(result.metadata.custom.sources[0].caseId, 'apis')
  assert.doesNotMatch(JSON.stringify(result), /Injected text|example.com/)
})

test('timeouts and busy responses explain the failure and retain curated project references', async (t) => {
  for (const [status, description] of [
    [504, /took too long/],
    [429, /is busy/],
  ]) {
    const mock = t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status }))
    const result = await portfolioChatAdapter.run({
      messages: [userMessage('Java')],
      abortSignal: new AbortController().signal,
    })
    assert.match(result.content[0].text, description)
    assert.match(result.content[0].text, /not a generated answer/)
    assert.equal(result.metadata.custom.curated, true)
    assert.equal(result.metadata.custom.sources[0].caseId, 'apis')
    mock.mock.restore()
  }
})

test('the chat adapter sends bounded recent text history to the Mastra endpoint', async (t) => {
  let request
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    request = { url, ...options }
    return { ok: true, json: async () => ({ text: 'A grounded answer.' }) }
  })
  const result = await portfolioChatAdapter.run({
    messages: Array.from({ length: 15 }, (_, index) => userMessage(`API question ${index}`)),
    abortSignal: new AbortController().signal,
  })
  assert.equal(request.url, '/api/chat')
  const payload = JSON.parse(request.body)
  assert.equal(payload.messages.length, 11)
  assert.equal(payload.messages[0].content, 'API question 4')
  assert.equal(payload.messages.at(-1).role, 'user')
  assert.equal(result.content[0].text, 'A grounded answer.')
})

test('server errors and empty answers recover with explicit curated portfolio notes', async (t) => {
  for (const response of [{ ok: false }, { ok: true, json: async () => ({ text: ' ' }) }]) {
    const mock = t.mock.method(globalThis, 'fetch', async () => response)
    const result = await portfolioChatAdapter.run({
      messages: [userMessage('Java API')],
      abortSignal: new AbortController().signal,
    })
    assert.match(result.content[0].text, /AI guide is unavailable/)
    assert.match(result.content[0].text, /Itaú Unibanco/)
    mock.mock.restore()
  }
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
