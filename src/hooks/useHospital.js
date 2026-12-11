import { useEffect, useState } from 'react'
import { hospitalStore } from '../data/hospital'

export function useHospital() {
  const [state, setState] = useState(() => hospitalStore.getState())

  useEffect(() => hospitalStore.subscribe(setState), [])

  return {
    ...state,
    addPatient: hospitalStore.addPatient,
    recordPatientWeight: hospitalStore.recordPatientWeight,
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
    fulfillDiscrepancy: hospitalStore.fulfillDiscrepancy,
    recordTrayIntake: hospitalStore.recordTrayIntake,
    getCollectableTicket: hospitalStore.getCollectableTicket,
    resolveAccessToken: hospitalStore.resolveAccessToken,
    submitFeedback: hospitalStore.submitFeedback,
    submitDishChoiceRequest: hospitalStore.submitDishChoiceRequest,
    respondDishChoiceRequest: hospitalStore.respondDishChoiceRequest,
    issueDischargePlan: hospitalStore.issueDischargePlan,
    getDischargePlan: hospitalStore.getDischargePlan,
    markNotificationRead: hospitalStore.markNotificationRead,
    getActivePrescription: hospitalStore.getActivePrescription,
    getActiveMealPlan: hospitalStore.getActiveMealPlan,
    todayStr: hospitalStore.todayStr,
  }
}
