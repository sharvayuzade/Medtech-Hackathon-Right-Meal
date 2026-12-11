/** Observed plate waste / intake when Server collects the tray (not patient self-report). */
export const PLATE_INTAKE_OPTS = [
  { value: 'all', label: 'All', hint: 'Finished' },
  { value: 'most', label: 'Most', hint: '~¾' },
  { value: 'half', label: 'Half', hint: '~½' },
  { value: 'little', label: 'Little', hint: 'Few bites' },
  { value: 'none', label: 'None', hint: 'Didn’t eat' },
]

export function plateIntakeLabel(value) {
  const o = PLATE_INTAKE_OPTS.find((x) => x.value === value)
  if (!o) return value || '—'
  return `${o.label} (${o.hint})`
}
