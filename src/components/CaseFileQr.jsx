import { useEffect, useState } from 'react'
import { makeQrDataUrl, patientVerifyUrl } from '../utils/qr'

/** Case-file / bedside QR — affixed to patient bed or chart; Server scans this. */
export default function CaseFileQr({ patientId, patientName, ward, bed, hospitalId }) {
  const [qr, setQr] = useState('')
  const url = patientId ? patientVerifyUrl(patientId) : ''

  useEffect(() => {
    if (!url) {
      setQr('')
      return
    }
    makeQrDataUrl(url).then(setQr)
  }, [url])

  if (!patientId) return null

  return (
    <div className="casefile-qr panel">
      <h3>Case-file / bedside QR</h3>
      <p className="muted tiny">
        Print or affix this on the patient&apos;s bed or case file. The ward <strong>Server scans</strong>{' '}
        it to open the tray checklist — it is not shown on the Server trolley screen.
      </p>
      <div className="casefile-qr-body">
        {qr ? <img src={qr} alt={`Case-file QR for ${patientName || patientId}`} /> : null}
        <div>
          <strong>{patientName}</strong>
          <p className="muted">
            {hospitalId} · {ward} Bed {bed}
          </p>
          <p className="muted tiny">ID: {patientId}</p>
          <p className="casefile-url muted tiny">{url}</p>
        </div>
      </div>
    </div>
  )
}
