import { useState } from 'react'
import { challenges } from '../portfolioContent.js'
import Eyebrow from '../components/Eyebrow.jsx'

export default function Challenge({ ask }) {
  const [selected, setSelected] = useState(0)
  const [choice, setChoice] = useState(null)
  const challenge = challenges[selected]
  return (
    <section className="explorerPage sectionPad">
      <Eyebrow>Think it through with me</Eyebrow>
      <h1>Where would you start?</h1>
      <p className="sectionIntro">
        A short engineering thought experiment. Choose a first move and explore what it tells you.
      </p>
      <div className="segmented">
        {challenges.map((item, index) => (
          <button
            key={item.id}
            aria-pressed={selected === index}
            onClick={() => {
              setSelected(index)
              setChoice(null)
            }}
          >
            {index === 0 ? 'An API under pressure' : 'A workflow to simplify'}
          </button>
        ))}
      </div>
      <article className="challengeCard">
        <Eyebrow>Illustrative scenario</Eyebrow>
        <h2>{challenge.title}</h2>
        <p>{challenge.situation}</p>
        <div className="challengeChoices">
          {challenge.options.map((option, index) => (
            <button
              key={option.label}
              aria-pressed={choice === index}
              onClick={() => setChoice(index)}
            >
              {option.label}
            </button>
          ))}
        </div>
        {choice !== null && (
          <div className="challengeResponse" aria-live="polite">
            <p>{challenge.options[choice].response}</p>
            <p>{challenge.connection}</p>
            <button className="button primary" onClick={() => ask(challenge.prompt)}>
              Keep exploring with the guide
            </button>
          </div>
        )}
      </article>
    </section>
  )
}
