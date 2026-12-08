import {
  ArrowUpRight,
  Award,
  BookOpen,
  CodeXml,
  Download,
  House,
  Orbit,
  UserRound,
} from 'lucide-react'
import { portraitUrl, resumeUrl } from '../portfolioAssets.js'
import { getRouteTitle, navigationSections } from '../routes.js'
import Eyebrow from './Eyebrow.jsx'
import LinkedIn from './LinkedIn.jsx'

const icons = {
  overview: House,
  work: CodeXml,
  about: UserRound,
  recognition: Award,
  learning: BookOpen,
}
const sections = navigationSections.map((section) => ({ ...section, icon: icons[section.id] }))

export function Sidebar({ route }) {
  return (
    <aside className="sidebar">
      <div className="sidebarUpper">
        <a className="sidebarIdentity" href="#overview" aria-label="Raphaela Oliveira, overview">
          <img src={portraitUrl} alt="" width="48" height="48" />
          <span>
            RAPHAELA
            <br />
            OLIVEIRA
          </span>
        </a>
        <nav className="sideNav" aria-label="Portfolio sections">
          <Eyebrow>Explore</Eyebrow>
          {sections.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#${id}`} aria-current={route === id ? 'page' : undefined}>
              <Icon size={21} aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </div>
      <div className="sidebarContact">
        <Eyebrow>Let’s connect</Eyebrow>
        <LinkedIn>
          LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
        </LinkedIn>
        <a href={resumeUrl} download="Raphaela-Oliveira-Resume.pdf">
          <Download size={15} aria-hidden="true" /> Résumé
        </a>
      </div>
    </aside>
  )
}

export function PageHeader({ route }) {
  const index = sections.findIndex((section) => section.id === route)
  const title = getRouteTitle(route)
  return (
    <header className="pageHeader">
      <a href="#overview" className="wordmark">
        <Orbit size={27} aria-hidden="true" />
        <span>RAPHAELA OLIVEIRA</span>
      </a>
      <Eyebrow>
        {index >= 0 ? `0${index + 1} / ` : ''}
        {title}
      </Eyebrow>
    </header>
  )
}

export function Footer({ openGuide }) {
  return (
    <footer className="contactFooter">
      <Eyebrow>Let’s connect / software engineering</Eyebrow>
      <LinkedIn className="contactHeadline">
        <span>Let’s build what’s next.</span>
        <ArrowUpRight size={40} aria-hidden="true" />
      </LinkedIn>
      <div className="footerMeta">
        <span>Raphaela Oliveira / Melbourne, FL</span>
        <div>
          <button className="footerChat" onClick={openGuide}>
            Ask the guide <ArrowUpRight size={13} />
          </button>
          <a href={resumeUrl} download="Raphaela-Oliveira-Resume.pdf">
            Résumé <Download size={13} />
          </a>
          <LinkedIn>
            LinkedIn <ArrowUpRight size={13} />
          </LinkedIn>
        </div>
      </div>
    </footer>
  )
}
