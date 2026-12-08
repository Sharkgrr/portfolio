import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import Eyebrow from './Eyebrow.jsx'

export default function CaseDetails({ note, ask, open }) {
  const [stage, setStage] = useState(0)
  const [node, setNode] = useState(0)
  const current = note.stages[stage]
  return (
    <details className="caseDetails" open={open || undefined}>
      <summary>
        Explore the work <ArrowDownRight size={16} aria-hidden="true" />
      </summary>
      <div className="caseBody">
        <div className="tags">
          {note.tools.map((tool) => (
            <span key={tool}>{tool}</span>
          ))}
        </div>
        <div className="stageSelector" role="tablist" aria-label={`${note.category} walkthrough`}>
          {note.stages.map((item, index) => (
            <button
              key={item.label}
              id={`${note.id}-stage-${index}`}
              role="tab"
              aria-selected={stage === index}
              aria-controls={`${note.id}-panel`}
              tabIndex={stage === index ? 0 : -1}
              onClick={() => setStage(index)}
              onKeyDown={(event) => {
                if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return
                event.preventDefault()
                const count = note.stages.length
                const next =
                  event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? count - 1
                      : (index + (event.key === 'ArrowRight' ? 1 : count - 1)) % count
                setStage(next)
                document.getElementById(`${note.id}-stage-${next}`)?.focus()
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div
          className="stagePanel"
          id={`${note.id}-panel`}
          role="tabpanel"
          aria-labelledby={`${note.id}-stage-${stage}`}
        >
          <h4>{current.title}</h4>
          <p>{current.text}</p>
          <p className="caseNote">{current.note}</p>
        </div>
        <div className="systemSketch">
          <Eyebrow>Engineering walkthrough / simplified example</Eyebrow>
          <div className="flowNodes">
            {note.flow.map((item, index) => (
              <button key={item.label} aria-pressed={node === index} onClick={() => setNode(index)}>
                {item.label}
              </button>
            ))}
          </div>
          <p aria-live="polite">{note.flow[node].detail}</p>
        </div>
        <button className="plainButton" onClick={() => ask(note.question)}>
          Discuss this with the guide <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </div>
    </details>
  )
}
