import { createContext, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import { DICTS, LANGS, interpolate } from './translations'

const STORAGE_KEY = 'nutrix_lang'
const I18nContext = createContext(null)

function loadLang() {
  try {
    const v = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('rightmeal_lang')
    if (v && DICTS[v]) return v
  } catch {
    /* ignore */
  }
  return 'en'
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(loadLang)

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : lang
  }, [lang])

  const value = useMemo(() => {
    const dict = DICTS[lang] || DICTS.en
    return {
      lang,
      langs: LANGS,
      setLang(next) {
        if (!DICTS[next]) return
        localStorage.setItem(STORAGE_KEY, next)
        setLangState(next)
      },
      t(key, vars) {
        const raw = dict[key] ?? DICTS.en[key] ?? key
        return interpolate(raw, vars)
      },
    }
  }, [lang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}

/** Shows only the active language; opens a dropdown for EN / HI / MR. */
export function LanguageToggle({ compact = false }) {
  const { lang, langs, setLang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()
  const current = langs.find((l) => l.id === lang) || langs[0]

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    // capture:false so item handlers run first; listen on pointerdown outside only
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const pickLang = (id) => {
    setLang(id)
    setOpen(false)
  }

  return (
    <div
      className={`lang-switcher${compact ? ' compact' : ''}${open ? ' is-open' : ''}`}
      ref={rootRef}
    >
      <button
        type="button"
        className="lang-switcher-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={t('language')}
        title={current?.name}
        onClick={() => setOpen((v) => !v)}
      >
        <svg className="lang-switcher-globe" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M3 12h18M12 3c2.5 2.8 3.8 5.8 3.8 9s-1.3 6.2-3.8 9c-2.5-2.8-3.8-5.8-3.8-9s1.3-6.2 3.8-9z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          />
        </svg>
        <span className="lang-switcher-code">{current?.label}</span>
        <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
          <path
            d="M7 10l5 5 5-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open ? (
        <div className="lang-switcher-menu" id={menuId} role="menu">
          <p className="lang-switcher-hint">{t('language')}</p>
          {langs.map((l) => {
            const active = lang === l.id
            return (
              <button
                key={l.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                className={`lang-switcher-item${active ? ' is-active' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  pickLang(l.id)
                }}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  pickLang(l.id)
                }}
              >
                <span className="lang-switcher-item-code">{l.label}</span>
                <span className="lang-switcher-item-name">{l.name}</span>
                {active ? <span className="lang-switcher-now">{t('now')}</span> : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
