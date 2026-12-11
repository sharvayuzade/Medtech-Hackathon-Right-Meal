import { useEffect, useState } from 'react'

/** Aesthetic plated-food backdrop only — no raw produce / clutter shots. */
const BG_PLATES = [
  {
    id: 'gourmet-spread',
    src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'fine-dining',
    src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'scallops',
    src: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'avocado-toast',
    src: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'pasta-plate',
    src: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281699?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'ribeye',
    src: 'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'poke-bowl',
    src: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'fig-dessert',
    src: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'salmon-plate',
    src: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'steak-plate',
    src: 'https://images.unsplash.com/photo-1657823135451-1b6ed3c64a41?auto=format&fit=crop&w=2000&q=88',
  },
]

const HOLD_MS = 6500

export default function LoginFoodBackdrop() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const next = BG_PLATES[(index + 1) % BG_PLATES.length]
    const img = new Image()
    img.src = next.src
  }, [index])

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
    </div>
  )
}
