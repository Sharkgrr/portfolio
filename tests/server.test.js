import test from 'node:test'
import assert from 'node:assert/strict'
import { request } from 'node:http'
import { setTimeout as delay } from 'node:timers/promises'
import { createChatServer } from '../server/app.js'

const messages = [{ role: 'user', content: 'How do you test an API?' }]

async function startServer(t, options = {}) {
  const server = createChatServer({
    generate: async () => ({ text: 'A verified answer.' }),
    ...options,
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  t.after(
    () =>
      new Promise((resolve) => {
        server.closeAllConnections()
        server.close(resolve)
      }),
  )
  const url = `http://127.0.0.1:${server.address().port}/api/chat`
  const post = (body, headers = {}) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
  return { url, post }
}

test('the HTTP endpoint returns JSON and forwards validated history to the guide', async (t) => {
  let received
  const { post } = await startServer(t, {
    generate: async (history) => {
      received = history
      return { text: 'A verified answer.' }
    },
  })
  const response = await post({ messages })
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /application\/json/)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await response.json(), { text: 'A verified answer.' })
  assert.deepEqual(received, messages)
})

test('malformed JSON, null and invalid conversations return 400 without invoking the guide', async (t) => {
  let calls = 0
  const { post } = await startServer(t, {
    generate: async () => {
      calls++
      return { text: 'Unexpected' }
    },
  })
  for (const body of [
    '{',
    'null',
    { messages: [] },
    { messages: [{ role: 'assistant', content: 'Not a question' }] },
    { messages: [{ role: 'user', content: 'x'.repeat(4001) }] },
  ]) {
    assert.equal((await post(body)).status, 400)
  }
  assert.equal(calls, 0)
})

test('citations resolve only to documented experience and do not expose model-supplied links', async (t) => {
  const { post } = await startServer(t, {
    generate: async () => ({
      text: 'Java APIs. [experience:backend-apis] [experience:backend-apis] [experience:https://example.com] [experience:invented]',
    }),
  })
  const response = await post({ messages })
  const answer = await response.json()
  assert.equal(response.status, 200)
  assert.equal(answer.text, 'Java APIs.')
  assert.equal(answer.sources.length, 1)
  assert.equal(answer.sources[0].caseId, 'apis')
  assert.equal(answer.sources[0].id, 'backend-apis')
  assert.doesNotMatch(JSON.stringify(answer), /example.com|invented/)
})

test('citation-only provider responses are treated as empty answers', async (t) => {
  const { post } = await startServer(t, {
    generate: async () => ({ text: '[experience:backend-apis]' }),
  })
  assert.equal((await post({ messages })).status, 502)
})

test('oversized request bodies return an HTTP 413 response instead of resetting the socket', async (t) => {
  const { post } = await startServer(t)
  const response = await post({ messages: [{ role: 'user', content: 'x'.repeat(21000) }] })
  assert.equal(response.status, 413)
  assert.match((await response.json()).error, /too long/)
})

test('UTF-8 characters split across network chunks reach the guide intact', async (t) => {
  const question = 'São Paulo / 東京'
  let received
  const { url } = await startServer(t, {
    generate: async (history) => {
      received = history[0].content
      return { text: 'Received' }
    },
  })
  const payload = Buffer.from(JSON.stringify({ messages: [{ role: 'user', content: question }] }))
  const split = payload.indexOf(Buffer.from('ã')) + 1
  const status = await new Promise((resolve, reject) => {
    const outgoing = request(
      url,
      { method: 'POST', headers: { 'Content-Type': 'application/json' } },
      (response) => {
        response.resume()
        response.once('end', () => resolve(response.statusCode))
      },
    )
    outgoing.once('error', reject)
    outgoing.write(payload.subarray(0, split))
    delay(10).then(() => outgoing.end(payload.subarray(split)))
  })
  assert.equal(status, 200)
  assert.equal(received, question)
})

test('CORS allows the configured frontend and local proxy but rejects unrelated origins', async (t) => {
  let calls = 0
  const { post, url } = await startServer(t, {
    allowedOrigin: 'https://sharkgrr.github.io/',
    generate: async () => {
      calls++
      return { text: 'Allowed' }
    },
  })
  const allowed = await post({ messages }, { Origin: 'https://sharkgrr.github.io' })
  assert.equal(allowed.status, 200)
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://sharkgrr.github.io')
  assert.equal((await post({ messages }, { Origin: new URL(url).origin })).status, 200)
  assert.equal((await post({ messages }, { Origin: 'https://unrelated.example' })).status, 403)
  assert.equal(calls, 2)
  const preflight = await fetch(url, {
    method: 'OPTIONS',
    headers: { Origin: 'https://sharkgrr.github.io' },
  })
  assert.equal(preflight.status, 204)
  assert.match(preflight.headers.get('access-control-allow-methods'), /POST/)
})

test('unsupported media, methods, routes and an unconfigured guide have explicit status codes', async (t) => {
  const { post, url } = await startServer(t, { configured: false })
  assert.equal((await post({ messages })).status, 503)
  assert.equal((await post({ messages }, { 'Content-Type': 'text/plain' })).status, 415)
  const unsupportedMethod = await fetch(url)
  assert.equal(unsupportedMethod.status, 405)
  assert.equal(unsupportedMethod.headers.get('allow'), 'POST, OPTIONS')
  assert.equal((await fetch(url.replace('/api/chat', '/unknown'))).status, 404)
})

test('provider failures, including provider SyntaxErrors, return 502 rather than blaming the request', async (t) => {
  const { post } = await startServer(t, {
    generate: async () => {
      throw new SyntaxError('Provider parse error')
    },
  })
  const response = await post({ messages })
  assert.equal(response.status, 502)
  assert.doesNotMatch(JSON.stringify(await response.json()), /Provider parse error/)
})

test('generation is cancelled when the request times out', async (t) => {
  let cancelled = false
  const { post } = await startServer(t, {
    requestTimeoutMs: 20,
    generate: async (_, { abortSignal }) => {
      try {
        await delay(1000, null, { signal: abortSignal })
      } catch (error) {
        cancelled = abortSignal.aborted
        throw error
      }
    },
  })
  assert.equal((await post({ messages })).status, 504)
  assert.equal(cancelled, true)
})

test('disconnecting a visitor cancels the provider request', { timeout: 3000 }, async (t) => {
  const started = Promise.withResolvers()
  const cancelled = Promise.withResolvers()
  const { url } = await startServer(t, {
    generate: async (_, { abortSignal }) => {
      started.resolve()
      try {
        await delay(10000, null, { signal: abortSignal })
      } finally {
        cancelled.resolve(abortSignal.aborted)
      }
    },
  })
  const controller = new AbortController()
  const pending = fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
    signal: controller.signal,
  })
  await started.promise
  controller.abort()
  await assert.rejects(pending)
  assert.equal(await cancelled.promise, true)
})
