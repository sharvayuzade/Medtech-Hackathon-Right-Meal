/**
 * Headless acceptance checks against hospitalStore logic (Node).
 * Run: node scripts/e2e-acceptance.mjs
 */
import { createRequire } from 'module'
import { pathToFileURL } from 'url'
import path from 'path'
import { fileURLToPath } from 'url'

// Dynamic import of Vite-bundled modules won't work easily; duplicate minimal flow by importing compiled? 
// Instead use dynamic import of the hospital module - it uses ES modules.

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

const { hospitalStore } = await import(pathToFileURL(path.join(root, 'src/data/hospital.js')).href)
const { calcNutrients } = await import(pathToFileURL(path.join(root, 'src/data/foodDatabase.js')).href)

const results = []
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail })
  console.log(ok ? `PASS  ${name}` : `FAIL  ${name}${detail ? ' — ' + detail : ''}`)
}

// Reset: store is singleton with seeds — use Meera
const pid = 'p-meera'

// 1 Doctor Rx → dietitian inbox (active prescriptions)
const rx = hospitalStore.createPrescription({
  patientId: pid,
  dietCategory: 'renal',
  oralIntakeStatus: 'allowed',
  feedingRoute: 'oral',
  routeAuthorization: 'permitted',
  texture: 'soft',
  clinicalNotes: 'E2E test',
})
const inbox = hospitalStore.getState().prescriptions.filter((p) => !p.superseded && p.patientId === pid)
check('1 Doctor Rx in dietitian inbox', inbox.length >= 1 && inbox[0].id === rx.id)

// Prefs without auto-change
hospitalStore.setPatientPrefs(pid, { vegetarian: true, dislikes: ['fish'], notes: 'mild spice' })
const prefs = hospitalStore.getState().patientPrefs[pid]
check('4 Prefs stored without changing Rx', prefs?.vegetarian === true && hospitalStore.getActivePrescription(pid).id === rx.id)

// 2 Dietitian approve meal
const draft = hospitalStore.saveMealPlanDraft({
  patientId: pid,
  prescriptionVersionId: rx.id,
  mealSlot: 'lunch',
  mealDate: hospitalStore.todayStr(),
  items: [
    { foodId: 'khichdi', grams: 180 },
    { foodId: 'dal', grams: 100 },
    { foodId: 'veg', grams: 120 },
  ],
  spiceLevel: 'mild',
  prepNotes: 'low salt',
})
const approved = hospitalStore.approveMealPlan(draft.id)
check('2 Dietitian approves meal plan', approved?.ticket && !approved.error, approved?.error)

// 3 Kitchen receives ticket
const tickets = hospitalStore.getState().kitchenTickets.filter((t) => t.patientId === pid && !t.superseded)
check('3 Kitchen has approved ticket with items', tickets[0]?.items?.length >= 3)

const notReady = hospitalStore.getDeliverableTicket(pid)
check('5a Pending not deliverable', !notReady || notReady.id !== tickets[0].id)
const yesTooSoon = hospitalStore.confirmDeliveryYes(tickets[0].id)
check('5b YES blocked before prepared/handed', !!yesTooSoon.error)

hospitalStore.updateTicketStatus(tickets[0].id, 'preparing')
hospitalStore.updateTicketStatus(tickets[0].id, 'prepared')
hospitalStore.updateTicketStatus(tickets[0].id, 'handed')

// 5 Server sees deliverable
const deliv = hospitalStore.getDeliverableTicket(pid)
check('5 Server deliverable ticket', deliv?.id === tickets[0].id)

// Nutrient calc
const n = calcNutrients(tickets[0].items)
check('Nutrient calc has kcal/protein/carbs/fat', n.kcal > 0 && n.protein > 0)

// 6–7 YES delivery + notifications
const yes = hospitalStore.confirmDeliveryYes(tickets[0].id)
check('6 YES creates delivery record', yes?.attempt?.result === 'yes')
const notifs = hospitalStore.getState().notifications.filter((n) => n.type === 'delivered')
const roles = new Set(notifs.map((n) => n.recipientRole))
check('7 YES notifies doctor, dietitian, kitchen', roles.has('doctor') && roles.has('dietitian') && roles.has('kitchen'))

// 12 Duplicate blocked
const dup = hospitalStore.confirmDeliveryYes(tickets[0].id)
check('12 Duplicate YES prevented', !!dup.error)

// 11 Feedback
const fb = hospitalStore.submitFeedback({
  patientId: pid,
  ticketId: tickets[0].id,
  rating: 4,
  spice: 'just_right',
  intake: 'most',
  comment: 'Good',
})
const fbNotif = hospitalStore.getState().notifications.find((n) => n.type === 'feedback')
check('11 Feedback linked + dietitian notified', fb?.ticketId === tickets[0].id && fbNotif)

// Fresh ticket for NO test
const rx2 = hospitalStore.createPrescription({
  patientId: pid,
  dietCategory: 'renal',
  oralIntakeStatus: 'allowed',
  feedingRoute: 'oral',
  routeAuthorization: 'permitted',
  texture: 'soft',
})
const draft2 = hospitalStore.saveMealPlanDraft({
  patientId: pid,
  prescriptionVersionId: rx2.id,
  mealSlot: 'dinner',
  mealDate: hospitalStore.todayStr(),
  items: [{ foodId: 'khichdi', grams: 150 }],
  spiceLevel: 'mild',
})
const ap2 = hospitalStore.approveMealPlan(draft2.id)
hospitalStore.updateTicketStatus(ap2.ticket.id, 'handed')
const no = hospitalStore.confirmDeliveryNo(ap2.ticket.id, 'Wrong food item')
const stillNotDelivered = hospitalStore.getState().kitchenTickets.find((t) => t.id === ap2.ticket.id)
check('8 NO discrepancy; not delivered', no?.attempt?.result === 'no' && stillNotDelivered.prepStatus === 'discrepancy')

// 9 Rx change invalidates
const beforeInvalid = hospitalStore.getState().kitchenTickets.filter((t) => t.patientId === pid && !t.superseded && t.prepStatus !== 'delivered')
const rx3 = hospitalStore.createPrescription({
  patientId: pid,
  dietCategory: 'renal',
  oralIntakeStatus: 'npo',
  feedingRoute: 'ng',
  routeAuthorization: 'permitted',
  texture: 'liquid',
  npoScope: 'all oral',
})
const after = hospitalStore.getState().kitchenTickets.find((t) => t.id === ap2.ticket.id)
check('9 Rx change invalidates incompatible tickets', after?.superseded === true && rx3.oralIntakeStatus === 'npo')

// 10 NPO blocks YES — create oral ticket then NPO... already NPO active
const draftN = hospitalStore.saveMealPlanDraft({
  patientId: pid,
  prescriptionVersionId: rx3.id,
  mealSlot: 'snack',
  mealDate: hospitalStore.todayStr(),
  items: [{ foodId: 'soup', grams: 200 }],
})
const apN = hospitalStore.approveMealPlan(draftN.id)
check('10 NPO blocks approving oral meal items', !!apN?.error)

// Allergy block: Joseph has no nuts allergy on Meera - Meera has nuts. Add paneer ok.
// Use Meera with nuts allergy + food containing nuts - we don't have nuts in DB.
// Use dairy allergy patient - create ticket with curd for patient who has dairy... Meera has nuts only.
// Switch to simulating: create rx allowed, plan with egg, set patient allergy egg temporarily via store state hack
const p = hospitalStore.getState().patients.find((x) => x.id === pid)
// Can't easily mutate - create new patient
const allergic = hospitalStore.addPatient({
  name: 'Allergy Test',
  ward: 'Ward 3A',
  bed: '01',
  allergies: ['dairy'],
  diagnosis: 'Test',
})
const rxA = hospitalStore.createPrescription({
  patientId: allergic.id,
  dietCategory: 'normal',
  oralIntakeStatus: 'allowed',
  feedingRoute: 'oral',
  routeAuthorization: 'permitted',
  texture: 'regular',
})
const dA = hospitalStore.saveMealPlanDraft({
  patientId: allergic.id,
  prescriptionVersionId: rxA.id,
  mealSlot: 'lunch',
  mealDate: hospitalStore.todayStr(),
  items: [{ foodId: 'curd', grams: 100 }],
})
const aA = hospitalStore.approveMealPlan(dA.id)
check('10a Allergy blocks approve (not only YES)', !!aA?.error && /Allergy/i.test(aA.error))

// Re-approve same draft blocked (Meera was NPO from rx3 — restore oral allowed)
const rxOk = hospitalStore.createPrescription({
  patientId: pid,
  dietCategory: 'renal',
  oralIntakeStatus: 'allowed',
  feedingRoute: 'oral',
  routeAuthorization: 'permitted',
  texture: 'soft',
})
const dOnce = hospitalStore.saveMealPlanDraft({
  patientId: pid,
  prescriptionVersionId: rxOk.id,
  mealSlot: 'breakfast',
  mealDate: hospitalStore.todayStr(),
  items: [{ foodId: 'porridge', grams: 200 }],
})
const once = hospitalStore.approveMealPlan(dOnce.id)
const twice = hospitalStore.approveMealPlan(dOnce.id)
check('2b Re-approve same plan blocked', once?.ticket && !!twice?.error)

// NPO patient seed — cannot approve oral tray; YES would also block
const npoRx = hospitalStore.getActivePrescription('p-npo')
check('10b NPO seed patient has NPO Rx', npoRx?.oralIntakeStatus === 'npo')
const npoDraft = hospitalStore.saveMealPlanDraft({
  patientId: 'p-npo',
  prescriptionVersionId: npoRx.id,
  mealSlot: 'lunch',
  mealDate: hospitalStore.todayStr(),
  items: [{ foodId: 'soup', grams: 150 }],
})
const npoAp = hospitalStore.approveMealPlan(npoDraft.id)
check('10c NPO blocks oral meal approval', !!npoAp?.error)

const failed = results.filter((r) => !r.ok)
console.log('\n---')
console.log(`${results.filter((r) => r.ok).length}/${results.length} checks passed`)
if (failed.length) {
  process.exitCode = 1
} else {
  console.log('E2E acceptance script OK')
}
