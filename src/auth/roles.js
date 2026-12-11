export const ROLES = {
  doctor: {
    id: 'doctor',
    label: 'Doctor',
    title: 'Clinical prescription',
    description: 'Diet category, oral intake, route — not food items.',
    email: 'doctor@rightmeal.demo',
  },
  dietitian: {
    id: 'dietitian',
    label: 'Dietitian',
    title: 'Individualized diet',
    description: 'Translate Rx into approved meal plans for kitchen.',
    email: 'dietitian@rightmeal.demo',
  },
  kitchen: {
    id: 'kitchen',
    label: 'Kitchen',
    title: 'Meal preparation',
    description: 'Tickets, prep status, shortages — no full chart.',
    email: 'kitchen@rightmeal.demo',
  },
  server: {
    id: 'server',
    label: 'Server',
    title: 'QR delivery verify',
    description: 'Scan case-file QR, verify tray, YES/NO confirm.',
    email: 'server@rightmeal.demo',
  },
  patient: {
    id: 'patient',
    label: 'Patient',
    title: 'Prefs & feedback',
    description: 'Preferences and post-meal feedback.',
    email: 'patient@rightmeal.demo',
  },
}

/** Phase 2 — reserved */
export const PHASE2_ROLES = {
  nurse: { id: 'nurse', label: 'Nurse' },
  caretaker: { id: 'caretaker', label: 'Caretaker' },
}

export const DEMO_USERS = Object.values(ROLES).map((r) => ({
  email: r.email,
  name: `${r.label} Demo`,
  role: r.id,
}))

export function resolveDemoUser(emailOrRole) {
  const raw = (emailOrRole || '').trim().toLowerCase()
  if (ROLES[raw]) {
    const r = ROLES[raw]
    return { email: r.email, name: `${r.label} Demo`, role: r.id }
  }
  return DEMO_USERS.find((u) => u.email.toLowerCase() === raw) || null
}
