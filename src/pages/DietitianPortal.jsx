import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import NotificationBell from '../components/NotificationBell'
import PlateVisionResult from '../components/PlateVisionResult'
import WeightTrendChart from '../components/WeightTrendChart'
import { isTubeRoute } from '../data/enteralNutrition'
import {
  MEAL_SLOTS,
  NUTRIENT_SOURCES,
  calcNutrients,
  defaultTrayItems,
  foodAllergenConflict,
  foodsForTexture,
  getFood,
  groupLiquidFoods,
  groupSoftFoods,
  isLiquidTexture,
  isPureeTexture,
  isSoftTexture,
} from '../data/foodDatabase'
import { clinicalCapsForRx } from '../data/clinicalCaps'
import {
  NIN_UTENSILS,
  getNinMeasure,
  ninHouseholdHint,
  ninReferenceGrams,
} from '../data/ninHouseholdMeasures'
import { estimateCookedPortion } from '../data/cookedYields'
import { plateIntakeLabel } from '../data/plateIntake'
import {
  filterFoodsByPrefs,
  foodConflictsWithPrefs,
  formatAllergyList,
  formatWardLabel,
  prefsBannerLines,
  prefsBannerLinesLocalized,
  scrubTrayForPrefs,
} from '../data/patientPrefs'
import { normalizeWeightHistory, summarizeWeightTrend } from '../data/weightTrend'
import { useHospital } from '../hooks/useHospital'
import { useI18n } from '../i18n/I18nContext'
import { useNavFocus } from '../NavFocusContext'
import { usePhase2 } from '../Phase2Context'

export default function DietitianPortal() {
  const { t } = useI18n()
  const {
    patients,
    prescriptions,
    mealPlans,
    feedback,
    trayIntakes,
    dishChoiceRequests,
    patientPrefs,
    notifications,
    shortageRequests,
    saveMealPlanDraft,
    approveMealPlan,
    resolveShortage,
    respondDishChoiceRequest,
    issueDischargePlan,
    getActivePrescription,
    todayStr,
  } = useHospital()

  const inbox = prescriptions.filter((p) => !p.superseded)
  const [patientId, setPatientId] = useState(() => patients[0]?.id || '')
  const patient = patients.find((p) => p.id === patientId) || patients[0]
  const rx = patient ? getActivePrescription(patient.id) : null
  const prefs = patientPrefs[patient?.id] || {}
  const texture = rx?.texture || 'regular'
  const tubeMode = isTubeRoute(rx?.feedingRoute)
  const liquidMode = isLiquidTexture(texture)
  const softMode = isSoftTexture(texture)
  const pureeMode = isPureeTexture(texture)

  const textureFoods = useMemo(() => foodsForTexture(texture), [texture])
  const allowedFoods = useMemo(
    () => filterFoodsByPrefs(textureFoods, prefs),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- prefs identity by patient fields
    [textureFoods, prefs.vegetarian, prefs.spice, JSON.stringify(prefs.dislikes || [])],
  )
  // Show full texture catalog; grey out pref conflicts so prefs are visible
  const liquidGroups = useMemo(() => groupLiquidFoods(textureFoods), [textureFoods])
  const softGroups = useMemo(() => groupSoftFoods(textureFoods), [textureFoods])
  const prefLines = useMemo(() => prefsBannerLinesLocalized(prefs, t), [prefs, t])

  const [mealSlot, setMealSlot] = useState('lunch')
  const [items, setItems] = useState(() =>
    defaultTrayItems(
      getActivePrescription(patients[0]?.id)?.texture || 'regular',
      patients[0]?.allergies || [],
    ),
  )
  const [spiceLevel, setSpiceLevel] = useState('mild')
  const [prepNotes, setPrepNotes] = useState('Low salt; soft texture; no nuts')
  const [kcalTarget, setKcalTarget] = useState(1600)
  const [proteinTarget, setProteinTarget] = useState(45)
  const [status, setStatus] = useState('')
  const [draftId, setDraftId] = useState(null)
  const [homeDietNotes, setHomeDietNotes] = useState('')
  const [customName, setCustomName] = useState('')
  const [customGrams, setCustomGrams] = useState(100)
  const [customNote, setCustomNote] = useState('')
  const [openFoodGroup, setOpenFoodGroup] = useState('protein')
  const [foodQuery, setFoodQuery] = useState('')
  const { focus, clearFocus } = useNavFocus()
  const { openPhase2 } = usePhase2()

  useEffect(() => {
    setFoodQuery('')
    if (liquidMode) setOpenFoodGroup('clear')
    else if (softMode || pureeMode) setOpenFoodGroup('protein')
    else setOpenFoodGroup('all')
  }, [texture, liquidMode, softMode, pureeMode, patientId])

  const nutrients = useMemo(() => calcNutrients(items), [items])
  const caps = useMemo(() => clinicalCapsForRx(rx, patient), [rx, patient])
  const allergyHits = useMemo(
    () =>
      items
        .map((it) => foodAllergenConflict(it.foodId, patient?.allergies || []))
        .filter(Boolean),
    [items, patient?.allergies],
  )

  const selectPatient = (id) => {
    const next = patients.find((p) => p.id === id)
    const nextRx = getActivePrescription(id)
    const nextTexture = nextRx?.texture || 'regular'
    const nextRoute = nextRx?.feedingRoute || 'oral'
    setPatientId(id)
    setDraftId(null)
    setStatus('')
    const nextPrefs = patientPrefs[id] || {}
    setItems(defaultTrayItems(nextTexture, next?.allergies || [], nextPrefs))
    const spiceFromPrefs =
      nextPrefs.spice === 'none' || nextPrefs.spice === 'medium' ? nextPrefs.spice : null
    setSpiceLevel(
      spiceFromPrefs ||
        (isLiquidTexture(nextTexture) || nextTexture === 'puree' ? 'none' : 'mild'),
    )
    const prefBits = prefsBannerLines(nextPrefs)
    const baseNote = isTubeRoute(nextRoute)
      ? `Tube route ${nextRoute.toUpperCase()} — use Phase 2 Critical Care for NG/NJ/PEG feeds`
      : isLiquidTexture(nextTexture)
        ? next?.allergies?.length
          ? `Liquid diet — avoid: ${next.allergies.join(', ')}`
          : 'Liquid diet — blend smooth; no solids'
        : nextTexture === 'puree'
          ? 'Puree texture — smooth mash; no lumps'
          : nextTexture === 'soft'
            ? 'Soft solids — easy chew; well-cooked'
            : next?.allergies?.length
              ? `Avoid: ${next.allergies.join(', ')}`
              : 'Low salt; texture per Rx'
    setPrepNotes(prefBits.length ? `${baseNote} · Patient prefs: ${prefBits.join(' · ')}` : baseNote)
    if (next) {
      const trend = summarizeWeightTrend(normalizeWeightHistory(next), next.heightCm)
      setKcalTarget(trend.suggestedKcal)
      setProteinTarget(trend.suggestedProteinG)
    }
  }

  // If Rx texture or patient prefs change, drop blocked catalog items; keep custom write-ups
  useEffect(() => {
    if (!rx || !patient) return
    const currentPrefs = patientPrefs[patient.id] || {}
    const allowed = new Set(
      filterFoodsByPrefs(foodsForTexture(rx.texture || 'regular'), currentPrefs).map((f) => f.id),
    )
    setItems((prev) => {
      let next = prev.filter(
        (it) => it.custom || String(it.foodId || '').startsWith('custom-') || allowed.has(it.foodId),
      )
      next = scrubTrayForPrefs(next, currentPrefs)
      if (next.length === prev.length) return prev
      if (next.length === 0) {
        return defaultTrayItems(rx.texture || 'regular', patient?.allergies || [], currentPrefs)
      }
      return next
    })
    if (currentPrefs.spice === 'none' || currentPrefs.spice === 'medium') {
      setSpiceLevel(currentPrefs.spice)
    }
  }, [
    rx?.id,
    rx?.texture,
    patient?.allergies,
    patient?.id,
    prefs.vegetarian,
    prefs.spice,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(prefs.dislikes || []),
  ])

  useEffect(() => {
    if (!focus?.patientId) return
    selectPatient(focus.patientId)
    setStatus(
      focus.type === 'new_rx'
        ? 'Opened from notification — new prescription for this patient.'
        : focus.type === 'dish_choice'
          ? 'Opened from notification — review patient dish choice.'
          : focus.type === 'feedback' || focus.type === 'prefs'
            ? 'Opened from notification — patient prefs/feedback.'
            : 'Opened from notification.',
    )
    clearFocus()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- navigate once per focus id
  }, [focus?.id])

  const addItem = (foodId) => {
    if (items.some((i) => i.foodId === foodId)) return
    const food = getFood(foodId)
    if (!foodsForTexture(texture).some((f) => f.id === foodId)) {
      setStatus(
        `Blocked: ${food?.name || foodId} is not allowed for texture “${texture}” (liquid Rx → liquids only).`,
      )
      return
    }
    const hit = food?.allergens?.find((a) => (patient?.allergies || []).includes(a))
    if (hit) {
      setStatus(`Blocked: ${food.name} contains allergen ${hit}`)
      return
    }
    const prefHit = foodConflictsWithPrefs(food, prefs)
    if (!prefHit.ok) {
      setStatus(`Blocked by patient prefs: ${food.name} — ${prefHit.reason}`)
      return
    }
    setItems([...items, { foodId, grams: liquidMode ? 200 : 100 }])
  }

  const addCustomItem = (e) => {
    e?.preventDefault?.()
    const name = customName.trim()
    if (!name) {
      setStatus('Write an item name before adding.')
      return
    }
    const allergyHit = (patient?.allergies || []).find((a) =>
      name.toLowerCase().includes(String(a).toLowerCase()),
    )
    if (allergyHit) {
      setStatus(`Blocked: custom item text mentions allergen “${allergyHit}”`)
      return
    }
    const foodId = `custom-${Date.now().toString(36)}`
    setItems([
      ...items,
      {
        foodId,
        label: name,
        grams: Number(customGrams) || (liquidMode ? 200 : 100),
        custom: true,
        note: customNote.trim() || '',
      },
    ])
    setCustomName('')
    setCustomNote('')
    setCustomGrams(liquidMode ? 200 : 100)
    setStatus(`Added custom item: ${name}`)
  }

  const renderFoodChips = (list) => (
    <div className="chip-toggle-row">
      {list.map((f) => {
        const conflict = foodAllergenConflict(f.id, patient?.allergies || [])
        const prefHit = foodConflictsWithPrefs(f, prefs)
        const blocked = !!conflict || !prefHit.ok
        return (
          <button
            key={f.id}
            type="button"
            className={`chip-toggle ${items.some((i) => i.foodId === f.id) ? 'on' : ''} ${conflict ? 'chip-allergy-block' : ''} ${!prefHit.ok ? 'chip-pref-block' : ''}`}
            title={
              conflict
                ? `BLOCKED — allergen: ${conflict.allergen}`
                : !prefHit.ok
                  ? `Blocked by patient prefs — ${prefHit.reason}`
                  : undefined
            }
            onClick={() => addItem(f.id)}
            disabled={blocked && !items.some((i) => i.foodId === f.id)}
          >
            {f.name}
            {conflict ? <em className="allergy-chip-tag"> Allergy</em> : null}
            {!conflict && !prefHit.ok ? <em className="pref-chip-tag"> Pref</em> : null}
          </button>
        )
      })}
    </div>
  )

  const renderFoodGroup = (id, label, list) => {
    if (!list?.length) return null
    const q = foodQuery.trim().toLowerCase()
    const filtered = q ? list.filter((f) => f.name.toLowerCase().includes(q)) : list
    if (q && !filtered.length) return null
    const forceOpen = !!q
    const open = forceOpen || openFoodGroup === id
    const onTray = list.filter((f) => items.some((i) => i.foodId === f.id)).length
    return (
      <div key={id} className={`food-group-acc${open ? ' is-open' : ''}`}>
        <button
          type="button"
          className="food-group-acc-trigger"
          aria-expanded={open}
          onClick={() => setOpenFoodGroup(open && !forceOpen ? '' : id)}
        >
          <span className="food-group-acc-label">{label}</span>
          <span className="food-group-acc-meta">
            {filtered.length}
            {onTray ? ` · ${onTray} on tray` : ''}
          </span>
          <span className="food-group-acc-chevron" aria-hidden="true">
            ▾
          </span>
        </button>
        {open ? <div className="food-group-acc-body">{renderFoodChips(filtered)}</div> : null}
      </div>
    )
  }

  const saveDraft = () => {
    if (!rx || !patient) return
    const plan = saveMealPlanDraft({
      id: draftId,
      patientId: patient.id,
      prescriptionVersionId: rx.id,
      mealSlot,
      mealDate: todayStr(),
      items,
      spiceLevel,
      prepNotes,
      kcalTarget,
      proteinTarget,
      texture: rx.texture,
      author: 'Dietitian Demo',
    })
    setDraftId(plan.id)
    setStatus(`Draft saved (${plan.id})`)
  }

  const approve = () => {
    if (!rx || !patient) return
    if (allergyHits.length) {
      setStatus(
        `Blocked: allergy conflict — ${allergyHits.map((h) => `${h.food.name} (${h.allergen})`).join(', ')}`,
      )
      return
    }
    const current = draftId ? mealPlans.find((m) => m.id === draftId) : null
    const reuseId = current && current.status !== 'approved' && !current.superseded ? draftId : null
    const plan = saveMealPlanDraft({
      id: reuseId || undefined,
      patientId: patient.id,
      prescriptionVersionId: rx.id,
      mealSlot,
      mealDate: todayStr(),
      items,
      spiceLevel,
      prepNotes,
      kcalTarget,
      proteinTarget,
      texture: rx.texture,
      author: 'Dietitian Demo',
    })
    setDraftId(plan.id)
    const result = approveMealPlan(plan.id)
    if (result?.error) {
      setStatus(`Error: ${result.error}`)
      return
    }
    setStatus(`Approved → kitchen ticket ${result.ticket.id}`)
  }

  const patientFeedback = feedback.filter((f) => f.patientId === patientId)
  const patientTrayIntakes = (trayIntakes || []).filter((r) => r.patientId === patientId)
  const pendingDishChoices = (dishChoiceRequests || []).filter(
    (r) => r.status === 'pending_dietitian',
  )
  const patientDishChoices = (dishChoiceRequests || []).filter((r) => r.patientId === patientId)
  const myNotifs = notifications.filter((n) => n.recipientRole === 'dietitian').slice(0, 5)

  return (
    <AppShell subtitle={t('dietitian_sub')} actions={<NotificationBell />}>
      <section className="page-head">
        <div>
          <p className="eyebrow">{t('dietitian_eyebrow')}</p>
          <h1>{t('dietitian_title')}</h1>
          <p className="lede">{t('dietitian_lede')}</p>
        </div>
      </section>

      {pendingDishChoices.length ? (
        <div className="panel dish-choice-urgent">
          <header className="patient-meal-panel-head">
            <h3>{t('dietitian_urgent')}</h3>
            <p>{t('dietitian_urgent_hint')}</p>
          </header>
          <ul className="dish-choice-list">
            {pendingDishChoices.map((r) => (
              <li key={r.id} className="dish-choice-item">
                <div>
                  <strong>
                    {r.patientName} · {formatWardLabel(r.ward, t)} · {t('bed')} {r.bed}
                  </strong>
                  <p className="muted tiny">
                    “{r.cravingText}” → {r.foodName} · {r.mealSlot} {r.mealDate}
                  </p>
                  <p>
                    {t('dietitian_wants')}: <strong>{r.selectedDishNames.join(', ')}</strong>
                  </p>
                </div>
                <div className="cta-row">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      respondDishChoiceRequest(r.id, {
                        accept: true,
                        note: 'Approved — update tray / ticket to match patient choice',
                      })
                      setPatientId(r.patientId)
                      setStatus(
                        `Accepted ${r.patientName}'s dish choice. Adjust tray items & re-approve if needed.`,
                      )
                    }}
                  >
                    {t('accept')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      respondDishChoiceRequest(r.id, {
                        accept: false,
                        note: 'Keep prescribed plan — clinical fit / stock',
                      })
                      setPatientId(r.patientId)
                      setStatus(
                        `Kept prescribed plan for ${r.patientName}. Kitchen notified to ignore patient pick.`,
                      )
                    }}
                  >
                    {t('decline')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="dash-grid">
        <aside className="panel">
          <h3>{t('dietitian_active_rx')}</h3>
          <ul className="patient-list">
            {inbox.map((p) => {
              const pt = patients.find((x) => x.id === p.patientId)
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    className={p.patientId === patientId ? 'active' : ''}
                    onClick={() => selectPatient(p.patientId)}
                  >
                    <strong>{pt?.name || p.patientId}</strong>
                    <span>
                      {p.dietCategory} · oral={p.oralIntakeStatus} · v{p.version}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          {inbox.length === 0 ? (
            <p className="muted">{t('dietitian_waiting_rx')}</p>
          ) : null}

          <h3 style={{ marginTop: '1rem' }}>{t('dietitian_shortages')}</h3>
          <ul className="history-list">
            {(shortageRequests || []).filter((r) => r.status === 'open').length === 0 ? (
              <li className="muted">{t('dietitian_no_shortages')}</li>
            ) : (
              (shortageRequests || [])
                .filter((r) => r.status === 'open')
                .map((r) => (
                  <li key={r.id}>
                    <strong>
                      {r.patientName} · {r.foodName || 'item'}
                    </strong>
                    <br />
                    <span className="muted tiny">{r.note}</span>
                    <br />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ marginTop: '0.35rem' }}
                      onClick={() => {
                        resolveShortage(
                          r.id,
                          `OK to substitute ${r.foodName || 'item'} — revise tray if needed`,
                        )
                        setPatientId(r.patientId)
                        setStatus(
                          `Shortage resolved for ${r.patientName}. Update & re-approve meal if needed.`,
                        )
                      }}
                    >
                      Resolve → revise meal
                    </button>
                  </li>
                ))
            )}
          </ul>

          <h3 style={{ marginTop: '1rem' }}>{t('dietitian_alerts')}</h3>
          <ul className="history-list">
            {myNotifs.map((n) => (
              <li key={n.id}>
                {n.timeLabel}: {n.message}
              </li>
            ))}
          </ul>
        </aside>

        <div className="panel main-panel">
          {!rx || !patient ? (
            <p className="muted">{t('dietitian_select')}</p>
          ) : (
            <>
              <div className="patient-banner">
                <div>
                  <h2>{patient.name}</h2>
                  <p>
                    Rx v{rx.version}: {rx.dietCategory} · oral={rx.oralIntakeStatus} ·{' '}
                    {rx.feedingRoute} · texture={rx.texture}
                  </p>
                  <p className="muted">{rx.clinicalNotes}</p>
                  {rx.clinicalFlags ? (
                    <p className="clinical-flags-banner">
                      <strong>Clinical flags:</strong> {rx.clinicalFlags}
                    </p>
                  ) : null}
                  <p className="muted tiny">
                    {t('allergies')}: {formatAllergyList(patient.allergies || [], t)}
                    {caps.note ? ` · ${caps.note}` : ''}
                    {rx.fluidLimitMlDay ? ` · Fluid ≤${rx.fluidLimitMlDay} mL/day` : ''}
                    {rx.carbCapGMeal ? ` · Carbs ≤${rx.carbCapGMeal} g/meal` : ''}
                  </p>
                </div>
              </div>

              {allergyHits.length ? (
                <div className="alert-lock allergy-hard-block">
                  Allergy hard-block — remove:{' '}
                  {allergyHits.map((h) => `${h.food.name} (${h.allergen})`).join(', ')}. Approve is
                  disabled until cleared.
                </div>
              ) : (patient.allergies || []).length ? (
                <p className="allergy-safe-note">
                  Allergy list active ({patient.allergies.join(', ')}) — conflicting foods are
                  blocked on add and approve.
                </p>
              ) : null}

              {prefLines.length ? (
                <div className="pref-banner pref-banner-active">
                  <strong>{t('dietitian_prefs_applied')}</strong>
                  <div className="pref-chip-row">
                    {prefLines.map((line) => (
                      <span key={line} className="pref-signal-chip">
                        {line}
                      </span>
                    ))}
                  </div>
                  <p className="tiny muted">
                    Catalog is filtered to match. Conflicting items are blocked on add & approve.
                    Rebuild tray from defaults if prefs just changed.
                  </p>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: '0.45rem' }}
                    onClick={() => {
                      setItems(
                        defaultTrayItems(texture, patient?.allergies || [], prefs),
                      )
                      if (prefs.spice === 'none' || prefs.spice === 'medium') {
                        setSpiceLevel(prefs.spice)
                      }
                      setStatus('Tray rebuilt from patient preferences + Rx texture')
                    }}
                  >
                    {t('dietitian_rebuild')}
                  </button>
                </div>
              ) : (
                <p className="muted tiny">{t('dietitian_no_prefs')}</p>
              )}

              <WeightTrendChart
                patient={patient}
                onApplyTargets={({ kcal, proteinG }) => {
                  setKcalTarget(kcal)
                  setProteinTarget(proteinG)
                  setStatus(
                    `Targets set from weight trend → ${kcal} kcal · ${proteinG} g protein`,
                  )
                }}
              />

              {rx.oralIntakeStatus === 'npo' && !tubeMode ? (
                <div className="alert-lock">
                  Patient is NPO with no tube route — do not approve oral trays. Set NG/NJ/PEG on
                  doctor Rx, then open Phase 2 Critical Care for enteral/PN planning.
                </div>
              ) : tubeMode ? (
                <div className="alert-lock enteral-banner">
                  <strong>
                    NG / NJ / PEG · Phase 2 Critical Care
                    {rx.oralIntakeStatus === 'npo' ? ' · NPO' : ''} · route{' '}
                    {String(rx.feedingRoute).toUpperCase()}
                  </strong>
                  <p className="muted tiny" style={{ margin: '0.45rem 0 0.75rem' }}>
                    Tube feeds (formulas, fibre rules, blenderised limits, PEG stoma care) live in
                    Phase 2 — not the oral soft/puree tray builder.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openPhase2?.()}
                  >
                    Open Phase 2 · Assisted nutrition
                  </button>
                </div>
              ) : (
                <>
                  <div className="field-row">
                    <label>
                      {t('dietitian_meal_slot')}
                      <select value={mealSlot} onChange={(e) => setMealSlot(e.target.value)}>
                        {MEAL_SLOTS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {t('dietitian_spice')}
                      <select value={spiceLevel} onChange={(e) => setSpiceLevel(e.target.value)}>
                        <option value="none">None</option>
                        <option value="mild">Mild</option>
                        <option value="medium">Medium</option>
                      </select>
                    </label>
                  </div>
                  <div className="field-row">
                    <label>
                      {t('dietitian_kcal')}
                      <input
                        type="number"
                        value={kcalTarget}
                        onChange={(e) => setKcalTarget(Number(e.target.value))}
                      />
                    </label>
                    <label>
                      {t('dietitian_protein')}
                      <input
                        type="number"
                        value={proteinTarget}
                        onChange={(e) => setProteinTarget(Number(e.target.value))}
                      />
                    </label>
                  </div>

                  <label>
                    {t('dietitian_prep_notes')}
                    <input value={prepNotes} onChange={(e) => setPrepNotes(e.target.value)} />
                  </label>

                  <div className="food-picker">
                    <span className="eyebrow">
                      Add foods · filtered for texture: {texture}
                      {liquidMode ? ' (liquids only — no solids)' : ''}
                      {softMode ? ' (soft solids)' : ''}
                      {pureeMode ? ' (puree / mash)' : ''}
                    </span>
                    <label className="food-picker-search">
                      <span className="sr-only">Search foods</span>
                      <input
                        type="search"
                        value={foodQuery}
                        onChange={(e) => setFoodQuery(e.target.value)}
                        placeholder="Search foods… (e.g. paneer, dal, broth)"
                      />
                    </label>
                    {liquidMode ? (
                      <div className="liquid-food-sections food-group-acc-list">
                        {texture !== 'clear_liquid' && texture !== 'full_liquid' ? (
                          <p className="muted tiny">
                            Open a group or search — solids stay hidden for this Rx.
                          </p>
                        ) : null}
                        {texture !== 'full_liquid'
                          ? renderFoodGroup('clear', 'Clear liquids', liquidGroups.clear)
                          : null}
                        {texture !== 'clear_liquid'
                          ? renderFoodGroup('full', 'Full liquids', liquidGroups.full)
                          : null}
                        {texture !== 'clear_liquid'
                          ? renderFoodGroup(
                              'fortified',
                              'Fortified / high protein–calorie',
                              liquidGroups.fortified,
                            )
                          : null}
                        {texture === 'clear_liquid'
                          ? renderFoodGroup('clear', 'Clear liquids', liquidGroups.clear)
                          : null}
                      </div>
                    ) : softMode || pureeMode ? (
                      <div className="liquid-food-sections food-group-acc-list">
                        <p className="muted tiny">
                          {pureeMode
                            ? 'Puree / mash only — pick a group or search.'
                            : 'Soft solids — open one group at a time, or search.'}{' '}
                          Liquids optional below.
                        </p>
                        {renderFoodGroup(
                          'protein',
                          pureeMode ? 'Puree protein' : 'Soft protein',
                          softGroups.protein,
                        )}
                        {renderFoodGroup(
                          'cereal',
                          pureeMode ? 'Puree cereals / grains' : 'Soft cereals / grains',
                          softGroups.cereal,
                        )}
                        {renderFoodGroup(
                          'veg',
                          pureeMode ? 'Puree / mashed vegetables' : 'Soft vegetables',
                          softGroups.veg,
                        )}
                        {renderFoodGroup(
                          'fruit-dairy',
                          pureeMode ? 'Mashed fruit & dairy' : 'Soft fruit & dairy',
                          [...softGroups.fruit, ...softGroups.dairy],
                        )}
                        {renderFoodGroup('fat', 'Fat enrichment', softGroups.fat)}
                        {renderFoodGroup('liquids', 'Also OK · liquids', softGroups.liquids)}
                      </div>
                    ) : (
                      <div className="food-group-acc-list">
                        {renderFoodGroup(
                          'all',
                          'All foods for this texture',
                          textureFoods,
                        )}
                      </div>
                    )}
                  </div>

                  <form className="custom-food-add" onSubmit={addCustomItem}>
                    <span className="eyebrow">Add custom item (write your own)</span>
                    <p className="muted tiny">
                      For foods not in the catalog — kitchen sees the written name + grams.
                      Nutrients stay blank (estimate separately).
                    </p>
                    <div className="field-row">
                      <label>
                        Item name
                        <input
                          value={customName}
                          onChange={(e) => setCustomName(e.target.value)}
                          placeholder="e.g. Soft lauki stew, low-Na"
                        />
                      </label>
                      <label>
                        Grams (raw)
                        <input
                          type="number"
                          min={1}
                          value={customGrams}
                          onChange={(e) => setCustomGrams(Number(e.target.value))}
                        />
                      </label>
                    </div>
                    <label>
                      Prep note (optional)
                      <input
                        value={customNote}
                        onChange={(e) => setCustomNote(e.target.value)}
                        placeholder="e.g. no tadka, mash smooth"
                      />
                    </label>
                    <button type="submit" className="btn btn-primary btn-sm">
                      + Add item
                    </button>
                  </form>

                  <p className="muted tiny" style={{ marginBottom: '0.5rem' }}>
                    Grams are <strong>uncooked (raw)</strong> edible weights (NIN DGI 2024). Est.
                    cooked plating uses IFCT context + IDA / Bognár yields — not NIN cooked values.
                  </p>
                  <table className="portion-table editable">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Uncooked (raw) g</th>
                        <th>Est. cooked g</th>
                        <th>NIN household measure</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((it) => {
                        const isCustom = it.custom || String(it.foodId || '').startsWith('custom-')
                        const nin = getNinMeasure(it.foodId)
                        const hint = ninHouseholdHint(it.foodId, it.grams)
                        const refG = ninReferenceGrams(it.foodId)
                        const cooked = estimateCookedPortion(it.foodId, it.grams)
                        return (
                          <tr key={it.foodId}>
                            <td>
                              {isCustom ? (
                                <div className="custom-item-cell">
                                  <input
                                    value={it.label || ''}
                                    onChange={(e) =>
                                      setItems(
                                        items.map((x) =>
                                          x.foodId === it.foodId
                                            ? { ...x, label: e.target.value }
                                            : x,
                                        ),
                                      )
                                    }
                                    aria-label="Custom item name"
                                  />
                                  {it.note ? (
                                    <span className="muted tiny">{it.note}</span>
                                  ) : (
                                    <span className="muted tiny">Custom write-up</span>
                                  )}
                                </div>
                              ) : (
                                getFood(it.foodId)?.name
                              )}
                            </td>
                            <td>
                              <input
                                type="number"
                                value={it.grams}
                                onChange={(e) =>
                                  setItems(
                                    items.map((x) =>
                                      x.foodId === it.foodId
                                        ? { ...x, grams: Number(e.target.value) }
                                        : x,
                                    ),
                                  )
                                }
                              />
                              {refG ? (
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  style={{ marginTop: '0.25rem' }}
                                  onClick={() =>
                                    setItems(
                                      items.map((x) =>
                                        x.foodId === it.foodId ? { ...x, grams: refG } : x,
                                      ),
                                    )
                                  }
                                >
                                  Use NIN {refG}g
                                </button>
                              ) : null}
                            </td>
                            <td className="nin-measure-cell">
                              {isCustom ? (
                                <span className="muted tiny">No catalog yield — weigh batch</span>
                              ) : cooked.cookedGrams != null ? (
                                <>
                                  <strong>≈ {cooked.cookedGrams} g</strong>
                                  <span className="muted tiny">
                                    ×{cooked.yieldFactor} · {cooked.method}
                                  </span>
                                </>
                              ) : (
                                <span className="muted tiny">{cooked.note}</span>
                              )}
                            </td>
                            <td className="nin-measure-cell">
                              {isCustom ? (
                                <span className="muted tiny">—</span>
                              ) : hint ? (
                                <>
                                  <strong>{hint.text}</strong>
                                  <span className="muted tiny">{hint.detail}</span>
                                </>
                              ) : (
                                <span className="muted tiny">
                                  No NIN household measure mapped — leave blank (do not invent)
                                </span>
                              )}
                              {!isCustom && nin?.measure ? (
                                <span className="muted tiny">Printed: {nin.measure}</span>
                              ) : null}
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() =>
                                  setItems(items.filter((x) => x.foodId !== it.foodId))
                                }
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>

                  <details className="nin-utensil-legend">
                    <summary>NIN standard utensils (Annexure I)</summary>
                    <ul className="history-list">
                      {NIN_UTENSILS.map((u) => (
                        <li key={u.id}>
                          <strong>{u.label}</strong> — {u.plain} · {u.capacity}
                        </li>
                      ))}
                    </ul>
                  </details>

                  <div className="target-row">
                    <div>
                      <span>kcal (est.)</span>
                      <strong>{nutrients.kcal}</strong>
                    </div>
                    <div>
                      <span>Protein g</span>
                      <strong>{nutrients.protein}</strong>
                    </div>
                    <div>
                      <span>Carbs / Fat</span>
                      <strong>
                        {nutrients.carbs} / {nutrients.fat}
                      </strong>
                    </div>
                  </div>
                  <div className="target-row renal-micros">
                    <div className={caps.potassiumMgMax && nutrients.k > caps.potassiumMgMax ? 'cap-over' : ''}>
                      <span>K mg {caps.potassiumMgMax ? `(≤${caps.potassiumMgMax})` : ''}</span>
                      <strong>{nutrients.k}</strong>
                    </div>
                    <div className={caps.phosphorusMgMax && nutrients.p > caps.phosphorusMgMax ? 'cap-over' : ''}>
                      <span>P mg {caps.phosphorusMgMax ? `(≤${caps.phosphorusMgMax})` : ''}</span>
                      <strong>{nutrients.p}</strong>
                    </div>
                    <div className={caps.sodiumMgMax && nutrients.na > caps.sodiumMgMax ? 'cap-over' : ''}>
                      <span>Na mg {caps.sodiumMgMax ? `(≤${caps.sodiumMgMax})` : ''}</span>
                      <strong>{nutrients.na}</strong>
                    </div>
                    <div className={(caps.fluidMlMax || rx.fluidLimitMlDay) && nutrients.fluidMl > Number(caps.fluidMlMax || (Number(rx.fluidLimitMlDay) / 3)) ? 'cap-over' : ''}>
                      <span>
                        Fluid mL
                        {caps.fluidMlMax
                          ? ` (≤${caps.fluidMlMax}/meal)`
                          : rx.fluidLimitMlDay
                            ? ` (day ≤${rx.fluidLimitMlDay})`
                            : ''}
                      </span>
                      <strong>{nutrients.fluidMl}</strong>
                    </div>
                    {(caps.showCarbCap || rx.carbCapGMeal) && (
                      <div
                        className={
                          Number(rx.carbCapGMeal || caps.carbsGMax) &&
                          nutrients.carbs > Number(rx.carbCapGMeal || caps.carbsGMax)
                            ? 'cap-over'
                            : ''
                        }
                      >
                        <span>Carb cap {rx.carbCapGMeal || caps.carbsGMax}g</span>
                        <strong>{nutrients.carbs}</strong>
                      </div>
                    )}
                  </div>
                  <aside className="nutrient-refs">
                    <p>
                      <strong>Estimates + NIN measures</strong> — kcal/macros are demo per-100g
                      values. Household bowls/spoons follow ICMR–NIN DGI 2024 printed raw quantities
                      only (no invented cooked yields). Dietitian must approve.
                    </p>
                    <p className="muted tiny">Reference sources:</p>
                    <ul>
                      {NUTRIENT_SOURCES.map((s) => (
                        <li key={s.id}>
                          <a href={s.url} target="_blank" rel="noreferrer">
                            {s.label}
                          </a>
                          <span className="muted tiny"> — {s.detail}</span>
                        </li>
                      ))}
                    </ul>
                  </aside>

                  <div className="cta-row">
                    <button type="button" className="btn btn-ghost" onClick={saveDraft}>
                      {t('dietitian_save_draft')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={approve}
                      disabled={allergyHits.length > 0}
                    >
                      {t('dietitian_approve')}
                    </button>
                  </div>
                  {status ? <p className="comorbidity">{status}</p> : null}
                </>
              )}

              <div className="discharge-issue-block">
                <h3>{t('dietitian_discharge')}</h3>
                <p className="muted tiny">
                  Issues a take-home sheet: doctor recommendations (low salt, high protein, …) + your
                  meal pattern. Patient app switches to “My home diet”.
                </p>
                <label className="discharge-note-field">
                  Home guidance note
                  <textarea
                    rows={3}
                    value={homeDietNotes}
                    onChange={(e) => setHomeDietNotes(e.target.value)}
                    placeholder="e.g. Low salt soft meals for 2 weeks; no fried outside food…"
                  />
                </label>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!patient || patient.admissionStatus === 'discharged'}
                  onClick={() => {
                    const result = issueDischargePlan(patient.id, {
                      dietitianHomeNotes: homeDietNotes,
                      author: 'Dietitian Demo',
                    })
                    if (!result?.ok) {
                      setStatus(result?.error || 'Could not issue home diet')
                      return
                    }
                    setStatus(
                      `Home diet issued for ${patient.name}. They’ll see doctor tips + your meal pattern after discharge.`,
                    )
                    setHomeDietNotes('')
                  }}
                >
                  Issue home diet & discharge
                </button>
              </div>

              <h3>Dish choice history (this patient)</h3>
              <ul className="history-list">
                {patientDishChoices.length === 0 ? (
                  <li className="muted">No craving requests yet</li>
                ) : (
                  patientDishChoices.slice(0, 6).map((r) => (
                    <li key={r.id}>
                      {r.timeLabel}: {r.selectedDishNames.join(', ')} · {r.status}
                      {r.dietitianNote ? ` — ${r.dietitianNote}` : ''}
                    </li>
                  ))
                )}
              </ul>

              <h3>{t('dietitian_plate')}</h3>
              <ul className="history-list">
                {patientTrayIntakes.length === 0 ? (
                  <li className="muted">
                    None yet — Server logs All / ~¾ / ~½ / little / none on tray collect.
                  </li>
                ) : (
                  patientTrayIntakes.map((r) => (
                    <li key={r.id}>
                      {r.timeLabel}: {r.mealSlot} · ate {plateIntakeLabel(r.plateIntake)}
                      {r.visionAnalysis ? (
                        <PlateVisionResult analysis={r.visionAnalysis} />
                      ) : null}
                    </li>
                  ))
                )}
              </ul>

              <h3>{t('dietitian_feedback')}</h3>
              <ul className="history-list">
                {patientFeedback.length === 0 ? (
                  <li className="muted">No feedback yet</li>
                ) : (
                  patientFeedback.map((f) => (
                    <li key={f.id}>
                      {f.timeLabel}: rating {f.rating}/5
                      {f.happiness != null ? ` · happy ${f.happiness}/5` : ''} · spice {f.spice} ·
                      fullness {f.intake} ·{' '}
                      {f.comment || ''}
                    </li>
                  ))
                )}
              </ul>

              <h3>{t('dietitian_approved')}</h3>
              <ul className="history-list">
                {mealPlans
                  .filter((m) => m.patientId === patientId && m.status === 'approved')
                  .slice(0, 5)
                  .map((m) => (
                    <li key={m.id}>
                      {m.mealDate} {m.mealSlot} · {m.items?.length} items
                      {m.superseded ? ' · superseded' : ''}
                    </li>
                  ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </AppShell>
  )
}
