import { useEffect, useState } from 'react'
import './App.css'
import { ROLES } from './auth/roles'
import { useAuth } from './auth/AuthContext'
import { Phase2Context } from './Phase2Context'
import { NavFocusProvider } from './NavFocusContext'
import Login from './pages/Login'
import DoctorPortal from './pages/DoctorPortal'
import DietitianPortal from './pages/DietitianPortal'
import KitchenPortal from './pages/KitchenPortal'
import ServerPortal from './pages/ServerPortal'
import PatientPortal from './pages/PatientPortal'
import CriticalCareStub from './pages/CriticalCareStub'
import DemoServingBoard from '../demo test/DemoServingBoard'
import { hospitalStore } from './data/hospital'
import { parseVerifyHash } from './utils/qr'

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return hash
}

function useHashVerifyId() {
  const hash = useHashRoute()
  return parseVerifyHash(hash)
}

export default function App() {
  const { user, isAuthenticated, logout } = useAuth()
  const hash = useHashRoute()
  const verifyToken = useHashVerifyId()
  const [phase2, setPhase2] = useState(false)

  useEffect(() => {
    if (user && !ROLES[user.role]) {
      logout()
    }
  }, [user, logout])

  if (/^#\/?demo-test\/?$/.test(hash)) {
    return <DemoServingBoard />
  }

  if (!isAuthenticated || !ROLES[user?.role]) {
    return <Login />
  }

  const qrPatient =
    verifyToken && user.role === 'server'
      ? hospitalStore.resolveAccessToken(verifyToken)
      : null

  return (
    <NavFocusProvider>
      {verifyToken && user.role === 'server' ? (
        <div>
          <div className="override-bar">
            <span>
              {qrPatient
                ? `QR token resolved · ${qrPatient.name} · Bed ${qrPatient.bed}`
                : 'QR token not recognised — staff login required; token must match case-file'}
            </span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                window.location.hash = ''
              }}
            >
              Clear QR link
            </button>
          </div>
          <ServerPortal initialPatientId={qrPatient?.id || ''} />
        </div>
      ) : phase2 ? (
        <CriticalCareStub onBack={() => setPhase2(false)} />
      ) : (
        <Phase2Context.Provider value={{ openPhase2: () => setPhase2(true) }}>
          {user.role === 'doctor' ? <DoctorPortal /> : null}
          {user.role === 'dietitian' ? <DietitianPortal /> : null}
          {user.role === 'kitchen' ? <KitchenPortal /> : null}
          {user.role === 'server' ? <ServerPortal /> : null}
          {user.role === 'patient' ? <PatientPortal /> : null}
        </Phase2Context.Provider>
      )}
    </NavFocusProvider>
  )
}
