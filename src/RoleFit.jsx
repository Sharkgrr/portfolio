import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Square } from 'lucide-react'
import {
  ThreadPrimitive,
  ComposerPrimitive,
  MessagePrimitive,
  useAui,
  useAuiState,
  AssistantRuntimeProvider,
  useLocalRuntime,
} from '@assistant-ui/react'
import { portfolioChatAdapter } from './chatAdapter.js'
import { resolveSources } from '../shared/guideSources.js'
import JobFitForm from './components/JobFitForm.jsx'

const OpenWorkContext = createContext(null)

function GuideMessage() {
  const isUser = useAuiState((state) => state.message.role === 'user')
  const custom = useAuiState((state) => state.message.metadata?.custom)
  const openWork = useContext(OpenWorkContext)
  const sources = resolveSources(custom?.sources?.map?.((source) => source?.id))
  return (
    <MessagePrimitive.Root className={`guideMessage ${isUser ? 'visitorMessage' : 'noteMessage'}`}>
      <span className="eyebrow">
        {isUser
          ? 'Your question'
          : custom?.local
            ? 'Portfolio notes / local search'
            : 'Portfolio guide'}
      </span>
      <div className="messageText">
        <MessagePrimitive.Content />
      </div>
      {!isUser && sources.length > 0 && (
        <div className="guideSources" aria-label="Related experience">
          <span className="eyebrow">Related documented experience</span>
          {sources.map((source) => (
            <button key={source.id} className="guideSource" onClick={() => openWork(source.caseId)}>
              <strong>{source.source}</strong>
              <span>{source.summary}</span>
              <span className="textLink">Explore this work →</span>
            </button>
          ))}
        </div>
      )}
      <MessagePrimitive.Error>
        <p role="alert">This response was interrupted. Please try your question again.</p>
      </MessagePrimitive.Error>
    </MessagePrimitive.Root>
  )
}

function Guide({ question }) {
  const [mode, setMode] = useState('chat')
  const [conversation, setConversation] = useState(0)
  const aui = useAui()
  const thread = aui.thread()
  const isRunning = useAuiState((state) => state.thread.isRunning)
  const isEmpty = useAuiState((state) => state.thread.isEmpty)
  const lastQuestion = useRef(null)
  const scrollArea = useRef(null)
  const followLatest = useRef(true)
  const messageCount = useAuiState((state) => state.thread.messages.length)
  useEffect(() => {
    if (mode === 'chat' && followLatest.current && scrollArea.current) {
      scrollArea.current.scrollTop = scrollArea.current.scrollHeight
    }
  }, [messageCount, isRunning, mode])
  useEffect(() => {
    if (mode === 'job' && scrollArea.current) scrollArea.current.scrollTop = 0
  }, [mode])
  useEffect(() => {
    if (!question || lastQuestion.current === question.id) return
    lastQuestion.current = question.id
    setMode('chat')
    followLatest.current = true
    aui.thread().cancelRun()
    aui.thread().append({ role: 'user', content: [{ type: 'text', text: question.text }] })
  }, [aui, question])
  return (
    <div className="guidePage">
      <ThreadPrimitive.Root className="guideThread">
        <div className="guideModes" role="group" aria-label="Guide mode">
          <button aria-pressed={mode === 'chat'} onClick={() => setMode('chat')}>
            Ask about experience
          </button>
          <button aria-pressed={mode === 'job'} onClick={() => setMode('job')}>
            Compare a job
          </button>
        </div>
        <div
          className="guideScroll"
          ref={scrollArea}
          onScroll={(event) => {
            const area = event.currentTarget
            followLatest.current = area.scrollHeight - area.scrollTop - area.clientHeight < 80
          }}
        >
          <div hidden={mode !== 'job'}>
            <JobFitForm
              key={conversation}
              disabled={isRunning}
              onSend={(text) => {
                followLatest.current = true
                setMode('chat')
                thread.append({ role: 'user', content: [{ type: 'text', text }] })
              }}
            />
          </div>
          <div hidden={mode !== 'chat'}>
            {isEmpty && (
              <div className="guideStarters">
                <p>
                  Hi! Explore my backend experience, production support and cloud delivery. What
                  would you like to know?
                </p>
                {[
                  'What Java and Kotlin APIs has Raphaela worked on?',
                  'What experience does Raphaela have investigating production issues?',
                  'How has Raphaela used Terraform and CI/CD?',
                ].map((prompt) => (
                  <button
                    className="textChoice"
                    key={prompt}
                    onClick={() =>
                      thread.append({ role: 'user', content: [{ type: 'text', text: prompt }] })
                    }
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
            <div
              className="guideMessages"
              role="log"
              aria-label="Conversation with the portfolio guide"
              aria-live="polite"
            >
              <ThreadPrimitive.Messages
                components={{ UserMessage: GuideMessage, AssistantMessage: GuideMessage }}
              />
            </div>
            {isRunning && (
              <p className="guideStatus" role="status">
                Searching my portfolio notes…
              </p>
            )}
            {!isEmpty && (
              <button
                className="plainButton"
                onClick={() => {
                  thread.cancelRun()
                  thread.reset()
                  setConversation((value) => value + 1)
                  followLatest.current = true
                }}
              >
                Start a new conversation
              </button>
            )}
          </div>
        </div>
        <ComposerPrimitive.Root className="guideComposer" hidden={mode !== 'chat'}>
          <label className="eyebrow" htmlFor="guide-question">
            What would you like to explore?
          </label>
          <ComposerPrimitive.Input
            id="guide-question"
            placeholder="Ask a question about my work…"
            rows={2}
            maxLength={1000}
            submitOnEnter
          />
          <div className="composerActions">
            <span>Enter to send · Shift + Enter for a new line</span>
            {isRunning ? (
              <ComposerPrimitive.Cancel className="button secondary">
                <Square size={14} /> Stop
              </ComposerPrimitive.Cancel>
            ) : (
              <ComposerPrimitive.Send className="button primary">Send</ComposerPrimitive.Send>
            )}
          </div>
        </ComposerPrimitive.Root>
      </ThreadPrimitive.Root>
      <p className="smallPrint">
        Searches the portfolio text on your device. No AI service receives your questions. Missing
        evidence means undocumented experience, not a missing skill.
      </p>
    </div>
  )
}

export default function RoleFit({ question, openWork }) {
  const runtime = useLocalRuntime(portfolioChatAdapter)
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <OpenWorkContext.Provider value={openWork}>
        <Guide question={question} />
      </OpenWorkContext.Provider>
    </AssistantRuntimeProvider>
  )
}
