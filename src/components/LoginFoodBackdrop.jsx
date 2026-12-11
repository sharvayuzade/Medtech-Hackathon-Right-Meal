import { useEffect, useState } from 'react'

/**
 * Darker aesthetic food plates — deep lighting so the white login chrome reads crisp.
 */
const BG_PLATES = [
  {
    id: 'dark-steak',
    src: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'candle-dining',
    src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'moody-burger',
    src: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'dark-pasta',
    src: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'ribeye-dark',
    src: 'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'chocolate',
    src: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'wine-plate',
    src: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'grilled-dark',
    src: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'ramen-night',
    src: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=2000&q=88',
  },
  {
    id: 'dessert-dark',
    src: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=2000&q=88',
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
