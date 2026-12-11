import { useEffect, useState } from 'react'
import { hospitalStore } from '../data/hospital'

export function useHospital() {
  const [state, setState] = useState(() => hospitalStore.getState())

  useEffect(() => hospitalStore.subscribe(setState), [])

  return {
    ...state,
    addPatient: hospitalStore.addPatient,
    createPrescription: hospitalStore.createPrescription,
    setPatientPrefs: hospitalStore.setPatientPrefs,
    setDoctorNotes: hospitalStore.setDoctorNotes,
    saveMealPlanDraft: hospitalStore.saveMealPlanDraft,
    approveMealPlan: hospitalStore.approveMealPlan,
    updateTicketStatus: hospitalStore.updateTicketStatus,
    requestSubstitution: hospitalStore.requestSubstitution,
    resolveShortage: hospitalStore.resolveShortage,
    getDeliverableTicket: hospitalStore.getDeliverableTicket,
    canConfirmDelivery: hospitalStore.canConfirmDelivery,
    confirmDeliveryYes: hospitalStore.confirmDeliveryYes,
    confirmDeliveryNo: hospitalStore.confirmDeliveryNo,
    submitFeedback: hospitalStore.submitFeedback,
    markNotificationRead: hospitalStore.markNotificationRead,
    getActivePrescription: hospitalStore.getActivePrescription,
    getActiveMealPlan: hospitalStore.getActiveMealPlan,
    todayStr: hospitalStore.todayStr,
  }
}
