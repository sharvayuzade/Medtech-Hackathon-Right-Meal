/**
 * Gemini multimodal plate leftover analysis (Google AI Studio).
 * Key must live in VITE_GEMINI_API_KEY (.env.local) — never hardcode in source.
 */

const MODEL = 'gemini-2.5-flash'
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`

export function hasGeminiKey() {
  return Boolean(String(import.meta.env.VITE_GEMINI_API_KEY || '').trim())
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      const base64 = result.includes(',') ? result.split(',')[1] : result
      resolve(base64)
    }
    reader.onerror = () => reject(new Error('Could not read image'))
    reader.readAsDataURL(file)
  })
}

function buildPrompt(servedItems = []) {
  const menu =
    servedItems.length > 0
      ? servedItems
          .map((it) => `- ${it.name || it.label || it.foodId}: served ~${it.grams || '?'} g`)
          .join('\n')
      : '- (menu unknown — identify by sight; Indian hospital tray foods OK)'

  return `You are a clinical nutrition assistant reviewing a hospital meal tray AFTER the patient ate.
Analyze the leftover food on the plate in the photo.

Served tray (what was delivered — use as ground truth when possible):
${menu}

Return ONLY valid JSON (no markdown) with this shape:
{
  "summary": "one short sentence",
  "plateIntake": "all|most|half|little|none",
  "eatenPercent": 0-100,
  "leftoverPercent": 0-100,
  "items": [
    {
      "name": "dish name",
      "servedGramsEst": number or null,
      "leftoverGramsEst": number,
      "eatenGramsEst": number,
      "kcal": number,
      "proteinG": number,
      "carbsG": number,
      "fatG": number,
      "fiberG": number
    }
  ],
  "totalsLeft": { "kcal": number, "proteinG": number, "carbsG": number, "fatG": number, "fiberG": number },
  "totalsEaten": { "kcal": number, "proteinG": number, "carbsG": number, "fatG": number, "fiberG": number },
  "confidence": 0-1,
  "notes": "clinical tip for dietitian/doctor"
}

Rules:
- Prefer Indian ward foods (dal, roti, rice, sabzi, khichdi, idli, curd, etc.).
- plateIntake: all ≈ finished; most ≈ ~¾ eaten; half ≈ ~½; little ≈ few bites; none ≈ barely touched.
- totalsEaten = what the patient likely consumed; totalsLeft = leftovers still on plate.
- Be conservative; if unsure, lower confidence and say so in notes.
- Numbers must be numeric, not strings.`
}

function safeParseJson(text) {
  const raw = String(text || '').trim()
  try {
    return JSON.parse(raw)
  } catch {
    const match = raw.match(/\{[\s\S]*\}/)
    if (match) {
      try {
        return JSON.parse(match[0])
      } catch {
        return null
      }
    }
    return null
  }
}

function normalizeAnalysis(parsed) {
  if (!parsed || typeof parsed !== 'object') return null
  const allowed = ['all', 'most', 'half', 'little', 'none']
  let plateIntake = String(parsed.plateIntake || '').toLowerCase()
  if (!allowed.includes(plateIntake)) {
    const eaten = Number(parsed.eatenPercent)
    if (eaten >= 90) plateIntake = 'all'
    else if (eaten >= 65) plateIntake = 'most'
    else if (eaten >= 40) plateIntake = 'half'
    else if (eaten >= 15) plateIntake = 'little'
    else plateIntake = 'none'
  }
  const zero = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 }
  const pickMacros = (obj) => ({
    kcal: Number(obj?.kcal) || 0,
    proteinG: Number(obj?.proteinG) || 0,
    carbsG: Number(obj?.carbsG) || 0,
    fatG: Number(obj?.fatG) || 0,
    fiberG: Number(obj?.fiberG) || 0,
  })
  return {
    summary: String(parsed.summary || 'Plate analyzed'),
    plateIntake,
    eatenPercent: Number(parsed.eatenPercent) || 0,
    leftoverPercent: Number(parsed.leftoverPercent) || 0,
    items: Array.isArray(parsed.items) ? parsed.items : [],
    totalsLeft: pickMacros(parsed.totalsLeft || zero),
    totalsEaten: pickMacros(parsed.totalsEaten || zero),
    confidence: Math.min(1, Math.max(0, Number(parsed.confidence) || 0.5)),
    notes: String(parsed.notes || ''),
    model: MODEL,
    at: new Date().toISOString(),
  }
}

/**
 * @param {File|Blob} imageFile
 * @param {{ name?: string, label?: string, foodId?: string, grams?: number }[]} servedItems
 */
export async function analyzePlatePhoto(imageFile, servedItems = []) {
  const apiKey = String(import.meta.env.VITE_GEMINI_API_KEY || '').trim()
  if (!apiKey) {
    return { error: 'Add VITE_GEMINI_API_KEY in .env.local (Google AI Studio key).' }
  }
  if (!imageFile) return { error: 'Choose a plate photo first.' }

  const mimeType = imageFile.type || 'image/jpeg'
  if (!/^image\/(jpeg|jpg|png|webp|gif)$/i.test(mimeType)) {
    return { error: 'Use a JPG, PNG, or WebP plate photo.' }
  }

  let base64
  try {
    base64 = await fileToBase64(imageFile)
  } catch (e) {
    return { error: e.message || 'Could not read image' }
  }

  const body = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: buildPrompt(servedItems) },
          { inlineData: { mimeType, data: base64 } },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
    },
  }

  let res
  try {
    res = await fetch(`${ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    return { error: 'Network error calling Gemini — check connection.' }
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg =
      data?.error?.message ||
      (res.status === 400
        ? 'Gemini rejected the request (key or model).'
        : `Gemini error ${res.status}`)
    return { error: msg }
  }

  const text =
    data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join('\n') || ''
  const parsed = safeParseJson(text)
  const analysis = normalizeAnalysis(parsed)
  if (!analysis) {
    return { error: 'Could not parse Gemini plate JSON. Try a clearer photo.' }
  }
  return { analysis, previewDataUrl: `data:${mimeType};base64,${base64}` }
}

export function formatVisionMacros(m) {
  if (!m) return ''
  return `${Math.round(m.kcal || 0)} kcal · P ${Math.round(m.proteinG || 0)}g · C ${Math.round(m.carbsG || 0)}g · F ${Math.round(m.fatG || 0)}g · fiber ${Math.round(m.fiberG || 0)}g`
}
