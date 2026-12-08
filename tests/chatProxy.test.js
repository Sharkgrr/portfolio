import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer as createViteServer } from 'vite'
import { createChatServer } from '../server/app.js'
import config from '../vite.config.js'

test('Vite forwards same-origin chat requests and still rejects unrelated origins', async (t) => {
  const api = createChatServer({ generate: async () => ({ text: 'Proxy works.' }) })
  await new Promise((resolve) => api.listen(0, '127.0.0.1', resolve))
  t.after(
    () =>
      new Promise((resolve) => {
        api.closeAllConnections()
        api.close(resolve)
      }),
  )
  // Both development and preview use the same proxy configuration.
  assert.deepEqual(config.server.proxy, config.preview.proxy)
  const vite = await createViteServer({
    configFile: false,
    logLevel: 'silent',
    server: {
      host: '127.0.0.1',
      port: 0,
      hmr: false,
      proxy: {
        '/api': {
          ...config.server.proxy['/api'],
          target: `http://127.0.0.1:${api.address().port}`,
        },
      },
    },
  })
  t.after(() => vite.close())
  await vite.listen()
  const origin = `http://127.0.0.1:${vite.httpServer.address().port}`
  const send = (requestOrigin) =>
    fetch(`${origin}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: requestOrigin },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Java experience?' }] }),
    })
  const response = await send(origin)
  assert.equal(response.status, 200)
  assert.equal((await response.json()).text, 'Proxy works.')
  assert.equal((await send('https://unrelated.example')).status, 403)
})
