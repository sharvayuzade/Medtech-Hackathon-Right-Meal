import { getFood } from './foodDatabase'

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

const seedPatients = [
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
]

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
  ]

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
      const next = {
        age: 50,
        sex: 'M',
        allergies: [],
        comorbidities: [],
        admissionStatus: 'admitted',
        labs: {},
        ...patient,
        id: patient.id || uid('p'),
        hospitalId: patient.hospitalId || `RM-${Math.floor(1000 + Math.random() * 9000)}`,
      }
      state = { ...state, patients: [next, ...state.patients] }
      emit()
      return next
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
      state = {
        ...state,
        patientPrefs: { ...state.patientPrefs, [patientId]: { ...prefs, updatedAt: nowIso() } },
      }
      notify(['dietitian'], 'prefs', `Patient preferences updated for ${patientId}`, { patientId })
      emit()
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
      if (rx.oralIntakeStatus === 'npo' && plan.items?.length) {
        return { error: 'Cannot approve oral meal items while patient is NPO' }
      }

      const patient = state.patients.find((p) => p.id === plan.patientId)
      const allergens = patient?.allergies || []
      for (const item of plan.items || []) {
        const food = getFood(item.foodId)
        const hit = food?.allergens?.find((a) => allergens.includes(a))
        if (hit) {
          return {
            error: `Cannot approve — allergy conflict: ${hit} in ${food?.name || item.foodId}`,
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
        texture: rx.texture || plan.texture || 'regular',
        items: plan.items || [],
        spiceLevel: plan.spiceLevel,
        prepNotes: plan.prepNotes,
        allergies: patient?.allergies || [],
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
      if (ticket.oralIntakeStatus === 'npo') return { ok: false, reason: 'NPO — oral meal cannot be confirmed' }

      const rx = getActivePrescription(ticket.patientId)
      if (!rx) return { ok: false, reason: 'No active prescription' }
      if (rx.id !== ticket.prescriptionVersionId) {
        return { ok: false, reason: 'Prescription changed — ticket outdated' }
      }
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

    confirmDeliveryNo(ticketId, discrepancyReason, serverId = 'Server Demo') {
      const ticket = state.kitchenTickets.find((t) => t.id === ticketId)
      if (!ticket) return { error: 'Ticket not found' }
      if (ticket.prepStatus === 'delivered') return { error: 'Already delivered' }

      const attempt = {
        id: uid('da'),
        ticketId,
        patientId: ticket.patientId,
        prescriptionVersionId: ticket.prescriptionVersionId,
        mealPlanVersionId: ticket.mealPlanVersionId,
        result: 'no',
        discrepancyReason,
        serverId,
        at: nowIso(),
        timeLabel: timeLabel(),
      }

      state = {
        ...state,
        deliveryAttempts: [attempt, ...state.deliveryAttempts],
        kitchenTickets: state.kitchenTickets.map((t) =>
          t.id === ticketId ? { ...t, prepStatus: 'discrepancy' } : t,
        ),
      }

      notify(
        ['kitchen', 'dietitian'],
        'discrepancy',
        `Discrepancy for ${ticket.patientName}: ${discrepancyReason} — not marked delivered`,
        { ticketId, patientId: ticket.patientId, attemptId: attempt.id },
      )
      emit()
      return { attempt }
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
        ['dietitian'],
        'feedback',
        `Meal feedback from patient ${payload.patientId}: intake ${payload.intake}`,
        { patientId: payload.patientId, ticketId: payload.ticketId, feedbackId: fb.id },
      )
      emit()
      return fb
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
