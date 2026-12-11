import { useEffect, useState } from 'react'
import './App.css'
import { ROLES } from './auth/roles'
import { useAuth } from './auth/AuthContext'
import Login from './pages/Login'
import DoctorPortal from './pages/DoctorPortal'
import DietitianPortal from './pages/DietitianPortal'
import KitchenPortal from './pages/KitchenPortal'
import ServerPortal from './pages/ServerPortal'
import PatientPortal from './pages/PatientPortal'
import CriticalCareStub from './pages/CriticalCareStub'
import { parseVerifyHash } from './utils/qr'

function useHashVerifyId() {
  const [id, setId] = useState(() => parseVerifyHash(window.location.hash))
  useEffect(() => {
    const onHash = () => setId(parseVerifyHash(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return id
}

export default function App() {
  const { user, isAuthenticated, logout } = useAuth()
  const verifyId = useHashVerifyId()
  const [phase2, setPhase2] = useState(false)

  // Clear legacy sessions
  useEffect(() => {
    if (user && !ROLES[user.role]) {
      logout()
    }
  }, [user, logout])

  if (!isAuthenticated || !ROLES[user?.role]) {
    return <Login />
  }

  // Deep link: open server verify for patient (must be logged in as server ideally)
  if (verifyId && user.role === 'server') {
    return (
      <div>
        <div className="override-bar">
          <span>Opened from case-file QR: {verifyId}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { window.location.hash = '' }}>
            Clear QR link
          </button>
        </div>
        <ServerPortal initialPatientId={verifyId} />
      </div>
    )
  }

  if (phase2) {
    return <CriticalCareStub onBack={() => setPhase2(false)} />
  }

  const withPhase2 = (node) => (
    <div>
      <div className="phase2-bar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPhase2(true)}>
          Critical care (Phase 2 stub)
        </button>
      </div>
      {node}
    </div>
  )

  if (user.role === 'doctor') return withPhase2(<DoctorPortal />)
  if (user.role === 'dietitian') return withPhase2(<DietitianPortal />)
  if (user.role === 'kitchen') return withPhase2(<KitchenPortal />)
  if (user.role === 'server') return withPhase2(<ServerPortal />)
  if (user.role === 'patient') return withPhase2(<PatientPortal />)
  return <Login />
}
