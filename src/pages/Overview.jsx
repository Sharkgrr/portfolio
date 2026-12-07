import {
  ArrowDownRight,
  ArrowRight,
  CodeXml,
  GitBranch,
  PanelsTopLeft,
  Rocket,
  Server,
} from 'lucide-react'
import { portraitUrl } from '../portfolioAssets.js'
import Eyebrow from '../components/Eyebrow.jsx'

const deliveryStages = [
  { icon: Server, title: 'Infrastructure', tools: 'Terraform · AWS' },
  { icon: GitBranch, title: 'CI/CD', tools: 'Build · Test · Deploy' },
  { icon: CodeXml, title: 'Backend', tools: 'Java · Kotlin' },
  { icon: PanelsTopLeft, title: 'Interface', tools: 'React' },
  { icon: Rocket, title: 'Production', tools: 'Deploy · Monitor' },
]
function DeliveryFlow() {
  return (
    <section className="deliveryFlow" aria-label="End-to-end software delivery">
      <ol>
        {deliveryStages.map(({ icon: Icon, title, tools }, index) => (
          <li key={title}>
            <div className="deliveryStage">
              <Icon size={38} aria-hidden="true" />
              <h2>{title}</h2>
              <span>{tools}</span>
            </div>
            {index < deliveryStages.length - 1 && (
              <ArrowRight className="deliveryArrow" size={22} aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
export default function Overview() {
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <img
          className="heroPortrait"
          src={portraitUrl}
          alt="Raphaela Oliveira during a trip, wearing a cap and hoodie"
          fetchPriority="high"
        />
        <div className="heroShade" aria-hidden="true" />
        <div className="heroCopy">
          <Eyebrow>Software engineer / backend & cloud</Eyebrow>
          <h1 id="home-title">
            Hi, I’m Raphaela.
            <br />
            APIs. Cloud. Delivery.
          </h1>
          <p>
            Software engineer at Blue Origin.
            <br />
            Java, Kotlin and Spring Boot — from APIs to production.
          </p>
          <a className="button primary" href="#work">
            Explore backend work <ArrowDownRight size={20} aria-hidden="true" />
          </a>
        </div>
        <div className="heroMeta">
          <Eyebrow>5+ years in software / Melbourne, FL</Eyebrow>
          <Eyebrow>Banking → Aerospace</Eyebrow>
        </div>
      </section>
      <DeliveryFlow />
    </>
  )
}
