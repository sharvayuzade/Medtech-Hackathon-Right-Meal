import fs from 'fs'

const path = 'src/App.css'
const buf = fs.readFileSync(path)

function firstInvalidUtf8(buf) {
  let i = 0
  while (i < buf.length) {
    const c = buf[i]
    if (c <= 0x7f) {
      i++
      continue
    }
    let len = 0
    if ((c & 0xe0) === 0xc0) len = 2
    else if ((c & 0xf0) === 0xe0) len = 3
    else if ((c & 0xf8) === 0xf0) len = 4
    else return i
    if (i + len > buf.length) return i
    for (let j = 1; j < len; j++) if ((buf[i + j] & 0xc0) !== 0x80) return i
    i += len
  }
  return -1
}

const bad = firstInvalidUtf8(buf)
console.log('invalid at', bad)

const text = buf.toString('utf8')
const marker = text.indexOf('Fresh RIGHT MEAL dashboards')
const headEnd = marker > 0 ? text.lastIndexOf('\n', marker - 1) : text.lastIndexOf('}')
// Keep everything before the corrupted append; find ".patient-result" block end near end of original
const keepUntil = text.indexOf('/* ')
// Better: keep until line before corrupted comment
let head = text
if (marker > 0) {
  const startComment = text.lastIndexOf('/*', marker)
  head = text.slice(0, startComment).replace(/\s+$/, '\n')
}

const extra = `
/* Fresh RIGHT MEAL dashboards */
.page-head {
  display: flex;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
  align-items: end;
}

.page-head h1 {
  font-family: var(--font-display);
  font-size: clamp(1.8rem, 4vw, 2.6rem);
  margin: 0.2rem 0 0.4rem;
  letter-spacing: -0.02em;
}

.lede {
  color: var(--ink-muted);
  max-width: 52ch;
  margin: 0;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--teal-700);
  margin: 0;
}

.stat-strip {
  display: flex;
  gap: 0.75rem;
}

.stat-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 0.85rem 1.1rem;
  min-width: 110px;
  box-shadow: var(--shadow);
}

.stat-card span {
  display: block;
  font-size: 0.72rem;
  color: var(--ink-muted);
}

.stat-card strong {
  font-family: var(--font-display);
  font-size: 1.6rem;
}

.dash-grid {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 1rem;
}

.server-grid {
  grid-template-columns: 300px 1fr;
}

.patient-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.patient-list button {
  width: 100%;
  text-align: left;
  border: 1px solid var(--line);
  background: #fff;
  border-radius: 14px;
  padding: 0.7rem 0.85rem;
  cursor: pointer;
}

.patient-list button strong {
  display: block;
}

.patient-list button span {
  font-size: 0.78rem;
  color: var(--ink-muted);
}

.patient-list button.active {
  border-color: var(--teal-700);
  background: rgba(42, 157, 143, 0.1);
}

.patient-banner {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.patient-banner h2 {
  margin: 0;
  font-family: var(--font-display);
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin: 0.75rem 0;
}

.field-block {
  margin: 0.75rem 0;
}

.chip-toggle-row,
.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.4rem;
}

.chip-toggle {
  border: 1px solid var(--line);
  background: #fff;
  border-radius: 999px;
  padding: 0.35rem 0.75rem;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.82rem;
}

.chip-toggle.on {
  background: var(--teal-900);
  color: #fff;
  border-color: var(--teal-900);
}

.chip {
  border-radius: 999px;
  padding: 0.25rem 0.65rem;
  font-size: 0.75rem;
  background: rgba(42, 157, 143, 0.12);
}

.chip.danger {
  background: rgba(255, 75, 75, 0.12);
  color: #b00020;
}

.target-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.6rem;
  margin: 1rem 0;
}

.target-row > div {
  background: rgba(42, 157, 143, 0.08);
  border-radius: 14px;
  padding: 0.7rem;
}

.target-row span {
  display: block;
  font-size: 0.72rem;
  color: var(--ink-muted);
}

.comorbidity {
  background: rgba(233, 185, 73, 0.2);
  border-radius: 12px;
  padding: 0.7rem 0.9rem;
  font-weight: 600;
}

.note-line {
  margin: 0.25rem 0;
  color: var(--ink-muted);
  font-size: 0.9rem;
}

.alert-lock {
  background: #ffecec;
  color: #8a1020;
  padding: 1rem;
  border-radius: 14px;
  font-weight: 700;
}

.portion-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}

.portion-table th,
.portion-table td {
  text-align: left;
  padding: 0.55rem 0.4rem;
  border-bottom: 1px solid var(--line);
}

.portion-table.editable input {
  width: 5rem;
}

.diet-sheet-head {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.diet-sheet-head h2 {
  margin: 0.2rem 0;
  font-family: var(--font-display);
}

.sheet-meta {
  margin: 0.15rem 0;
  color: var(--ink-muted);
  font-size: 0.9rem;
}

.qr-block {
  text-align: center;
}

.qr-block img {
  width: 160px;
  height: 160px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: #fff;
}

.qr-block span {
  display: block;
  font-size: 0.75rem;
  color: var(--ink-muted);
  margin-top: 0.25rem;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: rgba(13, 92, 86, 0.1);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: capitalize;
}

.status-pill.ok {
  background: rgba(88, 204, 2, 0.18);
  color: #2d6b00;
}

.sheet-preview {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px dashed var(--line);
}

.kanban-hint {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.ward-block {
  margin-bottom: 1.5rem;
}

.ward-block h2 {
  font-family: var(--font-display);
  margin: 0 0 0.75rem;
}

.kot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 0.85rem;
}

.kot-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 0.9rem;
  box-shadow: var(--shadow);
}

.kot-card.served {
  opacity: 0.72;
}

.kot-card.mistake {
  border-color: #ff4b4b;
}

.kot-card header,
.kot-card footer {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  align-items: start;
}

.kot-card header p {
  margin: 0.2rem 0 0;
  font-size: 0.82rem;
  color: var(--ink-muted);
}

.portion-mini {
  list-style: none;
  padding: 0;
  margin: 0.75rem 0;
}

.portion-mini li {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  padding: 0.2rem 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.trolley-list {
  list-style: none;
  padding: 0;
  margin: 0.75rem 0 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.trolley-list button {
  width: 100%;
  text-align: left;
  border: 1px solid var(--line);
  background: #fff;
  border-radius: 14px;
  padding: 0.7rem 0.85rem;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.trolley-list em {
  font-size: 0.72rem;
  color: var(--ink-muted);
  font-style: normal;
}

.trolley-list.dim button {
  opacity: 0.75;
}

.serve-check {
  list-style: none;
  padding: 0;
  margin: 0.5rem 0 1rem;
}

.serve-check li {
  padding: 0.45rem 0;
  border-bottom: 1px solid var(--line);
}

.serve-check label {
  flex-direction: row;
  align-items: center;
  gap: 0.65rem;
  font-weight: 500;
}

.empty-serve {
  text-align: center;
  padding: 2rem 1rem;
}

.demo-hint code {
  background: rgba(42, 157, 143, 0.12);
  padding: 0.15rem 0.4rem;
  border-radius: 6px;
}

.pref-banner {
  margin-top: 1rem;
  padding: 0.75rem;
  background: rgba(47, 111, 237, 0.08);
  border-radius: 12px;
  font-size: 0.85rem;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(10, 40, 38, 0.45);
  display: grid;
  place-items: center;
  z-index: 50;
  padding: 1rem;
}

.modal {
  width: min(420px, 100%);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.check-inline {
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
}

.muted.tiny {
  font-size: 0.78rem;
}

.login-email-row {
  display: flex;
  gap: 0.5rem;
}

.login-email-row input {
  flex: 1;
}

.role-card.role-nutritionist .role-card-label {
  color: var(--teal-700);
}
.role-card.role-kitchen .role-card-label {
  color: #8a5a12;
}
.role-card.role-server .role-card-label {
  color: #1f4b6e;
}

@media (max-width: 900px) {
  .dash-grid,
  .server-grid {
    grid-template-columns: 1fr;
  }
  .field-row,
  .target-row {
    grid-template-columns: 1fr;
  }
}
`

// Also strip any other replacement chars from head
head = head.replace(/\uFFFD/g, '')

fs.writeFileSync(path, head + '\n' + extra, 'utf8')
console.log('rewrote', path, 'invalid now', firstInvalidUtf8(fs.readFileSync(path)))
