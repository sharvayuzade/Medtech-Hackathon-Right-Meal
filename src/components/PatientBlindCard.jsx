import { MEAL_SLOTS } from '../data/conditions'

/** Patient-facing card — no diagnosis / clinical jargon */
export default function PatientBlindCard({ patientName, ward, bed, mealName, slot, hue = 40 }) {
  const slotLabel = MEAL_SLOTS.find((s) => s.id === slot)?.label || slot

  return (
    <div className="blind-card">
      <div className="blind-swatch" style={{ '--hue': hue }} />
      <div className="blind-body">
        <p className="blind-eyebrow">Your meal is ready</p>
        <h3>{mealName}</h3>
        <p className="meal-desc">
          {slotLabel} · {ward}
          {bed ? ` · Bed ${bed}` : ''}
        </p>
        <p className="blind-note">Prepared by the hospital diet team for your care plan.</p>
      </div>
    </div>
  )
}
