import { useEffect, useState } from 'react'
import { FOOD_FACTS } from '../data/foodFacts'

/** Soft Unsplash plates — decorative login backdrop only. */
const BG_PLATES = [
  {
    id: 'salmon',
    src: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1400&q=70',
  },
  {
    id: 'bowl',
    src: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1400&q=70',
  },
  {
    id: 'thali',
    src: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1400&q=70',
  },
  {
    id: 'fruit',
    src: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=1400&q=70',
  },
  {
    id: 'soup',
    src: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1400&q=70',
  },
  {
    id: 'salad',
    src: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1400&q=70',
  },
]

const HOLD_MS = 6500

export default function LoginFoodBackdrop() {
  const [index, setIndex] = useState(0)
  const emojiRing = FOOD_FACTS.slice(0, 8)

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % BG_PLATES.length)
    }, HOLD_MS)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="login-food-backdrop" aria-hidden="true">
      <div className="login-food-slides">
        {BG_PLATES.map((plate, i) => (
          <div
            key={plate.id}
            className={`login-food-slide${i === index ? ' is-active' : ''}`}
            style={{ backgroundImage: `url(${plate.src})` }}
          />
        ))}
      </div>
      <div className="login-food-veil" />

      <div className="login-emoji-orbit">
        {emojiRing.map((f, i) => (
          <span
            key={f.id}
            className="login-emoji-orb"
            style={{
              '--orb-i': i,
              '--orb-n': emojiRing.length,
            }}
          >
            {f.emoji}
          </span>
        ))}
      </div>
    </div>
  )
}
