import { createChatServer } from './app.js'
import { answerLocally } from '../shared/localGuide.js'

// Optional compatibility endpoint. The browser guide runs locally without it.
const server = createChatServer({
  generate: async (messages) => {
    const answer = answerLocally(messages)
    return { text: answer.text + answer.sourceIds.map((id) => ' [experience:' + id + ']').join('') }
  },
  allowedOrigin: process.env.ALLOWED_ORIGIN,
})
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 4111)
server.listen(port, host, () => console.log('Local portfolio guide listening on port ' + port))
