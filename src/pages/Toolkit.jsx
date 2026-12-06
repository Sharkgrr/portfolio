import { useState } from 'react'
import { CodeXml } from 'lucide-react'
import { toolkit } from '../portfolioContent.js'
import Eyebrow from '../components/Eyebrow.jsx'

export default function Toolkit({ openWork }) {
  const [selected, setSelected] = useState(0)
  const tool = toolkit[selected]
  return (
    <section className="explorerPage sectionPad">
      <Eyebrow>Tools, with context</Eyebrow>
      <h1>What I reach for.</h1>
      <p className="sectionIntro">Select a tool to see how it connects to my experience.</p>
      <div className="toolkitExplorer">
        <div className="toolChoices">
          {toolkit.map((item, index) => (
            <button
              key={item.name}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              <Eyebrow>{item.group}</Eyebrow>
              {item.name}
            </button>
          ))}
        </div>
        <article className="toolDetail">
          <CodeXml size={36} />
          <Eyebrow>{tool.group}</Eyebrow>
          <h2>{tool.name}</h2>
          <p>{tool.text}</p>
          <button className="button primary" onClick={() => openWork(tool.caseId)}>
            Explore the connected work
          </button>
        </article>
      </div>
      <p className="sectionIntro">
        Also in my toolkit: AWS · Databricks · Postman · Insomnia · Datadog · Automated tests
      </p>
    </section>
  )
}
