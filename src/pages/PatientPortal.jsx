import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import { MEAL_SLOTS, getFood } from '../data/foodDatabase'
import {
  cravingFoodOptions,
  detectFoodIdFromCraving,
  recommendDishes,
} from '../data/dishRecommendations'
import { PREF_DUO_QUESTIONS, prefsFromDuoAnswers } from '../data/patientQuiz'
import { useHospital } from '../hooks/useHospital'
import { formatAllergyList, formatWardLabel } from '../data/patientPrefs'
import { useI18n } from '../i18n/I18nContext'
import { useNavFocus } from '../NavFocusContext'

const VEG_DISLIKE_CHIPS = ['Soya', 'Dairy', 'Onion', 'Garlic', 'Mushroom', 'Paneer', 'Brinjal']
const NON_VEG_DISLIKE_CHIPS = ['Egg', 'Fish', 'Chicken', 'Mutton']
const NON_VEG_DISLIKE_KEYS = new Set([
  ...NON_VEG_DISLIKE_CHIPS.map((c) => c.toLowerCase()),
  'meat',
  'seafood',
  'prawn',
  'shrimp',
  'mutton',
  'lamb',
  'beef',
  'pork',
  'bacon',
  'non-veg',
  'nonveg',
])

function isNonVegDislike(token) {
  const t = token.trim().toLowerCase()
  if (!t) return false
  if (NON_VEG_DISLIKE_KEYS.has(t)) return true
  return [...NON_VEG_DISLIKE_KEYS].some((k) => t.includes(k))
}

function parseDislikes(raw) {
  return String(raw || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

function stripNonVegDislikes(list) {
  return list.filter((d) => !isNonVegDislike(d))
}

function joinDislikes(list) {
  return list.join(', ')
}

const INTAKE_OPTS = [
  { value: 'stuffed', label: 'Stuffed', hint: 'Too full' },
  { value: 'full', label: 'Full', hint: 'Comfortably full' },
  { value: 'satisfied', label: 'Just right', hint: 'Not hungry' },
  { value: 'still_hungry', label: 'Still hungry', hint: 'Want more' },
  { value: 'empty', label: 'Empty', hint: 'Very hungry' },
]
const SPICE_OPTS = [
  { value: 'too_spicy', label: 'Too spicy' },
  { value: 'just_right', label: 'Just right' },
  { value: 'bland', label: 'Too mild' },
]

function mealLabel(items) {
  return (items || [])
    .map((i) => getFood(i.foodId)?.name)
    .filter(Boolean)
    .join(', ')
}

export default function PatientPortal() {
  const { t } = useI18n()
  const {
    patients,
    kitchenTickets,
    mealPlans,
    setPatientPrefs,
    submitFeedback,
    submitDishChoiceRequest,
    dishChoiceRequests,
    dischargePlans,
    patientPrefs,
    todayStr,
  } = useHospital()

  const admitted = patients.filter((p) => p.admissionStatus !== 'discharged')
  const discharged = patients.filter((p) => p.admissionStatus === 'discharged')
  const [patientId, setPatientId] = useState(() => admitted[0]?.id || discharged[0]?.id || '')
  const [step, setStep] = useState('prefs')

  const patient =
    patients.find((p) => p.id === patientId) || admitted[0] || discharged[0]
  const activeId = patient?.id || ''
  const isDischarged = patient?.admissionStatus === 'discharged'
  const homePlan =
    (dischargePlans || []).find((d) => d.patientId === activeId && d.status === 'active') || null
  const prefs = patientPrefs[activeId] || {}

  const [vegetarian, setVegetarian] = useState(!!prefs.vegetarian)
  const [dislikes, setDislikes] = useState((prefs.dislikes || []).join(', '))
  const [notes, setNotes] = useState(prefs.notes || '')
  const [spicePref, setSpicePref] = useState(prefs.spice || 'mild')
  const [prefMsg, setPrefMsg] = useState('')
  const [fbMsg, setFbMsg] = useState('')
  const [craveMsg, setCraveMsg] = useState('')

  const [duoPhase, setDuoPhase] = useState('ready') // ready | quiz | done
  const [duoIndex, setDuoIndex] = useState(0)
  const [duoAnswers, setDuoAnswers] = useState({})
  const [duoFeedback, setDuoFeedback] = useState(null)
  const [duoStreak, setDuoStreak] = useState(0)

  const delivered = kitchenTickets.filter(
    (t) => t.patientId === activeId && t.prepStatus === 'delivered' && !t.superseded,
  )
  const upcoming = mealPlans.filter(
    (m) => m.patientId === activeId && m.status === 'approved' && !m.superseded,
  )
  const myDishRequests = (dishChoiceRequests || []).filter((r) => r.patientId === activeId)
  const pendingDishCount = myDishRequests.filter((r) => r.status === 'pending_dietitian').length

  const [ticketId, setTicketId] = useState('')
  const [rating, setRating] = useState(4)
  const [happiness, setHappiness] = useState(4)
  const [spice, setSpice] = useState('just_right')
  const [intake, setIntake] = useState('satisfied')
  const [comment, setComment] = useState('')

  const HAPPINESS_OPTS = [
    { value: 1, emoji: '😔', label: t('happy_1') },
    { value: 2, emoji: '😐', label: t('happy_2') },
    { value: 3, emoji: '🙂', label: t('happy_3') },
    { value: 4, emoji: '😊', label: t('happy_4') },
    { value: 5, emoji: '🤩', label: t('happy_5') },
  ]

  const [cravingText, setCravingText] = useState('')
  const [craveFoodId, setCraveFoodId] = useState('')
  const [craveSlot, setCraveSlot] = useState('lunch')
  const [pickedDishes, setPickedDishes] = useState([])
  const { focus, clearFocus } = useNavFocus()

  useEffect(() => {
    if (!focus?.patientId) return
    setPatientId(focus.patientId)
    if (focus.type === 'dish_choice') setStep('crave')
    else if (focus.type === 'discharge') setStep('prefs')
    clearFocus()
  }, [focus?.id])

  const dislikeList = parseDislikes(dislikes)

  const dislikeChips = vegetarian
    ? VEG_DISLIKE_CHIPS
    : [...VEG_DISLIKE_CHIPS, ...NON_VEG_DISLIKE_CHIPS]

  useEffect(() => {
    if (!patientId && admitted[0]?.id) setPatientId(admitted[0].id)
  }, [admitted, patientId])

  useEffect(() => {
    const nextPrefs = patientPrefs[activeId] || {}
    const nextVeg = !!nextPrefs.vegetarian
    const nextDislikes = nextPrefs.dislikes || []
    setVegetarian(nextVeg)
    setDislikes(
      joinDislikes(nextVeg ? stripNonVegDislikes(nextDislikes) : nextDislikes),
    )
    setNotes(nextPrefs.notes || '')
    setSpicePref(nextPrefs.spice || 'mild')
    setPrefMsg('')
    setFbMsg('')
    setCraveMsg('')
    setTicketId('')
    setComment('')
    setCravingText('')
    setCraveFoodId('')
    setPickedDishes([])
    setDuoPhase(nextPrefs.duoAnswers ? 'done' : 'ready')
    setDuoIndex(0)
    setDuoAnswers(nextPrefs.duoAnswers || {})
    setDuoFeedback(null)
    setDuoStreak(0)
    setStep('prefs')
  }, [activeId, patientPrefs])

  const foodOptions = useMemo(
    () => cravingFoodOptions({ vegetarian }),
    [vegetarian],
  )

  const recommendations = useMemo(() => {
    const foodId = craveFoodId || detectFoodIdFromCraving(cravingText)
    return recommendDishes({
      cravingText,
      foodId,
      vegetarian,
      allergies: patient?.allergies || [],
      mealSlot: craveSlot,
      limit: 5,
    })
  }, [cravingText, craveFoodId, vegetarian, patient?.allergies, craveSlot])

  const toggleDishPick = (dishId) => {
    setPickedDishes((prev) =>
      prev.includes(dishId) ? prev.filter((id) => id !== dishId) : [...prev, dishId].slice(0, 3),
    )
  }

  const sendDishChoice = (e) => {
    e.preventDefault()
    if (!activeId) return
    if (!recommendations.foodId || recommendations.dishes.length === 0) {
      setCraveMsg('Type a craving like “I want paneer today” or pick a food item.')
      return
    }
    if (pickedDishes.length === 0) {
      setCraveMsg('Pick at least one recommended dish to send to the dietitian.')
      return
    }
    const selected = recommendations.dishes.filter((d) => pickedDishes.includes(d.id))
    submitDishChoiceRequest({
      patientId: activeId,
      cravingText:
        cravingText.trim() ||
        `I feel like having ${recommendations.food?.name || recommendations.foodId}`,
      foodId: recommendations.foodId,
      foodName: recommendations.food?.name || recommendations.foodId,
      mealSlot: craveSlot,
      mealDate: todayStr(),
      recommendedDishIds: recommendations.dishes.map((d) => d.id),
      selectedDishIds: selected.map((d) => d.id),
      selectedDishNames: selected.map((d) => d.name),
    })
    setCraveMsg(
      'Sent to dietitian for urgent validation. Until they confirm, kitchen will cook the prescribed plan.',
    )
    setPickedDishes([])
  }

  useEffect(() => {
    if (delivered[0]?.id && !ticketId) setTicketId(delivered[0].id)
  }, [delivered, ticketId])

  // If veg is on, never keep non-veg tokens in the free-text field (e.g. leftover "fish").
  useEffect(() => {
    if (!vegetarian) return
    const cleaned = stripNonVegDislikes(parseDislikes(dislikes))
    const current = parseDislikes(dislikes)
    if (cleaned.length !== current.length) {
      setDislikes(joinDislikes(cleaned))
    }
  }, [vegetarian, dislikes])

  const setVegetarianOn = (on) => {
    setVegetarian(on)
    if (on) setDislikes(joinDislikes(stripNonVegDislikes(dislikeList)))
  }

  const onDislikesInput = (value) => {
    if (!vegetarian) {
      setDislikes(value)
      return
    }
    const trailing = /,\s*$/.test(value)
    const cleaned = stripNonVegDislikes(parseDislikes(value))
    setDislikes(joinDislikes(cleaned) + (trailing && cleaned.length ? ', ' : ''))
  }

  const toggleDislike = (chip) => {
    if (vegetarian && isNonVegDislike(chip)) return
    const set = new Set(dislikeList.map((d) => d.toLowerCase()))
    const key = chip.toLowerCase()
    if (set.has(key)) {
      setDislikes(joinDislikes(dislikeList.filter((d) => d.toLowerCase() !== key)))
    } else {
      setDislikes(joinDislikes([...dislikeList, chip]))
    }
  }

  const applyDuoToForm = (answers) => {
    const mapped = prefsFromDuoAnswers(answers)
    setVegetarian(mapped.vegetarian)
    setDislikes(joinDislikes(mapped.dislikes))
    setSpicePref(mapped.spice)
    setNotes((prev) => {
      const bits = [mapped.notes, prev].filter(Boolean)
      return [...new Set(bits.join('; ').split(';').map((s) => s.trim()).filter(Boolean))].join(
        '; ',
      )
    })
  }

  const answerDuo = (yes) => {
    const question = PREF_DUO_QUESTIONS[duoIndex]
    if (!question || duoFeedback) return
    setDuoFeedback(yes ? 'yes' : 'no')
    setDuoStreak((s) => s + 1)
    const nextAnswers = { ...duoAnswers, [question.id]: yes }
    window.setTimeout(() => {
      setDuoAnswers(nextAnswers)
      setDuoFeedback(null)
      if (duoIndex >= PREF_DUO_QUESTIONS.length - 1) {
        applyDuoToForm(nextAnswers)
        setDuoPhase('done')
        setPrefMsg('Quick quiz done — tweak chips below if needed, then Save preferences.')
      } else {
        setDuoIndex((i) => i + 1)
      }
    }, 380)
  }

  const restartDuo = () => {
    setDuoPhase('quiz')
    setDuoIndex(0)
    setDuoAnswers({})
    setDuoFeedback(null)
    setDuoStreak(0)
  }

  const savePrefs = (e) => {
    e.preventDefault()
    if (!activeId) return
    const nextDislikes = vegetarian ? stripNonVegDislikes(dislikeList) : dislikeList
    if (vegetarian) setDislikes(joinDislikes(nextDislikes))
    setPatientPrefs(activeId, {
      vegetarian,
      spice: spicePref,
      dislikes: nextDislikes,
      notes,
      duoAnswers: Object.keys(duoAnswers).length ? duoAnswers : prefs.duoAnswers || {},
    })
    setPrefMsg(t('patient_prefs_saved'))
  }

  const sendFeedback = (e) => {
    e.preventDefault()
    if (!activeId) return
    const tid = ticketId || delivered[0]?.id
    if (!tid) {
      setFbMsg('No delivered meal to rate yet — wait until your tray arrives.')
      return
    }
    submitFeedback({
      patientId: activeId,
      ticketId: tid,
      rating,
      happiness,
      spice,
      intake,
      comment,
    })
    setFbMsg('Thanks — your dietitian can see this and adjust the next tray.')
  }

  const identitySwitcher = (
    <div className="patient-meal-hero">
      <div className="patient-meal-identity">
        <label className="patient-meal-switcher">
          <span>{t('patient_who')}</span>
          <select value={activeId} onChange={(e) => setPatientId(e.target.value)}>
            {admitted.length ? (
              <optgroup label="In hospital">
                {admitted.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {formatWardLabel(p.ward, t)} · {t('bed')} {p.bed}
                  </option>
                ))}
              </optgroup>
            ) : null}
            {discharged.length ? (
              <optgroup label="Discharged · home diet">
                {discharged.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · discharged
                  </option>
                ))}
              </optgroup>
            ) : null}
          </select>
        </label>
        {patient ? (
          <div className="patient-meal-bed">
            <strong>{patient.name}</strong>
            <span>
              {isDischarged
                ? t('patient_discharged_home')
                : `${formatWardLabel(patient.ward, t)} · ${t('bed')} ${patient.bed}`}
            </span>
            <span className="muted tiny">
              {patient.hospitalId}
              {patient.diagnosis ? ` · ${patient.diagnosis}` : ''}
              {(patient.allergies || []).length
                ? ` · ${t('allergies')}: ${formatAllergyList(patient.allergies, t)}`
                : ''}
            </span>
          </div>
        ) : null}
      </div>
      {!isDischarged ? (
        <div className="patient-meal-stats" aria-label="Meal snapshot">
          <div>
            <strong>{upcoming.length}</strong>
            <span>Upcoming</span>
          </div>
          <div>
            <strong>{delivered.length}</strong>
            <span>To rate</span>
          </div>
        </div>
      ) : (
        <div className="patient-meal-stats" aria-label="Home diet">
          <div>
            <strong>Home</strong>
            <span>{t('patient_diet_plan')}</span>
          </div>
        </div>
      )}
    </div>
  )

  if (isDischarged) {
    return (
      <AppShell subtitle={t('patient_discharge_sub')}>
        <section className="page-head">
          <div>
            <p className="eyebrow">{t('patient_discharge_sub')}</p>
            <h1>{t('patient_title')}</h1>
            <p className="lede">
              What your doctor ordered clinically, and the meal pattern your dietitian wants you to
              follow at home.
            </p>
          </div>
        </section>

        {identitySwitcher}

        {homePlan ? (
          <div className="discharge-home">
            <div className="panel discharge-doc-panel">
              <header className="patient-meal-panel-head">
                <h3>Doctor’s recommendations</h3>
                <p>
                  {homePlan.doctor.dietCategoryLabel}
                  {homePlan.doctor.author ? ` · ${homePlan.doctor.author}` : ''}
                </p>
              </header>
              <div className="discharge-chip-row">
                {(homePlan.doctor.recommendations || []).map((c) => (
                  <span key={c} className="discharge-chip">
                    {c}
                  </span>
                ))}
              </div>
              {homePlan.doctor.clinicalNotes ? (
                <p className="discharge-note">{homePlan.doctor.clinicalNotes}</p>
              ) : null}
            </div>

            <div className="panel discharge-diet-panel">
              <header className="patient-meal-panel-head">
                <h3>Dietitian’s home meal pattern</h3>
                <p>
                  Follow this at home
                  {homePlan.dietitian.author ? ` · ${homePlan.dietitian.author}` : ''}
                </p>
              </header>
              {homePlan.dietitian.homeNotes ? (
                <p className="discharge-note">{homePlan.dietitian.homeNotes}</p>
              ) : null}
              <ul className="patient-meal-cards">
                {(homePlan.dietitian.homeMeals || []).map((m, idx) => (
                  <li key={`${m.mealSlot}-${idx}`} className="patient-meal-card">
                    <div className="patient-meal-card-meta">
                      <strong className="discharge-slot">
                        {MEAL_SLOTS.find((s) => s.id === m.mealSlot)?.label || m.mealSlot}
                      </strong>
                      {m.prepNotes ? <span className="pill-ok">{m.prepNotes}</span> : null}
                    </div>
                    <p>{(m.items || []).join(' · ')}</p>
                  </li>
                ))}
              </ul>
              <h3 className="panel-subhead">Daily tips</h3>
              <ul className="discharge-tips">
                {(homePlan.dietitian.dailyTips || []).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              {homePlan.dietitian.followUp ? (
                <p className="muted tiny" style={{ marginTop: '0.75rem' }}>
                  Follow-up: {homePlan.dietitian.followUp}
                </p>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="panel patient-meal-panel">
            <p className="patient-meal-empty">
              Discharged, but no home diet sheet yet — ask the dietitian to issue one before you
              leave.
            </p>
          </div>
        )}
      </AppShell>
    )
  }

  return (
    <AppShell subtitle={t('patient_sub')}>
      <section className="page-head patient-page-hero">
        <div>
          <p className="eyebrow">{t('patient_eyebrow')}</p>
          <h1>{t('patient_title')}</h1>
          <p className="lede">{t('patient_lede')}</p>
        </div>
        <div className="patient-hero-plate" aria-hidden="true">
          <span className="patient-hero-steam s1" />
          <span className="patient-hero-steam s2" />
          <span className="patient-hero-steam s3" />
        </div>
      </section>

      {identitySwitcher}

      <nav className="patient-meal-tabs patient-tabs-fun" aria-label="My meals sections">
        <button
          type="button"
          className={step === 'prefs' ? 'active' : ''}
          onClick={() => setStep('prefs')}
        >
          <span className="tab-num">01</span>
          {t('patient_tab_prefs')}
        </button>
        <button
          type="button"
          className={step === 'crave' ? 'active' : ''}
          onClick={() => setStep('crave')}
        >
          <span className="tab-num">02</span>
          {t('patient_tab_crave')}
          {pendingDishCount ? <em>{pendingDishCount}</em> : null}
        </button>
        <button
          type="button"
          className={step === 'upcoming' ? 'active' : ''}
          onClick={() => setStep('upcoming')}
        >
          <span className="tab-num">03</span>
          {t('patient_tab_upcoming')}
        </button>
        <button
          type="button"
          className={step === 'rate' ? 'active' : ''}
          onClick={() => setStep('rate')}
        >
          <span className="tab-num">04</span>
          {t('patient_tab_rate')}
          {delivered.length ? <em>{delivered.length}</em> : null}
        </button>
      </nav>

      {step === 'prefs' ? (
        <div className="panel patient-meal-panel patient-prefs-stage">
          <div className="prefs-hero" aria-hidden="true">
            <span className="prefs-orb prefs-orb-a" />
            <span className="prefs-orb prefs-orb-b" />
            <span className="prefs-orb prefs-orb-c" />
            <svg className="prefs-hero-plate" viewBox="0 0 120 120" fill="none">
              <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="3" opacity="0.35" />
              <circle cx="60" cy="60" r="34" stroke="currentColor" strokeWidth="2.5" opacity="0.55" />
              <path
                d="M38 62c6 12 18 18 22 18s16-6 22-18"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <header className="patient-meal-panel-head prefs-head">
            <p className="prefs-kicker">{t('patient_prefs_kicker')}</p>
            <h3>{t('patient_prefs_title')}</h3>
            <p>
              Play a quick Yes / No round, then nudge the chips. Your dietitian sees this before
              locking the meal.
            </p>
          </header>

          <div className="prefs-live-tray" aria-live="polite">
            <span className="prefs-live-label">{t('patient_live_signals')}</span>
            <div className="prefs-live-tags">
              <span className={`prefs-live-tag ${vegetarian ? 'on' : ''}`}>
                {vegetarian ? 'Vegetarian' : 'Mixed diet'}
              </span>
              <span className="prefs-live-tag">{spicePref === 'none' ? 'Mild spice' : spicePref === 'medium' ? 'Spicy OK' : 'Spice: mild'}</span>
              {dislikeList.slice(0, 4).map((d) => (
                <span key={d} className="prefs-live-tag skip">
                  Skip {d}
                </span>
              ))}
              {!dislikeList.length ? (
                <span className="prefs-live-tag muted-tag">No skips yet</span>
              ) : null}
            </div>
          </div>

          <div className="patient-duo-block prefs-duo-stage">
            {duoPhase === 'ready' ? (
              <div className="patient-duo-intro prefs-duo-ready">
                <div className="prefs-ready-ring" aria-hidden="true">
                  <span className="prefs-ready-glyph">?</span>
                </div>
                <h4>{t('patient_taste_checkin')}</h4>
                <p className="muted tiny">
                  {PREF_DUO_QUESTIONS.length} taps · builds veg, skips & notes automatically
                </p>
                <button
                  type="button"
                  className="btn btn-primary prefs-start-btn"
                  onClick={() => {
                    setDuoPhase('quiz')
                    setDuoIndex(0)
                    setDuoAnswers({})
                    setDuoFeedback(null)
                    setDuoStreak(0)
                  }}
                >
                  Let’s go
                </button>
              </div>
            ) : null}

            {duoPhase === 'quiz' && PREF_DUO_QUESTIONS[duoIndex] ? (
              <section className="duo-quiz patient-duo-quiz prefs-duo-active">
                <div className="duo-progress-wrap">
                  <div
                    className="duo-progress"
                    style={{
                      '--p': `${((duoIndex + (duoFeedback ? 1 : 0)) / PREF_DUO_QUESTIONS.length) * 100}%`,
                    }}
                  />
                  <div className="duo-meta">
                    <span>
                      {duoIndex + 1} / {PREF_DUO_QUESTIONS.length}
                    </span>
                    <span className="duo-streak">Streak {duoStreak}</span>
                  </div>
                </div>
                <div
                  key={PREF_DUO_QUESTIONS[duoIndex].id}
                  className={`duo-card prefs-q-card ${duoFeedback ? `flash-${duoFeedback}` : ''}`}
                >
                  <div className="prefs-q-badge" aria-hidden="true">
                    {PREF_DUO_QUESTIONS[duoIndex].icon}
                  </div>
                  <h2>{PREF_DUO_QUESTIONS[duoIndex].prompt}</h2>
                  <p className="meal-desc">{PREF_DUO_QUESTIONS[duoIndex].hint}</p>
                </div>
                <div className="duo-actions">
                  <button
                    type="button"
                    className={`duo-btn duo-no ${duoFeedback === 'no' ? 'pressed' : ''}`}
                    onClick={() => answerDuo(false)}
                  >
                    <span className="duo-x">✕</span>
                    No
                  </button>
                  <button
                    type="button"
                    className={`duo-btn duo-yes ${duoFeedback === 'yes' ? 'pressed' : ''}`}
                    onClick={() => answerDuo(true)}
                  >
                    <span className="duo-check">✓</span>
                    Yes
                  </button>
                </div>
              </section>
            ) : null}

            {duoPhase === 'done' ? (
              <div className="patient-duo-done prefs-duo-done">
                <div className="prefs-done-burst" aria-hidden="true" />
                <p>
                  <strong>Nice — taste profile loaded.</strong> Tweak chips below, then save for
                  your dietitian.
                </p>
                <button type="button" className="btn btn-ghost btn-sm" onClick={restartDuo}>
                  Play again
                </button>
              </div>
            ) : null}
          </div>

          <form className="patient-meal-form prefs-form-card" onSubmit={savePrefs}>
            <p className="prefs-form-label">{t('patient_finetune')}</p>
            <button
              type="button"
              className={`patient-toggle prefs-veg-toggle ${vegetarian ? 'on' : ''}`}
              onClick={() => setVegetarianOn(!vegetarian)}
              aria-pressed={vegetarian}
            >
              <span className="patient-toggle-dot" />
              <span className="prefs-veg-copy">
                <strong>{t('patient_veg_only')}</strong>
                <em>{vegetarian ? 'Plant-forward tray' : 'Meat / egg / fish allowed'}</em>
              </span>
            </button>

            <div className="patient-field">
              <span className="patient-field-label">
                Tap what to skip — {vegetarian ? 'veg list' : 'full list'}
              </span>
              <div className="chip-row prefs-chip-row">
                {dislikeChips.map((chip, i) => {
                  const on = dislikeList.some((d) => d.toLowerCase() === chip.toLowerCase())
                  return (
                    <button
                      key={chip}
                      type="button"
                      style={{ '--chip-i': i }}
                      className={`chip-toggle prefs-chip ${on ? 'active' : ''}`}
                      onClick={() => toggleDislike(chip)}
                    >
                      {chip}
                    </button>
                  )
                })}
              </div>
              <input
                value={dislikes}
                onChange={(e) => onDislikesInput(e.target.value)}
                placeholder={
                  vegetarian
                    ? 'Other veg dislikes, comma-separated'
                    : 'Or type other dislikes, comma-separated'
                }
              />
            </div>

            <label className="patient-field">
              <span className="patient-field-label">{t('patient_notes_label')}</span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Prefer soft texture, warm soups…"
              />
            </label>

            <button type="submit" className="btn btn-primary patient-meal-cta prefs-save-btn">
              {t('patient_save_prefs')}
            </button>
            {prefMsg ? <p className="patient-meal-toast prefs-toast">{prefMsg}</p> : null}
          </form>
        </div>
      ) : null}

      {step === 'crave' ? (
        <div className="panel patient-meal-panel">
          <header className="patient-meal-panel-head">
            <h3>{t('patient_crave_title')}</h3>
            <p>
              Patients do not free-order the kitchen. Type a craving (e.g. “I want paneer today”);
              we show 4–5 dishes; the <strong>dietitian must approve</strong> before kitchen
              changes the tray (clinician-gated by design). Phase 2: choose only from a locked
              approved menu.
            </p>
          </header>
          <form className="patient-meal-form" onSubmit={sendDishChoice}>
            <label className="patient-field">
              <span className="patient-field-label">Tell us in your words</span>
              <input
                value={cravingText}
                onChange={(e) => {
                  setCravingText(e.target.value)
                  setCraveMsg('')
                  const detected = detectFoodIdFromCraving(e.target.value)
                  if (detected) setCraveFoodId(detected)
                }}
                placeholder="e.g. I want paneer today"
              />
            </label>

            <div className="field-row">
              <label className="patient-field">
                <span className="patient-field-label">Or pick food item</span>
                <select
                  value={craveFoodId}
                  onChange={(e) => {
                    setCraveFoodId(e.target.value)
                    setPickedDishes([])
                    setCraveMsg('')
                  }}
                >
                  <option value="">Select…</option>
                  {foodOptions.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                      {f.veg ? '' : ' (non-veg)'}
                    </option>
                  ))}
                </select>
              </label>
              <label className="patient-field">
                <span className="patient-field-label">Meal</span>
                <select value={craveSlot} onChange={(e) => setCraveSlot(e.target.value)}>
                  {MEAL_SLOTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {recommendations.foodId ? (
              <div className="patient-field">
                <span className="patient-field-label">
                  {recommendations.dishes.length} dishes with{' '}
                  {recommendations.food?.name || recommendations.foodId} — pick up to 3
                </span>
                {recommendations.dishes.length === 0 ? (
                  <p className="patient-meal-empty">
                    No safe dishes for this item with your veg/allergy filters.
                  </p>
                ) : (
                  <ul className="patient-dish-grid">
                    {recommendations.dishes.map((d) => {
                      const on = pickedDishes.includes(d.id)
                      return (
                        <li key={d.id}>
                          <button
                            type="button"
                            className={`patient-dish-card ${on ? 'active' : ''}`}
                            onClick={() => toggleDishPick(d.id)}
                          >
                            <strong>{d.name}</strong>
                            <span>{d.blurb}</span>
                            <em>{on ? 'Selected' : 'Tap to select'}</em>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            ) : (
              <p className="patient-meal-empty">
                Tip: try “paneer”, “dal”, “chicken soup”, “khichdi”, “curd”…
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary patient-meal-cta"
              disabled={!pickedDishes.length}
            >
              Send choice to dietitian
            </button>
            {craveMsg ? <p className="patient-meal-toast">{craveMsg}</p> : null}
          </form>

          {myDishRequests.length ? (
            <>
              <h3 className="panel-subhead">Your recent requests</h3>
              <ul className="history-list">
                {myDishRequests.slice(0, 5).map((r) => (
                  <li key={r.id}>
                    {r.timeLabel}: {r.foodName} → {r.selectedDishNames.join(', ')} ·{' '}
                    <strong>{r.status.replace('_', ' ')}</strong>
                    {r.dietitianNote ? ` — ${r.dietitianNote}` : ''}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}

      {step === 'upcoming' ? (
        <div className="panel patient-meal-panel">
          <header className="patient-meal-panel-head">
            <h3>{t('patient_upcoming_title')}</h3>
            <p>{t('patient_upcoming_sub')}</p>
          </header>
          {upcoming.length === 0 ? (
            <p className="patient-meal-empty">No approved meals yet — check back after the dietitian plan.</p>
          ) : (
            <ul className="patient-meal-cards">
              {upcoming.map((m) => (
                <li key={m.id} className="patient-meal-card">
                  <div className="patient-meal-card-meta">
                    <strong>
                      {m.mealSlot} · {m.mealDate}
                    </strong>
                    <span className="pill-ok">Approved</span>
                  </div>
                  <p>{mealLabel(m.items) || 'Tray items pending'}</p>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => setStep('rate')}>
            Rate a delivered meal →
          </button>
        </div>
      ) : null}

      {step === 'rate' ? (
        <div className="panel patient-meal-panel">
          <header className="patient-meal-panel-head">
            <h3>{t('patient_rate_title')}</h3>
            <p>{t('patient_rate_sub')}</p>
          </header>
          <form className="patient-meal-form" onSubmit={sendFeedback}>
            <div className="patient-field">
              <span className="patient-field-label">Which tray?</span>
              {delivered.length === 0 ? (
                <p className="patient-meal-empty">Nothing delivered yet for this bed.</p>
              ) : (
                <div className="patient-meal-pick">
                  {delivered.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`patient-meal-pick-btn ${ticketId === t.id ? 'active' : ''}`}
                      onClick={() => setTicketId(t.id)}
                    >
                      <strong>
                        {t.mealSlot} · {t.mealDate}
                      </strong>
                      <span>{t('patient_delivered')}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="patient-field">
              <span className="patient-field-label">{t('patient_taste_rating')}</span>
              <div className="patient-stars" role="group" aria-label="Rating 1 to 5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`patient-star ${rating >= n ? 'on' : ''}`}
                    onClick={() => setRating(n)}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="patient-field">
              <span className="patient-field-label">{t('patient_happiness')}</span>
              <div className="happiness-index" role="group" aria-label={t('patient_happiness')}>
                {HAPPINESS_OPTS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    className={`happiness-chip${happiness === o.value ? ' is-active' : ''}`}
                    onClick={() => setHappiness(o.value)}
                    aria-pressed={happiness === o.value}
                    aria-label={`${o.value}: ${o.label}`}
                  >
                    <span className="happiness-emoji" aria-hidden="true">
                      {o.emoji}
                    </span>
                    <span className="happiness-label">{o.label}</span>
                  </button>
                ))}
              </div>
              <p className="happiness-score muted tiny">
                {t('patient_happiness_score', { score: happiness })}
              </p>
            </div>

            <div className="patient-field">
              <span className="patient-field-label">{t('patient_spice_level')}</span>
              <div className="chip-row">
                {SPICE_OPTS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    className={`chip-toggle ${spice === o.value ? 'active' : ''}`}
                    onClick={() => setSpice(o.value)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="patient-field">
              <span className="patient-field-label">{t('patient_fullness')}</span>
              <div className="patient-intake">
                {INTAKE_OPTS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    className={`patient-intake-btn ${intake === o.value ? 'active' : ''}`}
                    onClick={() => setIntake(o.value)}
                  >
                    <strong>{o.label}</strong>
                    <span>{o.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="patient-field">
              <span className="patient-field-label">{t('patient_comment')}</span>
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Too cold, loved the dal…"
              />
            </label>

            <button type="submit" className="btn btn-primary patient-meal-cta" disabled={!delivered.length}>
              Submit feedback
            </button>
            {fbMsg ? <p className="patient-meal-toast">{fbMsg}</p> : null}
          </form>
        </div>
      ) : null}
    </AppShell>
  )
}
