/** Login slideshow — food facts with matching plate photos. */

const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=80`

export const FOOD_FACTS = [
  {
    id: 'dal',
    food: 'Dal',
    emoji: '🥣',
    hue: '#c45c2a',
    tint: '#f6e2d4',
    image: img('photo-1547592166-23ac45744acd'), // warm lentil / soup bowl
    fact: 'One katori of cooked dal (~30 g raw) packs about 7–9 g protein — a ward staple for recovery trays.',
  },
  {
    id: 'roti',
    food: 'Roti',
    emoji: '🫓',
    hue: '#b8893a',
    tint: '#f7ecd6',
    image: img('photo-1565557623262-b51c2513a641'), // Indian flatbread / curry plate
    fact: 'A medium wheat roti (~30–40 g) is roughly 80–100 kcal — easy to portion against diabetic carb caps.',
  },
  {
    id: 'rice',
    food: 'Rice',
    emoji: '🍚',
    hue: '#5a8f6e',
    tint: '#e4f0e8',
    image: img('photo-1516684669134-de6f7c473a2a'), // rice bowl
    fact: 'Cooked rice roughly doubles in weight vs raw — Nutrix KOTs show both uncooked and estimated cooked grams.',
  },
  {
    id: 'banana',
    food: 'Banana',
    emoji: '🍌',
    hue: '#d4a017',
    tint: '#fbf0c8',
    image: img('photo-1571771894821-ce9b6c11b08e'), // bananas
    fact: 'A medium banana (~100–120 g) offers soft texture and potassium — useful on soft diets when K is not restricted.',
  },
  {
    id: 'curd',
    food: 'Curd',
    emoji: '🥛',
    hue: '#3d7ea6',
    tint: '#dcecf5',
    image: img('photo-1488477181946-6428a0291777'), // yogurt / curd bowl
    fact: '100 g curd can deliver ~3–4 g protein plus probiotics — often preferred over milk on bland trays.',
  },
  {
    id: 'spinach',
    food: 'Palak',
    emoji: '🥬',
    hue: '#2f8f5b',
    tint: '#d9f0e3',
    image: img('photo-1576045057995-568f588f82fb'), // spinach / greens
    fact: 'Leafy greens are iron-rich but also high in potassium — renal trays may limit large palak portions.',
  },
  {
    id: 'egg',
    food: 'Egg',
    emoji: '🥚',
    hue: '#c47a2a',
    tint: '#f6e6d2',
    image: img('photo-1482049016688-2d3e1b311543'), // eggs on plate
    fact: 'One egg ≈ 6–7 g high-quality protein — a compact boost when patients need strength after surgery.',
  },
  {
    id: 'idli',
    food: 'Idli',
    emoji: '⚪',
    hue: '#6b5b95',
    tint: '#ebe6f4',
    image: img('photo-1589301760014-d929f3979dbc'), // South Indian plate / idli-style
    fact: 'Steamed idli is soft, low-oil, and easy to chew — a classic comfort pick for soft / post-op textures.',
  },
  {
    id: 'apple',
    food: 'Apple',
    emoji: '🍎',
    hue: '#c23b3b',
    tint: '#f6d9d9',
    image: img('photo-1560806887-1e4cd0b6cbd6'), // apples
    fact: 'Peeled apple softens well for puree diets and adds fibre without heavy spice — gentle on gastritis trays.',
  },
  {
    id: 'khichdi',
    food: 'Khichdi',
    emoji: '🍲',
    hue: '#0d7a6f',
    tint: '#d5f0ec',
    image: img('photo-1585937421612-70a008356fbe'), // Indian comfort thali / stew
    fact: 'Rice–dal khichdi is the classic Indian comfort tray: soft, complete protein pair, and easy to spice-control.',
  },
]
