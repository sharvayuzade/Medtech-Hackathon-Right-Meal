import QRCode from 'qrcode'

/** Bedside QR uses random accessToken — not guessable patient ids like p-meera. */
export function patientVerifyUrl(accessToken) {
  const base = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : ''
  return `${base}#/verify/${accessToken}`
}

export async function makeQrDataUrl(text, opts = {}) {
  return QRCode.toDataURL(text, {
    width: opts.width || 220,
    margin: 1,
    color: { dark: '#0d5c56', light: '#ffffff' },
    ...opts,
  })
}

export function parseVerifyHash(hash) {
  const raw = (hash || '').replace(/^#/, '')
  const m = raw.match(/^\/?verify\/([^/?#]+)/)
  return m ? decodeURIComponent(m[1]) : null
}
