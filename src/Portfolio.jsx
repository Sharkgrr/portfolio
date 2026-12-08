import { useEffect, useState } from 'react'
import ChatWidget from './components/ChatWidget.jsx'
import { getRouteTitle, resolveRoute } from './routes.js'
import { Footer, PageHeader, Sidebar } from './components/Navigation.jsx'
import Overview from './pages/Overview.jsx'
import Work from './pages/Work.jsx'
import About from './pages/About.jsx'
import Recognition from './pages/Recognition.jsx'
import Learning from './pages/Learning.jsx'
import Challenge from './pages/Challenge.jsx'
import Toolkit from './pages/Toolkit.jsx'

const readRoute = () => resolveRoute(window.location.hash)

export default function Portfolio({ monitoring }) {
  const [route, setRoute] = useState(readRoute)
  const [guideOpened, setGuideOpened] = useState(() => window.location.hash === '#role-fit')
  const [guideQuestion, setGuideQuestion] = useState(null)
  const [selectedCase, setSelectedCase] = useState(null)
  useEffect(() => {
    const syncRoute = () => {
      if (window.location.hash === '#role-fit') {
        setGuideOpened(true)
        window.history.replaceState(null, '', `#${route}`)
        return
      }
      setRoute(readRoute())
    }
    if (window.location.hash === '#role-fit') syncRoute()
    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [route])
  useEffect(() => {
    monitoring.recordPageView(route)
    const title = getRouteTitle(route)
    document.title = `${title} — Raphaela Oliveira | Software Engineer`
    document.getElementById('content')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [route, monitoring])
  function ask(text) {
    setGuideQuestion({ id: crypto.randomUUID(), text })
    setGuideOpened(true)
  }
  function openWork(id) {
    setGuideOpened(false)
    setSelectedCase(id)
    window.location.hash = 'work'
  }
  const pages = {
    overview: <Overview />,
    work: <Work ask={ask} selectedCase={selectedCase} />,
    about: <About />,
    recognition: <Recognition />,
    learning: <Learning />,
    challenge: <Challenge ask={ask} />,
    skills: <Toolkit openWork={openWork} />,
  }
  return (
    <div className="portfolio">
      <a
        className="skipLink"
        href="#content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        Skip to content
      </a>
      <Sidebar route={route} />
      <div className="pageShell" data-page={route}>
        <PageHeader route={route} />
        <main id="content" tabIndex={-1}>
          {pages[route]}
        </main>
        <Footer openGuide={() => setGuideOpened(true)} />
      </div>
      <ChatWidget
        open={guideOpened}
        setOpen={setGuideOpened}
        question={guideQuestion}
        openWork={openWork}
      />
    </div>
  )
}
