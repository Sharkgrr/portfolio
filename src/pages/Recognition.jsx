import { Award, Medal } from 'lucide-react'
import Eyebrow from '../components/Eyebrow.jsx'

export default function Recognition() {
  return (
    <section className="recognitionPage sectionPad" aria-labelledby="recognition-title">
      <Eyebrow>Recognition / work that made a difference</Eyebrow>
      <h1 id="recognition-title">Recognized for the execution.</h1>
      <div className="awardGrid">
        <article>
          <Eyebrow>Blue Origin / February 2026</Eyebrow>
          <Award size={64} className="awardIcon" aria-hidden="true" />
          <h2>Golden Rivet Award</h2>
          <h3>Best Technical Execution</h3>
          <p>
            Co-developed DRILL, a GenAI solution that extracts data from engineering drawings. Our
            team received the Golden Rivet Award for Best Technical Execution.
          </p>
          <p>
            The team’s code was later reused in production by another engineering team — taking the
            work beyond the prototype.
          </p>
        </article>
        <article>
          <Eyebrow>Itaú Unibanco / April 2024</Eyebrow>
          <Medal size={64} className="awardIcon" aria-hidden="true" />
          <h2>Merit Bonus</h2>
          <h3>Insurance & backend engineering</h3>
          <p>
            Recognized for contributions to an auto insurance service, including backend and
            simulation workflows.
          </p>
          <p>This work connected API development with a simpler insurance simulation experience.</p>
        </article>
      </div>
    </section>
  )
}
