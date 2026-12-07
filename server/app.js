import { createServer } from 'node:http'
import { CHAT_TIMEOUT_MS, MAX_REQUEST_BYTES, isValidConversation } from '../shared/chatProtocol.js'
import { parseGuideAnswer } from '../shared/guideSources.js'

class RequestError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function sendJson(response, status, body) {
  if (response.destroyed || response.writableEnded) return
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  response.end(JSON.stringify(body))
}

async function readConversation(request) {
  const chunks = []
  let bytes = 0
  // Keep the socket open on validation failure so the client receives the error response.
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length
    if (bytes > MAX_REQUEST_BYTES) {
      request.resume()
      throw new RequestError(413, 'Conversation is too long.')
    }
    chunks.push(chunk)
  }

  let payload
  try {
    payload = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new RequestError(400, 'Invalid request.')
  }
  if (!isValidConversation(payload?.messages)) throw new RequestError(400, 'Invalid conversation.')
  return payload.messages
}

function isAllowedOrigin(origin, host, allowedOrigin) {
  if (!origin) return true
  try {
    const address = new URL(origin)
    return (
      address.origin === allowedOrigin ||
      (['http:', 'https:'].includes(address.protocol) && address.host === host)
    )
  } catch {
    return false
  }
}

export function createChatServer({
  generate,
  configured = true,
  allowedOrigin,
  requestTimeoutMs = CHAT_TIMEOUT_MS,
}) {
  const frontendOrigin = allowedOrigin ? new URL(allowedOrigin).origin : undefined

  return createServer(async (request, response) => {
    if (request.url !== '/api/chat') return sendJson(response, 404, { error: 'Not found' })
    if (!['POST', 'OPTIONS'].includes(request.method)) {
      response.setHeader('Allow', 'POST, OPTIONS')
      return sendJson(response, 405, { error: 'Method not allowed' })
    }
    const origin = request.headers.origin
    if (!isAllowedOrigin(origin, request.headers.host, frontendOrigin)) {
      return sendJson(response, 403, { error: 'Origin is not allowed.' })
    }
    if (origin) {
      response.setHeader('Access-Control-Allow-Origin', origin)
      response.setHeader('Vary', 'Origin')
      response.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    }
    if (request.method === 'OPTIONS') {
      response.writeHead(204)
      return response.end()
    }
    if (
      request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json'
    ) {
      return sendJson(response, 415, { error: 'Content-Type must be application/json.' })
    }
    if (!configured) {
      return sendJson(response, 503, {
        error: 'AI guide is not configured. Explore the curated notes below instead.',
      })
    }

    let messages
    try {
      messages = await readConversation(request)
    } catch (error) {
      return sendJson(response, error instanceof RequestError ? error.status : 400, {
        error: error instanceof RequestError ? error.message : 'Invalid request.',
      })
    }

    const disconnect = new AbortController()
    const onClose = () => {
      if (!response.writableEnded) disconnect.abort()
    }
    response.once('close', onClose)
    const abortSignal = AbortSignal.any([disconnect.signal, AbortSignal.timeout(requestTimeoutMs)])
    try {
      const result = await generate(messages, { abortSignal })
      if (typeof result?.text !== 'string' || !result.text.trim()) throw new Error('Empty response')
      const answer = parseGuideAnswer(result.text)
      if (!answer.text) throw new Error('Empty response')
      sendJson(response, 200, answer)
    } catch {
      const status = abortSignal.reason?.name === 'TimeoutError' ? 504 : 502
      sendJson(response, status, {
        error: 'The AI guide is unavailable. You can still explore the curated notes.',
      })
    } finally {
      response.off('close', onClose)
    }
  })
}
