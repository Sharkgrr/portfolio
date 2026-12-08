import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CodeXml,
  Compass,
  Gamepad2,
  GraduationCap,
  Layers,
  Rocket,
  Sprout,
} from 'lucide-react'
import { portraitUrl } from '../portfolioAssets.js'
import Eyebrow from '../components/Eyebrow.jsx'
import LinkedIn from '../components/LinkedIn.jsx'

const career = [
  {
    year: '2020',
    icon: Sprout,
    date: 'Mar 2020 — Sep 2021',
    title: 'Software Engineer Intern',
    company: 'Itaú Unibanco · Brazil',
  },
  {
    year: '2021',
    icon: CodeXml,
    date: 'Sep 2021 — Sep 2024',
    title: 'Junior Software Engineer',
    company: 'Itaú Unibanco · Brazil',
  },
  {
    year: '2024',
    icon: Layers,
    date: 'Oct 2024 — Feb 2025',
    title: 'Mid-Level Software Engineer',
    company: 'Itaú Unibanco · Brazil',
  },
  {
    year: '2025',
    icon: Rocket,
    date: 'Aug 2025 — Present',
    title: 'Software Engineer I',
    company: 'Blue Origin · Florida',
    current: true,
  },
]
function CareerTimeline() {
  return (
    <section className="career sectionPad" aria-labelledby="career-title">
      <Eyebrow>Experience / the path so far</Eyebrow>
      <h2 id="career-title">From banking to aerospace.</h2>
      <ol className="careerTimeline">
        {career.map(({ year, icon: Icon, date, title, company, current }, index) => (
          <li className={current ? 'currentRole' : ''} key={year}>
            <div className="milestoneYear">
              <Icon size={28} aria-hidden="true" />
              <strong>{year}</strong>
            </div>
            <span className="careerDate">{date}</span>
            <h3>{title}</h3>
            <p>{company}</p>
            {index < career.length - 1 && (
              <ArrowRight className="careerArrow" size={24} aria-hidden="true" />
            )}
            {current && <span className="srOnly">Current position</span>}
          </li>
        ))}
      </ol>
      <div className="education">
        <GraduationCap size={32} aria-hidden="true" />
        <span className="educationYear">2022</span>
        <h3>B.S. Computer Science</h3>
        <p>Universidade São Judas Tadeu · Brazil</p>
      </div>
    </section>
  )
}
export default function About() {
  return (
    <>
      <section className="aboutIntro sectionPad" aria-labelledby="about-title">
        <figure>
          <img
            src={portraitUrl}
            alt="Raphaela Oliveira, the person behind the code"
            width="420"
            height="430"
            loading="lazy"
          />
          <figcaption>Raphaela Oliveira / the person behind the code</figcaption>
        </figure>
        <div>
          <Eyebrow>Career / banking to aerospace</Eyebrow>
          <h1 id="about-title">
            One engineer.
            <br />A backend foundation.
          </h1>
          <p>
            Software engineer at Blue Origin.
            <br />
            5+ years across banking and aerospace.
            <br />
            Java and Kotlin APIs, production support, and cloud delivery.
          </p>
          <LinkedIn className="textLink">
            Connect on LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
          </LinkedIn>
        </div>
      </section>
      <section className="interests" aria-label="Interests beyond engineering">
        <Eyebrow>Beyond code</Eyebrow>
        {[
          [Gamepad2, 'FPS games', 'One more round.'],
          [BookOpen, 'Manga', 'One more chapter.'],
          [Compass, 'Travel', 'One more place to explore.'],
        ].map(([Icon, title, caption]) => (
          <div className="interest" key={title}>
            <Icon size={26} aria-hidden="true" />
            <div>
              <h2>{title}</h2>
              <p>{caption}</p>
            </div>
          </div>
        ))}
      </section>
      <CareerTimeline />
    </>
  )
}
