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

  let state = {
    patients: seedPatients,
    prescriptions: [seedRxNpo],
    mealPlans: [],
    kitchenTickets: [],
    deliveryAttempts: [],
    patientPrefs: {
      'p-meera': { vegetarian: true, spice: 'mild', dislikes: ['fish'], notes: 'Prefer soft texture', updatedAt: nowIso() },
    },
    feedback: [],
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

    saveMealPlanDraft(plan) {
      const id = plan.id || uid('mp')
      const next = {
        status: 'draft',
        superseded: false,
        mealDate: plan.mealDate || todayStr(),
        spiceLevel: plan.spiceLevel || 'mild',
        prepNotes: plan.prepNotes || '',
        ...plan,
        id,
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
      const rx = getActivePrescription(plan.patientId)
      if (!rx || rx.id !== plan.prescriptionVersionId) {
        return { error: 'Prescription version mismatch — refresh Rx' }
      }
      if (rx.oralIntakeStatus === 'npo' && plan.items?.length) {
        return { error: 'Cannot approve oral meal items while patient is NPO' }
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

      const patient = state.patients.find((p) => p.id === plan.patientId)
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

    requestSubstitution(ticketId, note) {
      const t = state.kitchenTickets.find((x) => x.id === ticketId)
      if (!t) return
      notify(
        ['dietitian'],
        'substitution',
        `Kitchen shortage on ticket ${ticketId}: ${note}`,
        { ticketId, patientId: t.patientId },
      )
      emit()
    },

    /**
     * Get deliverable ticket for patient (latest non-superseded handed/prepared for today).
     */
    getDeliverableTicket(patientId, mealSlot) {
      const date = todayStr()
      return (
        state.kitchenTickets.find(
          (t) =>
            t.patientId === patientId &&
            !t.superseded &&
            t.mealDate === date &&
            (!mealSlot || t.mealSlot === mealSlot) &&
            ['prepared', 'handed', 'pending', 'preparing'].includes(t.prepStatus),
        ) ||
        state.kitchenTickets.find(
          (t) =>
            t.patientId === patientId &&
            !t.superseded &&
            ['prepared', 'handed', 'pending', 'preparing'].includes(t.prepStatus),
        )
      )
    },

    /** Evaluate whether YES is allowed */
    canConfirmDelivery(ticketId) {
      const ticket = state.kitchenTickets.find((t) => t.id === ticketId)
      if (!ticket) return { ok: false, reason: 'Ticket not found' }
      if (ticket.superseded) return { ok: false, reason: 'Ticket superseded — outdated meal' }
      if (ticket.prepStatus === 'delivered') return { ok: false, reason: 'Already delivered (duplicate blocked)' }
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

      const msg = `${ticket.mealSlot} delivered to ${ticket.patientName} (${ticket.ward} Bed ${ticket.bed}) at ${attempt.timeLabel}`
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
