import { useEffect, useState } from 'react'
import { FOOD_FACTS } from '../data/foodFacts'

const HOLD_MS = 5000

export default function FoodFactsSlideshow() {
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState('in') // in | hold | out
  const total = FOOD_FACTS.length
  const fact = FOOD_FACTS[index]

  useEffect(() => {
    setPhase('in')
    const enter = window.setTimeout(() => setPhase('hold'), 480)
    const leave = window.setTimeout(() => setPhase('out'), HOLD_MS - 480)
    const next = window.setTimeout(() => {
      setIndex((i) => (i + 1) % total)
    }, HOLD_MS)
    return () => {
      window.clearTimeout(enter)
      window.clearTimeout(leave)
      window.clearTimeout(next)
    }
  }, [index, total])

  return (
    <section className="login-facts" aria-label="Food facts slideshow">
      <div className="login-facts-stage">
        <article
          key={fact.id}
          className={`login-fact-slide is-${phase}`}
          style={{
            '--fact-hue': fact.hue,
            '--fact-tint': fact.tint,
          }}
        >
          <span className="login-fact-blob b1" aria-hidden="true" />
          <span className="login-fact-blob b2" aria-hidden="true" />
          <span className="login-fact-float" aria-hidden="true">
            {fact.emoji}
          </span>
          <span className="login-fact-float login-fact-float-b" aria-hidden="true">
            {fact.emoji}
          </span>
          <div className="login-fact-copy">
            <p className="login-fact-kicker">
              Fact {index + 1} / {total}
            </p>
            <h3>{fact.food}</h3>
            <p>{fact.fact}</p>
          </div>
        </article>
      </div>
      <div className="login-fact-dots" aria-hidden="true">
        {FOOD_FACTS.map((f, i) => (
          <button
            key={f.id}
            type="button"
            className={i === index ? 'active' : ''}
            onClick={() => setIndex(i)}
            tabIndex={-1}
          />
        ))}
      </div>
    </section>
  )
}
