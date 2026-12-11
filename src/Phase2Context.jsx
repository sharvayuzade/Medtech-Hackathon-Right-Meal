import { createContext, useContext } from 'react'

export const Phase2Context = createContext({ openPhase2: null })

export function usePhase2() {
  return useContext(Phase2Context)
}
