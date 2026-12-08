import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { MessageCircle, X } from 'lucide-react'

const RoleFit = lazy(() => import('../RoleFit.jsx'))

export default function ChatWidget({ open, setOpen, question, openWork }) {
  const [loaded, setLoaded] = useState(open)
  const launcher = useRef(null)
  const closeButton = useRef(null)
  useEffect(() => {
    if (open) {
      setLoaded(true)
      closeButton.current?.focus({ preventScroll: true })
    }
  }, [open])
  function close() {
    setOpen(false)
    launcher.current?.focus({ preventScroll: true })
  }
  return (
    <aside className="chatWidget" aria-label="Portfolio chat">
      <div
        id="portfolio-chat"
        className="chatPanel"
        role="dialog"
        aria-labelledby="chat-title"
        hidden={!open}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            close()
          }
        }}
      >
        <header className="chatHeader">
          <MessageCircle size={22} aria-hidden="true" />
          <div>
            <h2 id="chat-title">Ask about my work</h2>
            <span>Experience & job compatibility</span>
          </div>
          <button
            ref={closeButton}
            className="chatClose"
            aria-label="Minimize chat"
            onClick={close}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        {(loaded || open) && (
          <Suspense
            fallback={
              <p className="chatLoading" role="status">
                Opening the guide…
              </p>
            }
          >
            <RoleFit question={question} openWork={openWork} />
          </Suspense>
        )}
      </div>
      <button
        ref={launcher}
        className="chatLauncher"
        aria-label={open ? 'Minimize chat' : 'Open portfolio chat'}
        aria-expanded={open}
        aria-controls="portfolio-chat"
        aria-haspopup="dialog"
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <X size={23} aria-hidden="true" /> : <MessageCircle size={23} aria-hidden="true" />}
        <span>{open ? 'Minimize' : 'Let’s chat'}</span>
      </button>
    </aside>
  )
}
