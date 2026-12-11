/** Soft floating produce accents for dashboard atmosphere (decorative only). */

const FOODS = [
  {
    id: 'apple',
    className: 'float-food-apple',
    svg: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <ellipse cx="32" cy="36" rx="18" ry="20" fill="#E85D4C" />
        <ellipse cx="26" cy="30" rx="6" ry="8" fill="#F28B7E" opacity="0.55" />
        <path d="M32 16c0 4 2 7 2 7" stroke="#5B3A29" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M34 18c6-2 10 2 9 7" stroke="#3D8B6E" strokeWidth="3" strokeLinecap="round" fill="none" />
        <ellipse cx="40" cy="20" rx="7" ry="4" fill="#4CA882" transform="rotate(-25 40 20)" />
      </svg>
    ),
  },
  {
    id: 'orange',
    className: 'float-food-orange',
    svg: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="34" r="18" fill="#F0A04B" />
        <circle cx="32" cy="34" r="18" fill="url(#orangeShine)" />
        <circle cx="26" cy="28" r="5" fill="#F7C98A" opacity="0.5" />
        <path d="M32 16v4" stroke="#5B3A29" strokeWidth="2" strokeLinecap="round" />
        <path d="M28 18c4-4 10-2 10 2" stroke="#3D8B6E" strokeWidth="2.5" strokeLinecap="round" />
        <defs>
          <radialGradient id="orangeShine" cx="0.35" cy="0.3" r="0.7">
            <stop offset="0%" stopColor="#F7C98A" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F0A04B" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    ),
  },
  {
    id: 'avocado',
    className: 'float-food-avocado',
    svg: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <ellipse cx="32" cy="34" rx="16" ry="22" fill="#6BAE6F" />
        <ellipse cx="32" cy="34" rx="12" ry="17" fill="#C5E27A" />
        <circle cx="32" cy="36" r="7" fill="#8B5A2B" />
        <circle cx="30" cy="34" r="2.2" fill="#D4A574" opacity="0.7" />
      </svg>
    ),
  },
  {
    id: 'banana',
    className: 'float-food-banana',
    svg: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M14 42c4 10 16 16 28 10 8-4 12-12 10-18-2 6-8 10-16 10-10 0-18-4-22-12z"
          fill="#F4C95F"
        />
        <path
          d="M16 40c4 8 14 13 24 8"
          stroke="#E9B949"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path d="M42 24c2-4 6-6 8-4" stroke="#5B3A29" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'leaf',
    className: 'float-food-leaf',
    svg: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M48 16C28 18 16 32 14 50c18-2 34-14 34-34z"
          fill="#3D9B7A"
        />
        <path
          d="M48 16C36 28 26 40 14 50"
          stroke="#2A7A5C"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path d="M36 24c-4 6-10 12-16 16" stroke="#7BC4A4" strokeWidth="1.4" opacity="0.7" />
      </svg>
    ),
  },
  {
    id: 'berry',
    className: 'float-food-berry',
    svg: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="28" cy="36" r="10" fill="#C45C7A" />
        <circle cx="40" cy="34" r="9" fill="#D46B88" />
        <circle cx="34" cy="44" r="8" fill="#B84D6C" />
        <circle cx="26" cy="32" r="2" fill="#F0A0B4" opacity="0.55" />
        <path d="M34 20c0 6 2 8 2 8" stroke="#5B3A29" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="38" cy="22" rx="6" ry="3" fill="#4CA882" transform="rotate(20 38 22)" />
      </svg>
    ),
  },
  {
    id: 'carrot',
    className: 'float-food-carrot',
    svg: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M28 22l8 4 6 28c-6 4-14 4-20 0L28 22z" fill="#E8893C" />
        <path d="M30 28l10 4" stroke="#F0A04B" strokeWidth="1.5" opacity="0.6" />
        <path d="M32 20c-2-8 2-12 2-12M32 20c4-8 10-8 10-8M32 20c-6-4-10-2-10-2" stroke="#3D9B7A" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'lemon',
    className: 'float-food-lemon',
    svg: (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <ellipse cx="32" cy="34" rx="14" ry="18" fill="#E8D44A" transform="rotate(-18 32 34)" />
        <ellipse cx="28" cy="28" rx="5" ry="7" fill="#F5EC8A" opacity="0.55" transform="rotate(-18 28 28)" />
        <path d="M38 16c2-4 6-4 6-2" stroke="#5B3A29" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
]

export default function FloatingFoods({ variant = 'dashboard' }) {
  return (
    <div className={`floating-foods floating-foods-${variant}`} aria-hidden="true">
      {FOODS.map((food) => (
        <span key={food.id} className={`float-food ${food.className}`}>
          {food.svg}
        </span>
      ))}
    </div>
  )
}
