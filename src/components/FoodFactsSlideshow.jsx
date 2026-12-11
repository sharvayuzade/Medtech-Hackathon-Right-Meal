import { useEffect, useState } from 'react'
import { FOOD_FACTS } from '../data/foodFacts'
import { useI18n } from '../i18n/I18nContext'

const HOLD_MS = 5500
const MEAL_IMG =
  'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=640&q=80'

export default function FoodFactsSlideshow() {
  const { t } = useI18n()
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState('in')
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
    <section className="login-nutrition-banner" aria-label={t('login_nutrition_kicker')}>
      <div className="login-nutrition-media" aria-hidden="true">
        <img src={MEAL_IMG} alt="" />
      </div>

      <div className="login-nutrition-copy">
        <p className="login-nutrition-kicker">{t('login_nutrition_kicker')}</p>
        <div className={`login-nutrition-slide is-${phase}`} key={fact.id}>
          <h3>{fact.food}</h3>
          <p>{fact.fact}</p>
        </div>
        <p className="login-nutrition-bullets">{t('login_nutrition_bullets')}</p>
      </div>

      <div className="login-nutrition-pulse" aria-hidden="true">
        <svg viewBox="0 0 120 88" fill="none">
          <path
            d="M58 72c18-10 30-24 30-40 0-12-8-20-18-20-7 0-12 3.5-18 10C46 15.5 41 12 34 12 24 12 16 20 16 32c0 16 12 30 30 40z"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M12 44h18l8-14 10 28 8-18h22"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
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
