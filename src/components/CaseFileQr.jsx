import { useEffect, useState } from 'react'
import { makeQrDataUrl, patientVerifyUrl } from '../utils/qr'

/** Case-file / bedside QR — affixed to patient bed or chart; Server scans this. */
export default function CaseFileQr({ patientId, accessToken, patientName, ward, bed, hospitalId, wristbandId }) {
  const [qr, setQr] = useState('')
  const token = accessToken || ''
  const url = token ? patientVerifyUrl(token) : ''

  useEffect(() => {
    if (!url) {
      setQr('')
      return
    }
    makeQrDataUrl(url).then(setQr)
  }, [url])

  if (!patientId || !token) return null

  return (
    <div className="casefile-qr panel">
      <h3>Case-file / bedside QR</h3>
      <p className="muted tiny">
        Print or affix on the bed / case file. Payload is a <strong>random access token</strong> (not
        the internal patient id). Only a logged-in Server can open the tray.
      </p>
      <div className="casefile-qr-body">
        {qr ? <img src={qr} alt={`Case-file QR for ${patientName || patientId}`} /> : null}
        <div>
          <strong>{patientName}</strong>
          <p className="muted">
            {hospitalId} · {ward} Bed {bed}
          </p>
          <p className="muted tiny">Wristband: {wristbandId || '—'}</p>
          <p className="muted tiny">Token: {token.slice(0, 8)}…</p>
          <p className="casefile-url muted tiny">{url}</p>
        </div>
      </div>
    </div>
  )
}
