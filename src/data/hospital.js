import { buildDischargePlan } from './dischargeGuidance'
import {
  getBlenderised,
  getEnteralFormula,
  isTubeRoute,
} from './enteralNutrition'
import { foodsForTexture, getFood, isLiquidTexture } from './foodDatabase'
import { foodConflictsWithPrefs } from './patientPrefs'
import { buildSeedWeightHistory } from './weightTrend'

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

function nowIso() {
  return new Date().toISOString()
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function timeLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const ACCESS_TOKENS = {
  'p-meera': '247f9cdd5654127f',
  'p-npo': 'aa736c167f331492',
  'p-ananya': 'c1136f1e059d1ccb',
  'p-rahul': '4edc7f29a6b36cfc',
  'p-fatima': 'da0608e51d7dc563',
  'p-arjun': '8c5551ec03112c4a',
  'p-sita': '802fd4738be79dad',
  'p-vikram': 'd11f31c0c2babca1',
  'p-leela': 'f6b31171d70de4b0',
  'p-omar': '5dd995648b4f61bc',
  'p-neha': 'a084ae5dfbaa985f',
}

const seedPatientsRaw = [
  {
    id: 'p-meera',
    hospitalId: 'RM-3311',
    name: 'Meera Iyer',
    age: 58,
    sex: 'F',
    ward: 'Ward 4C',
    bed: '08',
    heightCm: 158,
    weightKg: 55,
    diagnosis: 'CKD Stage 3',
    comorbidities: ['Hypertension'],
    allergies: ['nuts'],
    admissionStatus: 'admitted',
    labs: { creatinine: '1.8', potassium: '4.6', glucose: '110' },
    notes: 'Demo E2E patient — renal oral diet',
  },
  {
    id: 'p-npo',
    hospitalId: 'RM-1042',
    name: 'Joseph D’Souza',
    age: 62,
    sex: 'M',
    ward: 'ICU-1',
    bed: '02',
    heightCm: 170,
    weightKg: 68,
    diagnosis: 'Post-op ileus',
    comorbidities: [],
    allergies: [],
    admissionStatus: 'admitted',
    labs: {},
    notes: 'Safeguard demo — NPO / enteral flag',
  },
  {
    id: 'p-ananya',
    hospitalId: 'RM-2201',
    name: 'Ananya Deshmukh',
    age: 45,
    sex: 'F',
    ward: 'Ward 2A',
    bed: '12',
    heightCm: 162,
    weightKg: 72,
    diagnosis: 'Type 2 Diabetes Mellitus',
    comorbidities: ['Obesity'],
    allergies: [],
    admissionStatus: 'admitted',
    labs: { glucose: '186', hba1c: '8.2' },
    notes: 'Diabetic diet — carb-controlled',
  },
  {
    id: 'p-rahul',
    hospitalId: 'RM-1188',
    name: 'Rahul Kapoor',
    age: 54,
    sex: 'M',
    ward: 'CCU',
    bed: '04',
    heightCm: 175,
    weightKg: 82,
    diagnosis: 'ACS / NSTEMI',
    comorbidities: ['Dyslipidemia', 'Hypertension'],
    allergies: ['seafood'],
    admissionStatus: 'admitted',
    labs: { troponin: 'elevated', cholesterol: '240' },
    notes: 'Cardiac Na-restricted diet',
  },
  {
    id: 'p-fatima',
    hospitalId: 'RM-4410',
    name: 'Fatima Sheikh',
    age: 49,
    sex: 'F',
    ward: 'Ward 5B',
    bed: '03',
    heightCm: 155,
    weightKg: 58,
    diagnosis: 'Decompensated cirrhosis',
    comorbidities: ['Portal hypertension'],
    allergies: [],
    admissionStatus: 'admitted',
    labs: { bilirubin: '3.2', albumin: '2.8' },
    notes: 'Hepatic diet — soft texture',
  },
  {
    id: 'p-arjun',
    hospitalId: 'RM-3055',
    name: 'Arjun Nair',
    age: 34,
    sex: 'M',
    ward: 'Ward 3A',
    bed: '07',
    heightCm: 178,
    weightKg: 64,
    diagnosis: 'Post-appendectomy day 2',
    comorbidities: [],
    allergies: ['egg'],
    admissionStatus: 'admitted',
    labs: {},
    notes: 'Postoperative soft / advancing oral',
  },
  {
    id: 'p-sita',
    hospitalId: 'RM-5566',
    name: 'Sita Reddy',
    age: 71,
    sex: 'F',
    ward: 'Ward 1B',
    bed: '15',
    heightCm: 150,
    weightKg: 48,
    diagnosis: 'Community-acquired pneumonia',
    comorbidities: ['COPD', 'Frailty'],
    allergies: ['dairy'],
    admissionStatus: 'admitted',
    labs: { wbc: '14.2', spo2: '94%' },
    notes: 'High-protein soft — dairy allergy',
  },
  {
    id: 'p-vikram',
    hospitalId: 'RM-6677',
    name: 'Vikram Joshi',
    age: 28,
    sex: 'M',
    ward: 'Ward 6A',
    bed: '09',
    heightCm: 182,
    weightKg: 76,
    diagnosis: 'Road traffic injury — femur ORIF',
    comorbidities: [],
    allergies: [],
    admissionStatus: 'admitted',
    labs: { hb: '10.1' },
    notes: 'High-protein recovery diet',
  },
  {
    id: 'p-leela',
    hospitalId: 'RM-7788',
    name: 'Leela Banerjee',
    age: 39,
    sex: 'F',
    ward: 'Ward 2C',
    bed: '01',
    heightCm: 160,
    weightKg: 61,
    diagnosis: 'Acute gastritis',
    comorbidities: ['Anemia'],
    allergies: ['gluten'],
    admissionStatus: 'admitted',
    labs: { hb: '9.4' },
    notes: 'Normal / bland — gluten avoid',
  },
  {
    id: 'p-omar',
    hospitalId: 'RM-8899',
    name: 'Omar Khan',
    age: 66,
    sex: 'M',
    ward: 'Ward 4A',
    bed: '11',
    heightCm: 168,
    weightKg: 70,
    diagnosis: 'Ischemic stroke — recovering',
    comorbidities: ['Hypertension', 'T2DM'],
    allergies: [],
    admissionStatus: 'admitted',
    labs: { glucose: '142' },
    notes: 'Puree / soft texture for dysphagia risk',
  },
  {
    id: 'p-neha',
    hospitalId: 'RM-5502',
    name: 'Neha Patil',
    age: 52,
    sex: 'F',
    ward: 'Ward 3A',
    bed: '07',
    heightCm: 156,
    weightKg: 64,
    diagnosis: 'NSTEMI — post cath',
    comorbidities: ['Hypertension', 'Dyslipidemia'],
    allergies: [],
    admissionStatus: 'discharged',
    labs: { troponin: 'falling' },
    notes: 'Demo discharged patient — home cardiac diet',
    dischargedAt: '2026-03-10T10:00:00.000Z',
  },
]

const seedPatients = seedPatientsRaw.map((p) => ({
  ...p,
  accessToken: ACCESS_TOKENS[p.id] || uid('tok').replace(/^tok-/, ''),
  wristbandId: `WB-${String(p.hospitalId || '').replace(/\D/g, '') || '0000'}`,
  weightHistory: buildSeedWeightHistory(p),
}))

function createHospitalStore() {
  const seedRxNpo = {
    id: 'rx-npo-seed',
    version: 1,
    patientId: 'p-npo',
    dietCategory: 'postop',
    oralIntakeStatus: 'npo',
    feedingRoute: 'ng',
    routeAuthorization: 'permitted',
    texture: 'liquid',
    restrictions: [],
    clinicalNotes: 'NPO for ileus — enteral when cleared',
    npoScope: 'all oral solids and liquids',
    author: 'Doctor Seed',
    effectiveAt: nowIso(),
    reviewAt: '',
    superseded: false,
    supersededAt: null,
  }

  const seedRxExtras = [
    {
      id: 'rx-ananya-seed',
      version: 1,
      patientId: 'p-ananya',
      dietCategory: 'diabetic',
      oralIntakeStatus: 'allowed',
      feedingRoute: 'oral',
      routeAuthorization: 'permitted',
      texture: 'regular',
      restrictions: ['low_sugar'],
      clinicalNotes: 'Carb-controlled diabetic diet',
      clinicalFlags: 'Phase 2 mock: no lab auto-sync yet — keep carbs per meal cap.',
      carbCapGMeal: '45',
      fluidLimitMlDay: '',
      npoScope: '',
      author: 'Doctor Seed',
      effectiveAt: nowIso(),
      reviewAt: '',
      superseded: false,
      supersededAt: null,
    },
    {
      id: 'rx-rahul-seed',
      version: 1,
      patientId: 'p-rahul',
      dietCategory: 'cardiac',
      oralIntakeStatus: 'allowed',
      feedingRoute: 'oral',
      routeAuthorization: 'permitted',
      texture: 'soft',
      restrictions: ['low_sodium'],
      clinicalNotes: 'Cardiac low-Na; avoid seafood (allergy)',
      npoScope: '',
      author: 'Doctor Seed',
      effectiveAt: nowIso(),
      reviewAt: '',
      superseded: false,
      supersededAt: null,
    },
    {
      id: 'rx-sita-seed',
      version: 1,
      patientId: 'p-sita',
      dietCategory: 'high_protein',
      oralIntakeStatus: 'allowed',
      feedingRoute: 'oral',
      routeAuthorization: 'permitted',
      texture: 'soft',
      restrictions: ['no_dairy'],
      clinicalNotes: 'High protein soft; dairy allergy',
      npoScope: '',
      author: 'Doctor Seed',
      effectiveAt: nowIso(),
      reviewAt: '',
      superseded: false,
      supersededAt: null,
    },
    {
      id: 'rx-omar-seed',
      version: 1,
      patientId: 'p-omar',
      dietCategory: 'diabetic',
      oralIntakeStatus: 'allowed',
      feedingRoute: 'oral',
      routeAuthorization: 'permitted',
      texture: 'puree',
      restrictions: [],
      clinicalNotes: 'Puree for safe swallow; diabetic-aware',
      npoScope: '',
      author: 'Doctor Seed',
      effectiveAt: nowIso(),
      reviewAt: '',
      superseded: false,
      supersededAt: null,
    },
    {
      id: 'rx-neha-seed',
      version: 1,
      patientId: 'p-neha',
      dietCategory: 'cardiac',
      oralIntakeStatus: 'allowed',
      feedingRoute: 'oral',
      routeAuthorization: 'permitted',
      texture: 'soft',
      restrictions: ['low_sodium', 'low_fat'],
      clinicalNotes: 'Post-ACS: low salt, low fat, soft diet for 2 weeks at home',
      npoScope: '',
      author: 'Dr. Shah',
      effectiveAt: nowIso(),
      reviewAt: '',
      superseded: false,
      supersededAt: null,
    },
    {
      id: 'rx-meera-seed',
      version: 1,
      patientId: 'p-meera',
      dietCategory: 'renal',
      oralIntakeStatus: 'allowed',
      feedingRoute: 'oral',
      routeAuthorization: 'permitted',
      texture: 'soft',
      restrictions: ['low_sodium', 'low_potassium'],
      clinicalNotes: 'CKD Stage 3 — renal oral diet, soft texture',
      clinicalFlags:
        'Phase 2 mock: watch serum K+ (4.6). Avoid high-K fruits/GLV excess. No warfarin on chart.',
      fluidLimitMlDay: '1500',
      carbCapGMeal: '',
      npoScope: '',
      author: 'Doctor Seed',
      effectiveAt: nowIso(),
      reviewAt: '',
      superseded: false,
      supersededAt: null,
    },
  ]

  const seedDischargeNeha = {
    id: 'dcp-neha',
    ...buildDischargePlan({
      patient: seedPatients.find((p) => p.id === 'p-neha'),
      rx: seedRxExtras.find((r) => r.id === 'rx-neha-seed'),
      mealPlans: [],
      dietitianHomeNotes:
        'At home: low-salt soft meals for 2 weeks. Use the lunch/dinner pattern below. No outside fried food; walk as cardiology advised.',
      author: 'Dietitian Rao',
    }),
    status: 'active',
  }

  let state = {
    patients: seedPatients,
    prescriptions: [seedRxNpo, ...seedRxExtras],
    mealPlans: [],
    kitchenTickets: [],
    deliveryAttempts: [],
    patientPrefs: {
      'p-meera': {
        vegetarian: true,
        spice: 'mild',
        dislikes: ['fish'],
        notes: 'Prefer soft texture',
        updatedAt: nowIso(),
      },
      'p-ananya': {
        vegetarian: true,
        spice: 'mild',
        dislikes: ['sweets'],
        notes: 'Small frequent meals',
        updatedAt: nowIso(),
      },
      'p-rahul': {
        vegetarian: false,
        spice: 'mild',
        dislikes: [],
        notes: 'No fried food',
        updatedAt: nowIso(),
      },
      'p-sita': {
        vegetarian: true,
        spice: 'bland',
        dislikes: ['milk', 'curd'],
        notes: 'Dairy allergy — use tofu/dal',
        updatedAt: nowIso(),
      },
      'p-omar': {
        vegetarian: false,
        spice: 'mild',
        dislikes: [],
        notes: 'Needs puree consistency',
        updatedAt: nowIso(),
      },
    },
    feedback: [],
    trayIntakes: [],
    dishChoiceRequests: [],
    dischargePlans: [seedDischargeNeha],
    doctorNotes: {},
    shortageRequests: [],
    notifications: [],
  }

  const listeners = new Set()
  const emit = () => listeners.forEach((fn) => fn(state))

  const notify = (recipientRoles, type, message, meta = {}) => {
    const batch = (Array.isArray(recipientRoles) ? recipientRoles : [recipientRoles]).map((role) => ({
      id: uid('n'),
      recipientRole: role,
      type,
      message,
      meta,
      read: false,
      createdAt: nowIso(),
      timeLabel: timeLabel(),
      simulated: true,
    }))
    state = { ...state, notifications: [...batch, ...state.notifications] }
  }

  const getActivePrescription = (patientId) =>
    state.prescriptions.find((p) => p.patientId === patientId && !p.superseded)

  const getActiveMealPlan = (patientId, mealSlot, mealDate) =>
    state.mealPlans.find(
      (m) =>
        m.patientId === patientId &&
        m.mealSlot === mealSlot &&
        m.mealDate === mealDate &&
        m.status === 'approved' &&
        !m.superseded,
    )

  return {
    getState: () => state,
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },

    getActivePrescription,
    getActiveMealPlan,

    addPatient(patient) {
      const hospitalId = patient.hospitalId || `RM-${Math.floor(1000 + Math.random() * 9000)}`
      const base = {
        age: 50,
        sex: 'M',
        allergies: [],
        comorbidities: [],
        admissionStatus: 'admitted',
        labs: {},
        weightKg: 60,
        ...patient,
        id: patient.id || uid('p'),
        hospitalId,
        accessToken: patient.accessToken || uid('tok').replace(/^tok-/, ''),
        wristbandId: patient.wristbandId || `WB-${String(hospitalId).replace(/\D/g, '')}`,
      }
      const next = {
        ...base,
        weightHistory: patient.weightHistory || buildSeedWeightHistory(base),
      }
      state = { ...state, patients: [next, ...state.patients] }
      emit()
      return next
    },

    /** Append / update today's weight reading and refresh current weightKg. */
    recordPatientWeight(patientId, kg) {
      const value = Number(kg)
      if (!Number.isFinite(value) || value < 20 || value > 250) {
        return { error: 'Enter a valid weight (20–250 kg)' }
      }
      const today = todayStr()
      const patients = state.patients.map((p) => {
        if (p.id !== patientId) return p
        const hist = Array.isArray(p.weightHistory) ? [...p.weightHistory] : buildSeedWeightHistory(p)
        const idx = hist.findIndex((h) => String(h.date).slice(0, 10) === today)
        if (idx >= 0) hist[idx] = { date: today, kg: Number(value.toFixed(1)) }
        else hist.push({ date: today, kg: Number(value.toFixed(1)) })
        hist.sort((a, b) => String(a.date).localeCompare(String(b.date)))
        return {
          ...p,
          weightKg: Number(value.toFixed(1)),
          weightHistory: hist,
        }
      })
      state = { ...state, patients }
      const patient = patients.find((p) => p.id === patientId)
      notify(
        ['doctor', 'dietitian'],
        'weight',
        `Weight logged · ${patient?.name || patientId}: ${value.toFixed(1)} kg`,
        { patientId },
      )
      emit()
      return { ok: true, patient }
    },

    /** Resolve bedside QR token → patient (never trust guessable p-* IDs alone). */
    resolveAccessToken(tokenOrId) {
      const raw = String(tokenOrId || '').trim()
      if (!raw) return null
      const byToken = state.patients.find((p) => p.accessToken === raw)
      if (byToken) return byToken
      // Legacy demo: allow staff-only open by internal id after login
      return state.patients.find((p) => p.id === raw) || null
    },

    /** Create new prescription version; supersede previous; invalidate incompatible tickets */
    createPrescription(payload) {
      const patientId = payload.patientId
      const prev = getActivePrescription(patientId)
      let prescriptions = state.prescriptions
      if (prev) {
        prescriptions = prescriptions.map((p) =>
          p.id === prev.id ? { ...p, superseded: true, supersededAt: nowIso() } : p,
        )
      }

      const rx = {
        id: uid('rx'),
        version: (prev?.version || 0) + 1,
        patientId,
        dietCategory: payload.dietCategory || 'normal',
        oralIntakeStatus: payload.oralIntakeStatus || 'allowed',
        feedingRoute: payload.feedingRoute || 'oral',
        routeAuthorization: payload.routeAuthorization || 'permitted',
        texture: payload.texture || 'regular',
        restrictions: payload.restrictions || [],
        clinicalNotes: payload.clinicalNotes || '',
        clinicalFlags: payload.clinicalFlags || '',
        fluidLimitMlDay: payload.fluidLimitMlDay || '',
        carbCapGMeal: payload.carbCapGMeal || '',
        npoScope: payload.npoScope || '',
        author: payload.author || 'Doctor Demo',
        effectiveAt: nowIso(),
        reviewAt: payload.reviewAt || '',
        superseded: false,
        supersededAt: null,
      }

      let kitchenTickets = state.kitchenTickets
      let cancelled = 0
      if (prev) {
        kitchenTickets = kitchenTickets.map((t) => {
          if (
            t.patientId === patientId &&
            !t.superseded &&
            !['delivered'].includes(t.prepStatus) &&
            t.prescriptionVersionId === prev.id
          ) {
            cancelled++
            return {
              ...t,
              superseded: true,
              cancellationReason: `Prescription v${rx.version} superseded previous (oral=${rx.oralIntakeStatus})`,
              prepStatus: t.prepStatus === 'handed' ? 'cancelled' : t.prepStatus,
            }
          }
          return t
        })
      }

      // Also supersede meal plans tied to old Rx that are not delivered
      let mealPlans = state.mealPlans.map((m) =>
        m.patientId === patientId && !m.superseded && m.prescriptionVersionId === prev?.id
          ? { ...m, superseded: true, status: m.status === 'approved' ? 'superseded' : m.status }
          : m,
      )

      state = {
        ...state,
        prescriptions: [rx, ...prescriptions],
        kitchenTickets,
        mealPlans,
      }

      const patient = state.patients.find((p) => p.id === patientId)
      notify(
        ['dietitian'],
        'new_rx',
        `New Rx v${rx.version} for ${patient?.name || patientId}: ${rx.dietCategory}, oral=${rx.oralIntakeStatus}`,
        { patientId, prescriptionVersionId: rx.id },
      )
      if (cancelled > 0) {
        notify(
          ['kitchen', 'server', 'dietitian'],
          'ticket_invalidated',
          `${cancelled} outstanding ticket(s) invalidated after Rx change for ${patient?.name}`,
          { patientId },
        )
      }
      emit()
      return rx
    },

    setPatientPrefs(patientId, prefs) {
      const patient = state.patients.find((p) => p.id === patientId)
      const name = patient?.name || patientId
      const next = { ...prefs, updatedAt: nowIso() }
      const bits = []
      if (next.vegetarian) bits.push('veg only')
      if ((next.dislikes || []).length) bits.push(`skip ${next.dislikes.join(', ')}`)
      if (next.spice) bits.push(`spice=${next.spice}`)
      if (next.notes) bits.push(next.notes)

      state = {
        ...state,
        patientPrefs: { ...state.patientPrefs, [patientId]: next },
      }
      notify(
        ['dietitian', 'doctor'],
        'prefs',
        `Patient prefs updated · ${name} Bed ${patient?.bed || '—'}: ${bits.join(' · ') || 'saved'}`,
        { patientId },
      )
      emit()
      return next
    },

    setDoctorNotes(patientId, notes) {
      const prev = state.doctorNotes[patientId] || {}
      state = {
        ...state,
        doctorNotes: {
          ...state.doctorNotes,
          [patientId]: { ...prev, ...notes, updatedAt: nowIso() },
        },
      }
      emit()
    },

    saveMealPlanDraft(plan) {
      // Never overwrite an already-approved plan in place — force a new draft id
      const existing = plan.id ? state.mealPlans.find((m) => m.id === plan.id) : null
      const id =
        existing?.status === 'approved' || existing?.status === 'superseded'
          ? uid('mp')
          : plan.id || uid('mp')
      const next = {
        mealDate: plan.mealDate || todayStr(),
        spiceLevel: plan.spiceLevel || 'mild',
        prepNotes: plan.prepNotes || '',
        ...plan,
        id,
        status: 'draft',
        superseded: false,
        updatedAt: nowIso(),
      }
      const exists = state.mealPlans.some((m) => m.id === id)
      state = {
        ...state,
        mealPlans: exists
          ? state.mealPlans.map((m) => (m.id === id ? next : m))
          : [next, ...state.mealPlans],
      }
      emit()
      return next
    },

    approveMealPlan(mealPlanId, author = 'Dietitian Demo') {
      const plan = state.mealPlans.find((m) => m.id === mealPlanId)
      if (!plan) return null
      if (plan.status === 'approved' && !plan.superseded) {
        return { error: 'Meal plan already approved — revise as a new draft first' }
      }
      const rx = getActivePrescription(plan.patientId)
      if (!rx || rx.id !== plan.prescriptionVersionId) {
        return { error: 'Prescription version mismatch — refresh Rx' }
      }
      const isEnteral = !!plan.enteral || isTubeRoute(rx.feedingRoute)
      if (rx.oralIntakeStatus === 'npo' && !isEnteral && plan.items?.length) {
        return { error: 'Cannot approve oral meal items while patient is NPO — use NG/NJ enteral plan' }
      }
      if (rx.oralIntakeStatus === 'npo' && !isTubeRoute(rx.feedingRoute) && !plan.enteral) {
        return { error: 'NPO without tube route — set NG/NJ/PEG on Rx or use Phase 2 PN stub' }
      }

      const patient = state.patients.find((p) => p.id === plan.patientId)
      const allergens = patient?.allergies || []

      if (plan.enteral) {
        const formula = getEnteralFormula(plan.enteral.formulaId)
        const btf = getBlenderised(plan.enteral.blenderisedId)
        if (!formula && !btf) {
          return { error: 'Select a commercial enteral formula (or NG blenderised recipe)' }
        }
        if (rx.feedingRoute === 'nj' && btf) {
          return { error: 'Blenderised feeds are not recommended for NJ — use sterile commercial formula' }
        }
        if (!plan.enteral.volumeMl || plan.enteral.volumeMl < 50) {
          return { error: 'Enter feed volume (mL) for the tube feed plan' }
        }
      } else {
        const allowedIds = new Set(foodsForTexture(rx.texture || 'regular').map((f) => f.id))
        for (const item of plan.items || []) {
          const isCustom = item.custom || String(item.foodId || '').startsWith('custom-')
          const food = getFood(item.foodId)
          if (!isCustom && !allowedIds.has(item.foodId)) {
            return {
              error: isLiquidTexture(rx.texture)
                ? `Cannot approve — “${food?.name || item.foodId}” is not a liquid item (Rx texture: ${rx.texture})`
                : `Cannot approve — “${food?.name || item.foodId}” not allowed for texture ${rx.texture}`,
            }
          }
          if (isCustom && !(item.label || '').trim()) {
            return { error: 'Custom tray item needs a written name' }
          }
          const hit = food?.allergens?.find((a) => allergens.includes(a))
          if (hit) {
            return {
              error: `Cannot approve — allergy conflict: ${hit} in ${food?.name || item.foodId}`,
            }
          }
          const prefs = state.patientPrefs[plan.patientId] || {}
          if (!isCustom) {
            const prefHit = foodConflictsWithPrefs(food || item.foodId, prefs)
            if (!prefHit.ok) {
              return {
                error: `Cannot approve — conflicts patient prefs: ${food?.name || item.foodId} (${prefHit.reason})`,
              }
            }
          }
        }
      }

      // Supersede other approved plans same slot/date
      let mealPlans = state.mealPlans.map((m) => {
        if (
          m.patientId === plan.patientId &&
          m.mealSlot === plan.mealSlot &&
          m.mealDate === plan.mealDate &&
          m.id !== mealPlanId &&
          m.status === 'approved' &&
          !m.superseded
        ) {
          return { ...m, superseded: true, status: 'superseded' }
        }
        if (m.id === mealPlanId) {
          return { ...m, status: 'approved', approvedAt: nowIso(), approvedBy: author, superseded: false }
        }
        return m
      })

      const ent = plan.enteral
      const formulaLabel =
        getEnteralFormula(ent?.formulaId)?.name ||
        getBlenderised(ent?.blenderisedId)?.name ||
        ''
      const ticket = {
        id: uid('kt'),
        patientId: plan.patientId,
        patientName: patient?.name || '',
        hospitalId: patient?.hospitalId || '',
        ward: patient?.ward || '',
        bed: patient?.bed || '',
        mealDate: plan.mealDate,
        mealSlot: plan.mealSlot,
        dietCategory: rx.dietCategory,
        oralIntakeStatus: rx.oralIntakeStatus,
        feedingRoute: rx.feedingRoute,
        texture: rx.texture || plan.texture || 'regular',
        feedType: ent ? 'enteral' : 'oral',
        enteral: ent || null,
        items: ent
          ? [
              {
                foodId: ent.formulaId || ent.blenderisedId,
                grams: ent.volumeMl,
                label: formulaLabel,
              },
            ]
          : plan.items || [],
        spiceLevel: plan.spiceLevel,
        prepNotes: ent
          ? `ENTERAL ${String(rx.feedingRoute || '').toUpperCase()}: ${formulaLabel} · ${ent.volumeMl} mL · ${ent.schedule || 'continuous'}${ent.rateMlHr ? ` @ ${ent.rateMlHr} mL/h` : ''}${ent.modules?.length ? ` · modules: ${ent.modules.join(', ')}` : ''} · ${plan.prepNotes || 'Flush per protocol; do not mix meds with feed'}`
          : plan.prepNotes,
        allergies: patient?.allergies || [],
        patientPrefs: state.patientPrefs[plan.patientId]
          ? {
              vegetarian: !!state.patientPrefs[plan.patientId].vegetarian,
              spice: state.patientPrefs[plan.patientId].spice || 'mild',
              dislikes: state.patientPrefs[plan.patientId].dislikes || [],
              notes: state.patientPrefs[plan.patientId].notes || '',
            }
          : null,
        prescriptionVersionId: rx.id,
        mealPlanVersionId: mealPlanId,
        prepStatus: 'pending',
        superseded: false,
        cancellationReason: null,
        createdAt: nowIso(),
      }

      // Cancel non-delivered tickets for same slot/date
      let kitchenTickets = state.kitchenTickets.map((t) => {
        if (
          t.patientId === plan.patientId &&
          t.mealSlot === plan.mealSlot &&
          t.mealDate === plan.mealDate &&
          !t.superseded &&
          t.prepStatus !== 'delivered'
        ) {
          return {
            ...t,
            superseded: true,
            cancellationReason: 'Replaced by new approved meal plan',
          }
        }
        return t
      })

      state = {
        ...state,
        mealPlans,
        kitchenTickets: [ticket, ...kitchenTickets],
      }
      notify(
        ['kitchen'],
        'meal_approved',
        `Meal approved: ${patient?.name} · ${plan.mealSlot} · ${rx.dietCategory}`,
        { ticketId: ticket.id, patientId: plan.patientId },
      )
      emit()
      return { plan: mealPlans.find((m) => m.id === mealPlanId), ticket }
    },

    updateTicketStatus(ticketId, prepStatus) {
      state = {
        ...state,
        kitchenTickets: state.kitchenTickets.map((t) =>
          t.id === ticketId && !t.superseded ? { ...t, prepStatus } : t,
        ),
      }
      emit()
    },

    /**
     * Kitchen reports ingredient shortage → dietitian notified; ticket flagged.
     * payload: { ticketId, foodId?, note }
     */
    requestSubstitution(ticketId, noteOrPayload = '') {
      const payload =
        typeof noteOrPayload === 'string'
          ? { note: noteOrPayload }
          : noteOrPayload || {}
      const t = state.kitchenTickets.find((x) => x.id === ticketId)
      if (!t) return { error: 'Ticket not found' }
      if (t.superseded) return { error: 'Ticket superseded' }
      if (t.prepStatus === 'delivered') return { error: 'Already delivered' }

      const foodId = payload.foodId || null
      const foodName = foodId ? getFood(foodId)?.name || foodId : null
      const note =
        payload.note ||
        (foodName
          ? `${foodName} unavailable — need dietitian alternative`
          : 'Ingredient unavailable — need alternative')

      const req = {
        id: uid('sh'),
        ticketId,
        patientId: t.patientId,
        patientName: t.patientName,
        ward: t.ward,
        bed: t.bed,
        mealSlot: t.mealSlot,
        mealDate: t.mealDate,
        foodId,
        foodName,
        note,
        status: 'open',
        at: nowIso(),
        timeLabel: timeLabel(),
      }

      state = {
        ...state,
        shortageRequests: [req, ...state.shortageRequests],
        kitchenTickets: state.kitchenTickets.map((x) =>
          x.id === ticketId
            ? {
                ...x,
                shortageRequested: true,
                shortageNote: note,
                // Hold at preparing so Server cannot YES until revised / cleared
                prepStatus:
                  x.prepStatus === 'prepared' || x.prepStatus === 'handed'
                    ? 'preparing'
                    : x.prepStatus === 'pending'
                      ? 'preparing'
                      : x.prepStatus,
              }
            : x,
        ),
      }

      notify(
        ['dietitian'],
        'substitution',
        `Shortage: ${t.patientName} (Bed ${t.bed}) · ${foodName || 'item'} — ${note}`,
        { ticketId, patientId: t.patientId, shortageId: req.id, foodId },
      )
      notify(
        ['kitchen'],
        'substitution',
        `Shortage logged for ${t.patientName} — dietitian notified (simulated)`,
        { ticketId, shortageId: req.id },
      )
      emit()
      return { request: req }
    },

    resolveShortage(shortageId, resolutionNote = 'Substitution approved') {
      const req = state.shortageRequests.find((r) => r.id === shortageId)
      if (!req) return { error: 'Shortage not found' }
      state = {
        ...state,
        shortageRequests: state.shortageRequests.map((r) =>
          r.id === shortageId
            ? { ...r, status: 'resolved', resolutionNote, resolvedAt: nowIso() }
            : r,
        ),
        kitchenTickets: state.kitchenTickets.map((t) =>
          t.id === req.ticketId
            ? { ...t, shortageRequested: false, shortageNote: null }
            : t,
        ),
      }
      notify(
        ['kitchen'],
        'substitution',
        `Shortage resolved for ${req.patientName}: ${resolutionNote}`,
        { ticketId: req.ticketId, shortageId },
      )
      emit()
      return { ok: true }
    },

    /**
     * Get deliverable ticket for patient (latest non-superseded prepared/handed only).
     */
    getDeliverableTicket(patientId, mealSlot) {
      const ready = (t) => ['prepared', 'handed'].includes(t.prepStatus)
      const date = todayStr()
      return (
        state.kitchenTickets.find(
          (t) =>
            t.patientId === patientId &&
            !t.superseded &&
            t.mealDate === date &&
            (!mealSlot || t.mealSlot === mealSlot) &&
            ready(t),
        ) ||
        state.kitchenTickets.find(
          (t) => t.patientId === patientId && !t.superseded && ready(t),
        )
      )
    },

    /** Evaluate whether YES is allowed */
    canConfirmDelivery(ticketId) {
      const ticket = state.kitchenTickets.find((t) => t.id === ticketId)
      if (!ticket) return { ok: false, reason: 'Ticket not found' }
      if (ticket.superseded) return { ok: false, reason: 'Ticket superseded — outdated meal' }
      if (ticket.prepStatus === 'delivered') return { ok: false, reason: 'Already delivered (duplicate blocked)' }
      if (!['prepared', 'handed'].includes(ticket.prepStatus)) {
        return { ok: false, reason: 'Kitchen has not finished prep (need prepared/handed)' }
      }
      const rx = getActivePrescription(ticket.patientId)
      if (!rx) return { ok: false, reason: 'No active prescription' }
      if (rx.id !== ticket.prescriptionVersionId) {
        return { ok: false, reason: 'Prescription changed — ticket outdated' }
      }

      // Enteral hang / start confirmation (NPO oral still blocked)
      if (ticket.feedType === 'enteral') {
        return { ok: true }
      }

      if (ticket.oralIntakeStatus === 'npo') return { ok: false, reason: 'NPO — oral meal cannot be confirmed' }
      if (rx.oralIntakeStatus === 'npo') return { ok: false, reason: 'Active NPO order' }

      const patient = state.patients.find((p) => p.id === ticket.patientId)
      const allergens = patient?.allergies || []
      for (const item of ticket.items || []) {
        const food = getFood(item.foodId)
        const hit = food?.allergens?.find((a) => allergens.includes(a))
        if (hit) return { ok: false, reason: `Allergy conflict: ${hit} in ${food?.name}` }
      }
      return { ok: true }
    },

    confirmDeliveryYes(ticketId, serverId = 'Server Demo') {
      const ticket0 = state.kitchenTickets.find((t) => t.id === ticketId)
      if (!ticket0) return { error: 'Ticket not found' }
      if (ticket0.superseded) return { error: 'Ticket superseded — outdated meal' }
      if (ticket0.prepStatus === 'delivered') return { error: 'Already delivered (duplicate blocked)' }
      if (!['prepared', 'handed'].includes(ticket0.prepStatus)) {
        return { error: 'Kitchen has not finished prep (need prepared/handed)' }
      }
      if (ticket0.oralIntakeStatus === 'npo') return { error: 'NPO — oral meal cannot be confirmed' }
      const rx0 = getActivePrescription(ticket0.patientId)
      if (!rx0) return { error: 'No active prescription' }
      if (rx0.id !== ticket0.prescriptionVersionId) return { error: 'Prescription changed — ticket outdated' }
      if (rx0.oralIntakeStatus === 'npo') return { error: 'Active NPO order' }
      const patient0 = state.patients.find((p) => p.id === ticket0.patientId)
      for (const item of ticket0.items || []) {
        const food = getFood(item.foodId)
        const hit = food?.allergens?.find((a) => (patient0?.allergies || []).includes(a))
        if (hit) return { error: `Allergy conflict: ${hit}` }
      }

      const ticket = state.kitchenTickets.find((t) => t.id === ticketId)
      const attempt = {
        id: uid('da'),
        ticketId,
        patientId: ticket.patientId,
        prescriptionVersionId: ticket.prescriptionVersionId,
        mealPlanVersionId: ticket.mealPlanVersionId,
        result: 'yes',
        discrepancyReason: null,
        serverId,
        at: nowIso(),
        timeLabel: timeLabel(),
      }

      state = {
        ...state,
        deliveryAttempts: [attempt, ...state.deliveryAttempts],
        kitchenTickets: state.kitchenTickets.map((t) =>
          t.id === ticketId ? { ...t, prepStatus: 'delivered', deliveredAt: nowIso() } : t,
        ),
      }

      const msg = `${ticket.patientName} received ${ticket.mealSlot} · ${ticket.ward} Bed ${ticket.bed} · confirmed by Server at ${attempt.timeLabel}`
      notify(['doctor', 'dietitian', 'kitchen'], 'delivered', msg, {
        ticketId,
        patientId: ticket.patientId,
        attemptId: attempt.id,
      })
      emit()
      return { attempt }
    },

    /**
     * Server: tray incomplete / wrong — NOT delivered.
     * Kitchen gets a fulfill alert and must re-prep missing items.
     * payload: string reason OR { reason, missingFoodIds?, note? }
     */
    confirmDeliveryNo(ticketId, reasonOrPayload = '', serverId = 'Server Demo') {
      const ticket = state.kitchenTickets.find((t) => t.id === ticketId)
      if (!ticket) return { error: 'Ticket not found' }
      if (ticket.prepStatus === 'delivered') return { error: 'Already delivered' }
      if (ticket.superseded) return { error: 'Ticket superseded' }

      const payload =
        typeof reasonOrPayload === 'string'
          ? { reason: reasonOrPayload, missingFoodIds: [], note: '' }
          : {
              reason: reasonOrPayload?.reason || 'Not all food delivered',
              missingFoodIds: reasonOrPayload?.missingFoodIds || [],
              note: reasonOrPayload?.note || '',
            }

      const missingLabels = (payload.missingFoodIds || [])
        .map((fid) => {
          const row = (ticket.items || []).find((i) => i.foodId === fid)
          return row?.label || getFood(fid)?.name || fid
        })
        .filter(Boolean)

      const reasonText = [
        payload.reason,
        missingLabels.length ? `Missing: ${missingLabels.join(', ')}` : '',
        payload.note,
      ]
        .filter(Boolean)
        .join(' · ')

      const attempt = {
        id: uid('da'),
        ticketId,
        patientId: ticket.patientId,
        prescriptionVersionId: ticket.prescriptionVersionId,
        mealPlanVersionId: ticket.mealPlanVersionId,
        result: 'no',
        discrepancyReason: reasonText,
        missingFoodIds: payload.missingFoodIds || [],
        serverId,
        at: nowIso(),
        timeLabel: timeLabel(),
      }

      state = {
        ...state,
        deliveryAttempts: [attempt, ...state.deliveryAttempts],
        kitchenTickets: state.kitchenTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                prepStatus: 'discrepancy',
                needsFulfillment: true,
                discrepancyReason: reasonText,
                missingFoodIds: payload.missingFoodIds || [],
                discrepancyAt: nowIso(),
              }
            : t,
        ),
      }

      notify(
        ['kitchen'],
        'discrepancy',
        `FULFILL: ${ticket.patientName} Bed ${ticket.bed} · ${ticket.mealSlot} — not all food delivered. ${reasonText}`,
        { ticketId, patientId: ticket.patientId, attemptId: attempt.id },
      )
      notify(
        ['dietitian'],
        'discrepancy',
        `Server reported incomplete tray for ${ticket.patientName}: ${reasonText}`,
        { ticketId, patientId: ticket.patientId, attemptId: attempt.id },
      )
      emit()
      return { attempt }
    },

    /** Kitchen re-preps after Server NO — ticket back to preparing for handoff. */
    fulfillDiscrepancy(ticketId) {
      const ticket = state.kitchenTickets.find((t) => t.id === ticketId)
      if (!ticket) return { error: 'Ticket not found' }
      if (ticket.prepStatus !== 'discrepancy' && !ticket.needsFulfillment) {
        return { error: 'Ticket is not awaiting fulfillment' }
      }

      state = {
        ...state,
        kitchenTickets: state.kitchenTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                prepStatus: 'preparing',
                needsFulfillment: false,
                fulfilledAt: nowIso(),
                prepNotes: [
                  t.prepNotes,
                  t.discrepancyReason
                    ? `RE-PREP after Server NO: ${t.discrepancyReason}`
                    : 'RE-PREP after incomplete delivery report',
                ]
                  .filter(Boolean)
                  .join(' · '),
              }
            : t,
        ),
      }

      notify(
        ['server', 'dietitian'],
        'fulfillment',
        `Kitchen fulfilling incomplete tray for ${ticket.patientName} · Bed ${ticket.bed} · ${ticket.mealSlot} — will re-hand when ready`,
        { ticketId, patientId: ticket.patientId },
      )
      emit()
      return { ok: true }
    },

    submitFeedback(payload) {
      const fb = {
        id: uid('fb'),
        ...payload,
        at: nowIso(),
        timeLabel: timeLabel(),
      }
      state = { ...state, feedback: [fb, ...state.feedback] }
      notify(
        ['dietitian', 'doctor'],
        'feedback',
        `Meal feedback from patient ${payload.patientId}: happy ${payload.happiness ?? '—'}/5 · fullness ${payload.intake}`,
        { patientId: payload.patientId, ticketId: payload.ticketId, feedbackId: fb.id },
      )
      emit()
      return fb
    },

    /**
     * Server collects tray after meal — records how much was actually eaten (plate observation).
     * Notifies Doctor + Dietitian.
     */
    recordTrayIntake(ticketId, plateIntake, serverId = 'Server Demo', visionAnalysis = null) {
      const ticket = state.kitchenTickets.find((t) => t.id === ticketId)
      if (!ticket) return { error: 'Ticket not found' }
      if (ticket.superseded) return { error: 'Ticket superseded' }
      if (ticket.prepStatus !== 'delivered') {
        return { error: 'Mark delivery YES first — then collect tray and log intake' }
      }
      if (ticket.plateIntake) {
        return { error: 'Plate intake already recorded for this tray' }
      }
      const allowed = ['all', 'most', 'half', 'little', 'none']
      if (!allowed.includes(plateIntake)) return { error: 'Pick how much was eaten' }

      const vision = visionAnalysis && typeof visionAnalysis === 'object' ? visionAnalysis : null
      const rec = {
        id: uid('ti'),
        ticketId,
        patientId: ticket.patientId,
        patientName: ticket.patientName,
        ward: ticket.ward,
        bed: ticket.bed,
        mealSlot: ticket.mealSlot,
        mealDate: ticket.mealDate,
        plateIntake,
        serverId,
        at: nowIso(),
        timeLabel: timeLabel(),
        visionAnalysis: vision
          ? {
              summary: vision.summary || '',
              plateIntake: vision.plateIntake || plateIntake,
              eatenPercent: vision.eatenPercent,
              leftoverPercent: vision.leftoverPercent,
              totalsEaten: vision.totalsEaten || null,
              totalsLeft: vision.totalsLeft || null,
              items: vision.items || [],
              confidence: vision.confidence,
              notes: vision.notes || '',
              model: vision.model || 'gemini',
            }
          : null,
      }

      state = {
        ...state,
        trayIntakes: [rec, ...state.trayIntakes],
        kitchenTickets: state.kitchenTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                plateIntake,
                plateIntakeAt: rec.at,
                plateIntakeBy: serverId,
                visionAnalysis: rec.visionAnalysis,
              }
            : t,
        ),
      }

      const labels = {
        all: 'All (finished)',
        most: 'Most (~¾)',
        half: 'Half (~½)',
        little: 'Little (few bites)',
        none: 'None (didn’t eat)',
      }
      const portion = labels[plateIntake] || plateIntake
      const eaten = vision?.totalsEaten
      const macroBit = eaten
        ? ` · AI eaten ~${Math.round(eaten.kcal || 0)} kcal / P ${Math.round(eaten.proteinG || 0)}g`
        : ''
      notify(
        ['doctor', 'dietitian'],
        'tray_intake',
        `${ticket.patientName} · Bed ${ticket.bed} · ${ticket.mealSlot}: ate ${portion}${macroBit} (Server tray collect)`,
        {
          ticketId,
          patientId: ticket.patientId,
          trayIntakeId: rec.id,
          plateIntake,
          hasVision: Boolean(vision),
        },
      )

      // Malnutrition / poor intake streak: last 2 logged meals little or none
      const recent = state.trayIntakes.filter((r) => r.patientId === ticket.patientId)
      const low = (v) => v === 'little' || v === 'none'
      if (recent.length >= 2 && recent.slice(0, 2).every((r) => low(r.plateIntake))) {
        notify(
          ['doctor', 'dietitian'],
          'malnutrition_alert',
          `Malnutrition risk: ${ticket.patientName} ate little/none on last 2 trays — review intake / ONS`,
          { patientId: ticket.patientId, trayIntakeId: rec.id },
        )
      }
      emit()
      return { record: rec }
    },

    /** Delivered tray awaiting Server plate-intake log (collect round). */
    getCollectableTicket(patientId) {
      const date = todayStr()
      return (
        state.kitchenTickets.find(
          (t) =>
            t.patientId === patientId &&
            !t.superseded &&
            t.prepStatus === 'delivered' &&
            !t.plateIntake &&
            t.mealDate === date,
        ) ||
        state.kitchenTickets.find(
          (t) =>
            t.patientId === patientId &&
            !t.superseded &&
            t.prepStatus === 'delivered' &&
            !t.plateIntake,
        )
      )
    },

    /**
     * Patient craving → dish picks. Needs dietitian validation;
     * until then kitchen follows the already-prescribed / approved plan.
     */
    submitDishChoiceRequest(payload) {
      const patient = state.patients.find((p) => p.id === payload.patientId)
      const req = {
        id: uid('dcr'),
        patientId: payload.patientId,
        patientName: patient?.name || payload.patientId,
        ward: patient?.ward || '',
        bed: patient?.bed || '',
        cravingText: payload.cravingText || '',
        foodId: payload.foodId || '',
        foodName: payload.foodName || '',
        mealSlot: payload.mealSlot || 'lunch',
        mealDate: payload.mealDate || todayStr(),
        recommendedDishIds: payload.recommendedDishIds || [],
        selectedDishIds: payload.selectedDishIds || [],
        selectedDishNames: payload.selectedDishNames || [],
        status: 'pending_dietitian',
        dietitianNote: '',
        createdAt: nowIso(),
        timeLabel: timeLabel(),
        resolvedAt: null,
      }
      // Supersede older pending requests for same patient+slot+date
      const dishChoiceRequests = state.dishChoiceRequests.map((r) =>
        r.patientId === req.patientId &&
        r.mealSlot === req.mealSlot &&
        r.mealDate === req.mealDate &&
        r.status === 'pending_dietitian'
          ? { ...r, status: 'superseded', resolvedAt: nowIso() }
          : r,
      )
      state = { ...state, dishChoiceRequests: [req, ...dishChoiceRequests] }
      notify(
        ['dietitian'],
        'dish_choice',
        `URGENT: ${req.patientName} chose ${req.selectedDishNames.join(', ') || 'dishes'} for ${req.mealSlot} — validate now or kitchen cooks your prescribed plan`,
        {
          patientId: req.patientId,
          requestId: req.id,
          mealSlot: req.mealSlot,
          urgent: true,
        },
      )
      notify(
        ['kitchen'],
        'dish_choice',
        `Hold note: ${req.patientName} requested dish change (${req.mealSlot}). Cook prescribed plan unless dietitian confirms.`,
        { patientId: req.patientId, requestId: req.id, mealSlot: req.mealSlot },
      )
      emit()
      return req
    },

    /**
     * Mark patient discharged and snapshot doctor Rx + dietitian home diet for patient app.
     */
    issueDischargePlan(patientId, { dietitianHomeNotes = '', author = 'Dietitian' } = {}) {
      const patient = state.patients.find((p) => p.id === patientId)
      if (!patient) return { ok: false, error: 'Patient not found' }
      const rx = getActivePrescription(patientId)
      const plan = {
        id: uid('dcp'),
        ...buildDischargePlan({
          patient,
          rx,
          mealPlans: state.mealPlans,
          dietitianHomeNotes,
          author,
        }),
        status: 'active',
      }
      const patients = state.patients.map((p) =>
        p.id === patientId
          ? { ...p, admissionStatus: 'discharged', dischargedAt: plan.dischargedAt }
          : p,
      )
      // Only one active plan per patient
      const dischargePlans = [
        plan,
        ...state.dischargePlans.map((d) =>
          d.patientId === patientId && d.status === 'active' ? { ...d, status: 'archived' } : d,
        ),
      ]
      state = { ...state, patients, dischargePlans }
      notify(
        ['patient', 'doctor'],
        'discharge',
        `Home diet issued for ${patient.name} — doctor recommendations + dietitian meal pattern`,
        { patientId, planId: plan.id },
      )
      emit()
      return { ok: true, plan }
    },

    getDischargePlan(patientId) {
      return (
        state.dischargePlans.find((d) => d.patientId === patientId && d.status === 'active') ||
        null
      )
    },

    respondDishChoiceRequest(requestId, { accept, note = '' } = {}) {
      const prev = state.dishChoiceRequests.find((r) => r.id === requestId)
      if (!prev || prev.status !== 'pending_dietitian') {
        return { ok: false, error: 'Request not pending' }
      }
      const status = accept ? 'accepted' : 'rejected'
      const dishChoiceRequests = state.dishChoiceRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status,
              dietitianNote: note,
              resolvedAt: nowIso(),
              timeLabel: timeLabel(),
            }
          : r,
      )
      state = { ...state, dishChoiceRequests }
      const names = prev.selectedDishNames.join(', ') || 'selection'
      if (accept) {
        notify(
          ['kitchen', 'patient'],
          'dish_choice',
          `Dietitian APPROVED patient dish choice for ${prev.patientName} (${prev.mealSlot}): ${names}. Update tray accordingly.`,
          { patientId: prev.patientId, requestId, accepted: true },
        )
      } else {
        notify(
          ['kitchen', 'patient'],
          'dish_choice',
          `Dietitian kept prescribed plan for ${prev.patientName} (${prev.mealSlot}). Patient choice not approved${note ? `: ${note}` : ''}.`,
          { patientId: prev.patientId, requestId, accepted: false },
        )
      }
      emit()
      return { ok: true, request: dishChoiceRequests.find((r) => r.id === requestId) }
    },

    markNotificationRead(id) {
      state = {
        ...state,
        notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }
      emit()
    },

    todayStr,
  }
}

export const hospitalStore = createHospitalStore()
