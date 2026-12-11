/** Hackathon honesty + product roadmap (shown on Login and Phase 2). */
export const DEMO_DISCLAIMER =
  'Hackathon demo: one-click role logins and a patient switcher. Not production auth — no passwords, MFA, or audit trail yet.'

export const ROADMAP_ITEMS = [
  {
    id: 'auth',
    title: 'Real authentication & RBAC',
    detail: 'Hospital SSO / OIDC, role permissions, session expiry, immutable audit logs.',
    phase: 'Phase 2',
  },
  {
    id: 'qr_tokens',
    title: 'Bedside QR random tokens',
    detail: 'Unpredictable access tokens (not p-meera). Staff login required to resolve tray.',
    phase: 'MVP+',
  },
  {
    id: 'wristband',
    title: 'Two-identifier check',
    detail: 'QR + wristband / spoken name confirmation before delivery YES.',
    phase: 'MVP+',
  },
  {
    id: 'labs_drugs',
    title: 'Labs & drug–food flags',
    detail: 'Clinical flags on Rx (e.g. warfarin–vitamin K, high K+). Lab feed in Phase 2.',
    phase: 'Phase 2',
  },
  {
    id: 'approved_menu',
    title: 'Patient chooses from approved options',
    detail: 'Cravings stay clinician-gated; Phase 2: pick only from dietitian-approved set.',
    phase: 'Phase 2',
  },
  {
    id: 'ehr',
    title: 'HL7 / FHIR HIS integration',
    detail: 'ADT + diet orders from EHR. Standalone remains an advantage for small hospitals.',
    phase: 'Phase 2',
  },
  {
    id: 'intake_alert',
    title: 'Intake grading + malnutrition alert',
    detail: 'Server none/¼/½/¾/all; alert if intake stays low across meals.',
    phase: 'MVP+',
  },
  {
    id: 'pilot',
    title: 'Ward pilot evidence',
    detail: 'Measure wrong-tray error rate and dietitian time saved vs paper KOTs.',
    phase: 'Pilot',
  },
  {
    id: 'offline',
    title: 'Offline / poor connectivity',
    detail: 'Cached tickets for kitchen/server when Wi-Fi drops.',
    phase: 'Phase 2',
  },
  {
    id: 'i18n',
    title: 'Local languages',
    detail: 'Marathi, Hindi, Tamil UI for patient and kitchen screens.',
    phase: 'Phase 2',
  },
  {
    id: 'regional_db',
    title: 'Indian regional food database',
    detail: 'Expand IFCT/INDB coverage for regional recipes and soft variants.',
    phase: 'Phase 2',
  },
  {
    id: 'costing',
    title: 'Meal costing',
    detail: 'Raw ingredient cost per tray for kitchen procurement.',
    phase: 'Phase 2',
  },
]
