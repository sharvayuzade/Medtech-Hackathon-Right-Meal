import { useEffect, useState } from 'react'

/**
 * Premium plated-dish backdrop for login.
 * High-res Unsplash food photography — swap src if you drop local assets in /public/login-bg/.
 */
const BG_PLATES = [
  {
    id: 'fine-plate',
    src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'pasta',
    src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'brunch',
    src: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'steak',
    src: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'bowl',
    src: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'asian',
    src: 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'curry',
    src: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'salmon',
    src: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1920&q=85',
  },
]

const HOLD_MS = 7000

export default function LoginFoodBackdrop() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    // Prefetch neighbours for smoother crossfades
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
