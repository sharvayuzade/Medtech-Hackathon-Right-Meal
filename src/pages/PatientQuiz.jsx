import { useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import {
  PATIENT_QUESTIONS,
  buildProfileFromAnswers,
  summarizeRules,
} from '../data/patientQuiz'
import { useHospital } from '../hooks/useHospital'
import { useI18n } from '../i18n/I18nContext'

const SLOT_IDS = ['breakfast', 'lunch', 'dinner', 'snack']

export default function PatientQuiz() {
  const { t } = useI18n()
  const { setPatientCheckIn } = useHospital()
  const [phase, setPhase] = useState('intro')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [streak, setStreak] = useState(0)
  const [slot, setSlot] = useState('lunch')
  const [saved, setSaved] = useState(false)

  const question = PATIENT_QUESTIONS[index]
  const progress = (Object.keys(answers).length / PATIENT_QUESTIONS.length) * 100

  const profile = useMemo(
    () => buildProfileFromAnswers(answers, { slot }),
    [answers, slot],
  )

  const ruleLines = useMemo(() => summarizeRules(profile, t), [profile, t])

  const answer = (yes) => {
    if (feedback) return
    setFeedback(yes ? 'yes' : 'no')
    setStreak((s) => s + 1)
    const nextAnswers = { ...answers, [question.id]: yes }

    setTimeout(() => {
      setAnswers(nextAnswers)
      setFeedback(null)
      if (index >= PATIENT_QUESTIONS.length - 1) {
        const finalProfile = buildProfileFromAnswers(nextAnswers, { slot })
        setPatientCheckIn(finalProfile)
        setSaved(true)
        setPhase('result')
      } else {
        setIndex((i) => i + 1)
      }
    }, 420)
  }

  const restart = () => {
    setPhase('intro')
    setIndex(0)
    setAnswers({})
    setFeedback(null)
    setStreak(0)
    setSaved(false)
  }

  return (
    <AppShell subtitle={t('patient_sub')}>
      {phase === 'intro' && (
        <section className="patient-intro panel">
          <div className="duo-mascot" aria-hidden="true">
            <span>🍽️</span>
          </div>
          <h2>{t('patient_intro_title')}</h2>
          <p>{t('patient_intro_sub')}</p>

          <div className="field" style={{ maxWidth: 360, margin: '1.25rem auto', textAlign: 'left' }}>
            <label>{t('patient_which_meal')}</label>
            <div className="quiet-slots">
              {SLOT_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`quiet-slot ${slot === id ? 'selected' : ''}`}
                  onClick={() => setSlot(id)}
                >
                  {t(`slot_${id}`)}
                </button>
              ))}
            </div>
          </div>

          <button type="button" className="btn btn-primary duo-start" onClick={() => setPhase('quiz')}>
            {t('patient_start')}
          </button>
          <p className="hint-inline">{t('patient_q_count', { n: PATIENT_QUESTIONS.length })}</p>
        </section>
      )}

      {phase === 'quiz' && question && (
        <section className="duo-quiz panel">
          <div className="duo-progress-wrap">
            <div className="duo-progress" style={{ '--p': `${progress}%` }} />
            <div className="duo-meta">
              <span>
                {index + 1} / {PATIENT_QUESTIONS.length}
              </span>
              <span className="duo-streak">🔥 {streak}</span>
            </div>
          </div>

          <div className={`duo-card ${feedback ? `flash-${feedback}` : ''}`}>
            <div className="duo-icon" aria-hidden="true">
              {question.icon}
            </div>
            <h2>{t(question.promptKey)}</h2>
            <p className="meal-desc">{t(question.hintKey)}</p>
          </div>

          <div className="duo-actions">
            <button
              type="button"
              className={`duo-btn duo-no ${feedback === 'no' ? 'pressed' : ''}`}
              onClick={() => answer(false)}
            >
              <span className="duo-x">✕</span>
              {t('no')}
            </button>
            <button
              type="button"
              className={`duo-btn duo-yes ${feedback === 'yes' ? 'pressed' : ''}`}
              onClick={() => answer(true)}
            >
              <span className="duo-check">✓</span>
              {t('yes')}
            </button>
          </div>
        </section>
      )}

      {phase === 'result' && (
        <section className="panel patient-result">
          <div className="duo-mascot" aria-hidden="true" style={{ marginBottom: '0.75rem' }}>
            <span>🎉</span>
          </div>
          <div className="panel-head" style={{ textAlign: 'center' }}>
            <h2>{t('patient_result_title')}</h2>
            <p>{t('patient_result_sub')}</p>
          </div>

          <div className="duo-rules side-card">
            <h3>{t('patient_rules')}</h3>
            <ul className="pass-list">
              {ruleLines.map((line) => (
                <li key={line}>✓ {line}</li>
              ))}
            </ul>
          </div>

          <p className="hint-inline" style={{ textAlign: 'center' }}>
            {saved ? t('patient_prefs_saved') : ''}
          </p>

          <div className="cta-row" style={{ justifyContent: 'center', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-ghost" onClick={restart}>
              {t('patient_retake')}
            </button>
          </div>
        </section>
      )}
    </AppShell>
  )
}
