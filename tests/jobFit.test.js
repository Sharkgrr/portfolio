import test from 'node:test'
import assert from 'node:assert/strict'
import { buildJobQuestion, MAX_JOB_LENGTH } from '../shared/jobFit.js'
import {
  isValidConversation,
  MAX_REQUEST_BYTES,
  conversationByteLength,
} from '../shared/chatProtocol.js'
import { extractPdfText, MAX_PDF_BYTES } from '../src/pdfText.js'
import { buildChatHistory } from '../src/chatAdapter.js'
import { answerLocally } from '../shared/localGuide.js'

test('job text fits transport without silent truncation, including Unicode', () => {
  const text = buildJobQuestion('東'.repeat(MAX_JOB_LENGTH))
  const history = buildChatHistory([{ role: 'user', content: [{ type: 'text', text }] }])
  assert.equal(history[0].content, text)
  assert.ok(isValidConversation(history))
  assert.ok(conversationByteLength(history) <= MAX_REQUEST_BYTES)
  assert.throws(() => buildJobQuestion(' '), /Paste/)
  assert.throws(() => buildJobQuestion('a'.repeat(MAX_JOB_LENGTH + 1)), /shorten/)
})
test('job comparisons distinguish documented terms from requirements to confirm', () => {
  const answer = answerLocally([{ role: 'user', content: buildJobQuestion('Java and Kubernetes') }])
  assert.match(answer.text, /Mentioned and documented technologies\nJava/)
  assert.match(answer.text, /Requirements to confirm\n• Java and Kubernetes/)
  assert.deepEqual(answer.sourceIds, ['backend-apis'])
})
const file = { name: 'job.pdf', size: 100, arrayBuffer: async () => new ArrayBuffer(10) }
function pdfStub({ pages = 1, items = [{ str: 'Java engineer', hasEOL: true }], error } = {}) {
  let destroyed = false
  return {
    destroyed: () => destroyed,
    load: async () => ({
      getDocument: () => ({
        promise: error
          ? Promise.reject(error)
          : Promise.resolve({
              numPages: pages,
              getPage: async () => ({ getTextContent: async () => ({ items }) }),
            }),
        destroy: async () => {
          destroyed = true
        },
      }),
    }),
  }
}
test('PDF extraction keeps page breaks and frees its worker', async () => {
  const stub = pdfStub({ pages: 2 })
  assert.match(await extractPdfText(file, stub.load), /Java engineer\n\n\nJava engineer/)
  assert.ok(stub.destroyed())
})
test('invalid files are rejected before loading the PDF library', async () => {
  const load = () => {
    throw new Error('Must not load')
  }
  await assert.rejects(extractPdfText({ ...file, name: 'job.exe' }, load), /Choose a PDF/)
  await assert.rejects(extractPdfText({ ...file, size: MAX_PDF_BYTES + 1 }, load), /5 MB/)
})
test('scanned, oversized, protected and corrupt documents fail with cleanup', async () => {
  for (const [options, expected] of [
    [{ items: [] }, /No readable text/],
    [{ pages: 16 }, /15 pages/],
    [{ items: [{ str: 'x'.repeat(30_001) }] }, /too much text/],
    [{ error: { name: 'PasswordException' } }, /password protected/],
    [{ error: { name: 'InvalidPDFException' } }, /could not be read/],
  ]) {
    const stub = pdfStub(options)
    await assert.rejects(extractPdfText(file, stub.load), expected)
    assert.ok(stub.destroyed())
  }
})
