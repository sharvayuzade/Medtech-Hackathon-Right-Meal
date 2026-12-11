import { createContext, useContext, useEffect, useMemo, useState } from 'react'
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

export function LanguageToggle({ compact = false }) {
  const { lang, langs, setLang, t } = useI18n()

  return (
    <div className={`lang-toggle ${compact ? 'compact' : ''}`} role="group" aria-label={t('language')}>
      {langs.map((l) => (
        <button
          key={l.id}
          type="button"
          className={`lang-btn ${lang === l.id ? 'active' : ''}`}
          onClick={() => setLang(l.id)}
          title={l.name}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}
