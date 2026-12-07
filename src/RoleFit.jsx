import { createContext, useContext, useEffect, useRef } from 'react'
import { Compass, Square } from 'lucide-react'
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
          : custom?.curated
            ? 'Curated notes / AI offline'
            : 'Portfolio guide'}
      </span>
      <div className="messageText">
        <MessagePrimitive.Content />
      </div>
      {!isUser && sources.length > 0 && (
        <div className="guideSources" aria-label="Related experience">
          <span className="eyebrow">
            {custom?.curated ? 'Explore these notes' : 'Experience cited by the guide'}
          </span>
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
  const aui = useAui()
  const thread = aui.thread()
  const isRunning = useAuiState((state) => state.thread.isRunning)
  const isEmpty = useAuiState((state) => state.thread.isEmpty)
  const lastQuestion = useRef(null)
  useEffect(() => {
    if (!question || lastQuestion.current === question.id) return
    lastQuestion.current = question.id
    aui.thread().cancelRun()
    aui.thread().append({ role: 'user', content: [{ type: 'text', text: question.text }] })
  }, [aui, question])
  return (
    <section className="guidePage" aria-labelledby="guide-title">
      <div className="pageHeading">
        <span className="eyebrow">
          <Compass size={16} /> A conversation with context
        </span>
        <h1 id="guide-title">Explore the experience behind the code.</h1>
        <p>
          Ask about my APIs, production support or cloud delivery. Follow the references to explore
          the work behind an answer.
        </p>
      </div>
      <ThreadPrimitive.Root className="guideThread">
        {isEmpty && (
          <div className="guideStarters">
            {[
              'What Java and Kotlin APIs has Raphaela worked on?',
              'What experience does Raphaela have investigating production issues?',
              'How has Raphaela used Terraform and CI/CD?',
              'Which parts of her backend experience would be useful to discuss in an interview?',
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
            Connecting your question to my work…
          </p>
        )}
        <ComposerPrimitive.Root className="guideComposer">
          <label className="eyebrow" htmlFor="guide-question">
            What would you like to explore?
          </label>
          <ComposerPrimitive.Input
            id="guide-question"
            placeholder="Ask a question about my work…"
            rows={3}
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
              <ComposerPrimitive.Send className="button primary">
                Ask the guide
              </ComposerPrimitive.Send>
            )}
          </div>
        </ComposerPrimitive.Root>
        {!isEmpty && (
          <button
            className="plainButton"
            onClick={() => {
              thread.cancelRun()
              thread.reset()
            }}
          >
            Start a new conversation
          </button>
        )}
      </ThreadPrimitive.Root>
      <p className="smallPrint">
        AI guide powered by Mastra. Responses may contain mistakes. Questions are sent to the AI
        provider. Curated notes are available when the guide is offline. Missing information means
        it is not documented here, not that I lack the skill.
      </p>
    </section>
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
