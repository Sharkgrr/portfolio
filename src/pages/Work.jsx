import { ArrowUpRight, CodeXml } from 'lucide-react'
import { workNotes } from '../portfolioContent.js'
import CaseDetails from '../components/CaseDetails.jsx'
import Eyebrow from '../components/Eyebrow.jsx'

export default function Work({ ask, selectedCase }) {
  const note = (id) => workNotes.find((item) => item.id === id)
  return (
    <section className="workPage sectionPad" aria-labelledby="work-title">
      <div className="sectionHeading">
        <h1 id="work-title">Backend engineering in practice.</h1>
        <Eyebrow>Selected experience / 01—03</Eyebrow>
      </div>
      <div className="workGrid">
        <article className="workCard backend">
          <div className="caseMeta">
            <Eyebrow>01 / Itaú Unibanco</Eyebrow>
            <Eyebrow>Backend engineering</Eyebrow>
          </div>
          <div className="workVisual languageVisual">
            <CodeXml size={70} aria-hidden="true" />
            <strong>Java + Kotlin</strong>
          </div>
          <h2>APIs people rely on.</h2>
          <p>Insurance quotes. Financing. Secure access.</p>
          <CaseDetails note={note('apis')} ask={ask} open={selectedCase === 'apis'} />
        </article>
        <article className="workCard procurement">
          <div className="caseMeta">
            <Eyebrow>02 / Blue Origin</Eyebrow>
            <Eyebrow>Procurement automation</Eyebrow>
          </div>
          <div className="workVisual">
            <strong className="metric">~3 days → hours</strong>
            <Eyebrow>Overall processing time</Eyebrow>
          </div>
          <h2>Spreadsheets → shared portal.</h2>
          <p>Supplier registration for 30+ commodity managers.</p>
          <CaseDetails note={note('interfaces')} ask={ask} open={selectedCase === 'interfaces'} />
        </article>
      </div>
      <article className="deliveryCard">
        <div className="deliveryCardCopy">
          <Eyebrow>03 / Blue Origin / cloud & delivery</Eyebrow>
          <h2>Build once. Deploy repeatably.</h2>
          <p>
            Terraform + AWS ECS/Fargate + CI/CD.
            <br />
            Adopted and extended by 3 engineering teams.
          </p>
          <CaseDetails note={note('delivery')} ask={ask} open={selectedCase === 'delivery'} />
        </div>
        <div className="deploymentMetric">
          <strong className="metric">~5 min</strong>
          <Eyebrow>Dev deployments</Eyebrow>
        </div>
      </article>
      <div className="workFootnote">
        <Eyebrow>Selected work / banking → aerospace</Eyebrow>
        <div>
          <a href="#skills">
            Explore my toolkit <ArrowUpRight size={14} />
          </a>
          <a href="#challenge">
            Think through a challenge <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </section>
  )
}
