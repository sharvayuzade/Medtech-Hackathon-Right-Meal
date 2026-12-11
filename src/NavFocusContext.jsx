import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const NavFocusContext = createContext({
  focus: null,
  navigateFromNotification: () => {},
  clearFocus: () => {},
})

export function NavFocusProvider({ children }) {
  const [focus, setFocus] = useState(null)

  const navigateFromNotification = useCallback((notification) => {
    if (!notification) return
    const meta = notification.meta || {}
    setFocus({
      id: `${notification.id}-${Date.now()}`,
      type: notification.type,
      patientId: meta.patientId || null,
      ticketId: meta.ticketId || null,
      requestId: meta.requestId || meta.shortageId || meta.feedbackId || null,
      prescriptionVersionId: meta.prescriptionVersionId || null,
      at: Date.now(),
    })
  }, [])

  const clearFocus = useCallback(() => setFocus(null), [])

  const value = useMemo(
    () => ({ focus, navigateFromNotification, clearFocus }),
    [focus, navigateFromNotification, clearFocus],
  )

  return <NavFocusContext.Provider value={value}>{children}</NavFocusContext.Provider>
}

export function useNavFocus() {
  return useContext(NavFocusContext)
}
