'use client'

import { useState } from 'react'
import { addDemoPayment } from '@/lib/demo-payments'

type UserRole = 'directeur' | 'caissier' | 'comptable'
type PaymentMode = 'especes' | 'cheque' | 'virement' | 'mobile'

interface AppUser { name: string; role: UserRole }

interface Student {
  id: number; name: string; classe: string
  total: number; paid: number; parentName: string; parentPhone: string
}

interface StaffMember {
  id: number; name: string; role: 'caissier' | 'comptable'
  canSendReminders: boolean; canViewReports: boolean; addedDate: string
}

interface PaymentEvent {
  id: string; studentName: string; parentName: string; amount: number
  date: string; operator: string; reference: string; recordedBy: string; mode: PaymentMode
}

const DEMO_USERS: AppUser[] = [
  { name: 'M. Ouattara', role: 'directeur' },
  { name: 'Marie Koné', role: 'caissier' },
  { name: 'Paul Assi', role: 'comptable' },
]

const ROLE_LABELS: Record<UserRole, string> = {
  directeur: 'Directeur', caissier: 'Caissier(ère)', comptable: 'Comptable',
}

const ROLE_COLORS: Record<UserRole, string> = {
  directeur: 'bg-emerald-100 text-emerald-700',
  caissier: 'bg-teal-100 text-teal-700',
  comptable: 'bg-cyan-100 text-cyan-700',
}

const INITIAL_STUDENTS: Student[] = [
  { id: 1, name: 'Kofi Mensah',     classe: '3ème A',      total: 150000, paid: 75000,  parentName: 'Jean Mensah',    parentPhone: '+225 07 12 34 56' },
  { id: 2, name: 'Aminata Diallo',  classe: '5ème B',      total: 150000, paid: 150000, parentName: 'Moussa Diallo',  parentPhone: '+225 05 98 76 54' },
  { id: 3, name: 'Ibrahim Traoré',  classe: '4ème C',      total: 180000, paid: 50000,  parentName: 'Koné Traoré',    parentPhone: '+225 01 23 45 67' },
  { id: 4, name: 'Fatou Coulibaly', classe: 'Terminale A', total: 200000, paid: 0,      parentName: 'Adama Coulibaly',parentPhone: '+225 07 65 43 21' },
]

const INITIAL_STAFF: StaffMember[] = [
  { id: 1, name: 'Marie Koné', role: 'caissier',  canSendReminders: true,  canViewReports: false, addedDate: '10 mai 2026' },
  { id: 2, name: 'Paul Assi',  role: 'comptable', canSendReminders: false, canViewReports: true,  addedDate: '12 mai 2026' },
]

const SMS_TEMPLATES = [
  { id: 1, label: 'Rappel cordial', content: 'Cher(e) {parent}, un solde de {montant} reste à régler pour la scolarité de {eleve}. Merci de régulariser.' },
  { id: 2, label: 'Rappel urgent',  content: 'Cher(e) {parent}, le paiement de {montant} pour {eleve} est toujours en attente. Contactez l\'administration rapidement.' },
  { id: 3, label: 'Dernier avis',   content: 'AVIS FINAL — {parent} : la scolarité de {eleve} présente un solde de {montant}. Sans paiement sous 48h, des mesures seront prises.' },
]

const PAYMENT_MODES: { id: PaymentMode; label: string; icon: string; needsRef: boolean }[] = [
  { id: 'especes',  label: 'Espèces',  icon: '💵', needsRef: false },
  { id: 'cheque',   label: 'Chèque',   icon: '🏦', needsRef: true },
  { id: 'virement', label: 'Virement', icon: '🔄', needsRef: true },
]

const OPERATORS_SIM = ['Wave', 'Orange Money', 'MTN MoMo', 'Moov Money']

function fmt(n: number) { return new Intl.NumberFormat('fr-FR').format(n) + ' FCFA' }
function genRef() { return 'SP-' + Math.random().toString(36).substring(2, 8).toUpperCase() }
function nowLabel() { return new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
function modeName(mode: PaymentMode): string {
  const map: Record<PaymentMode, string> = { especes: 'Espèces', cheque: 'Chèque', virement: 'Virement bancaire', mobile: 'Mobile Money' }
  return map[mode]
}

// ─── Reçu ────────────────────────────────────────────────────────────────────

function ReceiptCard({ evt }: { evt: PaymentEvent }) {
  const rows: [string, string][] = [
    ['Élève', evt.studentName],
    ['Parent / Tuteur', evt.parentName],
    ['Date', evt.date],
    ['Mode de paiement', modeName(evt.mode)],
    ['Opérateur / Ref.', evt.operator],
    ['Enregistré par', evt.recordedBy],
    ['Référence', evt.reference],
  ]
  return (
    <div className="border-2 border-dashed border-emerald-200 rounded-2xl overflow-hidden">
      <div className="bg-emerald-700 text-white px-4 py-5 text-center">
        <p className="font-black text-2xl tracking-widest">ScolarPay</p>
        <p className="text-emerald-300 text-sm mt-1">REÇU DE PAIEMENT OFFICIEL</p>
      </div>
      <div className="px-5 py-5 bg-white space-y-4 font-mono">
        <div className="text-center border-b border-dashed border-gray-200 pb-4">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <span className="text-3xl">✅</span>
          </div>
          <p className="text-3xl font-black text-emerald-600">{fmt(evt.amount)}</p>
          <p className="text-sm text-gray-400 mt-1">Paiement encaissé</p>
        </div>
        <div className="space-y-2.5 border-b border-dashed border-gray-200 pb-4">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between text-sm gap-2">
              <span className="text-gray-400 flex-shrink-0">{label}</span>
              <span className="font-semibold text-gray-800 text-right break-words max-w-[55%]">{value}</span>
            </div>
          ))}
        </div>
        <div className="bg-emerald-50 rounded-xl p-3 text-center">
          <p className="text-sm text-emerald-600 font-medium">Document officiel certifié — ScolarPay</p>
        </div>
      </div>
    </div>
  )
}

// ─── Vue générale ─────────────────────────────────────────────────────────────

function TabVue({ students, events, onViewReceipt }: { students: Student[]; events: PaymentEvent[]; onViewReceipt: (e: PaymentEvent) => void }) {
  const totalCollecte = students.reduce((s, e) => s + e.paid, 0)
  const totalArrieres = students.reduce((s, e) => s + (e.total - e.paid), 0)
  const soldes = students.filter(s => s.paid >= s.total).length
  const impayés = students.filter(s => s.paid < s.total).length

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Total collecté',    value: fmt(totalCollecte), color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
          { label: 'Arriérés en cours', value: fmt(totalArrieres), color: 'text-red-500',     bg: 'bg-red-50 border-red-100' },
          { label: 'Élèves soldés',     value: `${soldes} / ${students.length}`, color: 'text-teal-600', bg: 'bg-teal-50 border-teal-100' },
          { label: 'Parents à relancer',value: `${impayés}`,       color: 'text-orange-500', bg: 'bg-orange-50 border-orange-100' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`rounded-2xl border p-4 shadow-sm ${bg}`}>
            <p className="text-sm text-gray-500 mb-1 font-medium">{label}</p>
            <p className={`text-xl font-black leading-tight ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-1">Derniers paiements reçus</h2>
        <p className="text-sm text-gray-400 mb-4">Espèces, chèque ou Mobile Money</p>
        {events.length === 0 ? (
          <div className="text-center py-10">
            <span className="text-5xl">📭</span>
            <p className="text-base text-gray-400 mt-3">Aucun paiement enregistré</p>
          </div>
        ) : (
          <div className="space-y-2">
            {events.slice(0, 5).map(evt => (
              <button key={evt.id} onClick={() => onViewReceipt(evt)}
                className="w-full text-left flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-100 rounded-xl hover:bg-emerald-100 transition-colors">
                <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-base">✓</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-base font-bold text-gray-800 truncate">{evt.parentName}</p>
                  <p className="text-sm text-gray-500">Pour {evt.studentName} · {modeName(evt.mode)}</p>
                  <p className="text-sm text-gray-400">Par {evt.recordedBy}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-base font-black text-emerald-600">{fmt(evt.amount)}</p>
                  <p className="text-sm text-gray-400">Voir reçu</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Élèves ───────────────────────────────────────────────────────────────────

type Filter = 'tous' | 'impayés' | 'soldés'

function TabEleves({ students, currentUser, onRelancer, onSimulerPaiement }: {
  students: Student[]; currentUser: AppUser
  onRelancer: () => void; onSimulerPaiement: (s: Student) => void
}) {
  const [filter, setFilter] = useState<Filter>('tous')
  const canSimulate = currentUser.role === 'directeur'
  const canRelancer = currentUser.role === 'directeur' || currentUser.role === 'caissier'
  const counts = {
    tous:    students.length,
    impayés: students.filter(s => s.paid < s.total).length,
    soldés:  students.filter(s => s.paid >= s.total).length,
  }
  const filtered = students.filter(s =>
    filter === 'tous' ? true : filter === 'impayés' ? s.paid < s.total : s.paid >= s.total
  )

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(['tous', 'impayés', 'soldés'] as Filter[]).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold capitalize transition-colors ${filter === f
              ? f === 'impayés' ? 'bg-orange-500 text-white' : f === 'soldés' ? 'bg-emerald-500 text-white' : 'bg-emerald-700 text-white'
              : 'bg-white border border-gray-200 text-gray-600'}`}>
            {f} ({counts[f]})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(student => {
          const remaining = student.total - student.paid
          const percent = Math.round((student.paid / student.total) * 100)
          const solde = remaining === 0
          return (
            <div key={student.id} className={`bg-white rounded-2xl border p-4 shadow-sm ${solde ? 'border-emerald-200' : 'border-gray-200'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-bold text-gray-800 text-base">{student.name}</p>
                  <p className="text-sm text-gray-400">{student.classe}</p>
                </div>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${solde ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                  {solde ? '✓ Soldé' : 'Impayé'}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-3 bg-gray-50 rounded-xl px-3 py-2.5">
                <span className="text-lg">👤</span>
                <div>
                  <p className="text-sm font-semibold text-gray-700">{student.parentName}</p>
                  <p className="text-sm text-gray-400">{student.parentPhone}</p>
                </div>
              </div>

              <div className="space-y-1.5 mb-3">
                <div className="flex justify-between text-sm"><span className="text-gray-400">Scolarité totale</span><span className="font-semibold text-gray-700">{fmt(student.total)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-emerald-500">Payé</span><span className="font-bold text-emerald-600">{fmt(student.paid)}</span></div>
                {remaining > 0 && <div className="flex justify-between text-sm"><span className="text-red-400">Reste</span><span className="font-bold text-red-500">{fmt(remaining)}</span></div>}
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-sm text-gray-400 mb-1.5"><span>Progression</span><span className="font-bold">{percent}%</span></div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full transition-all duration-700 ${solde ? 'bg-emerald-500' : 'bg-emerald-400'}`} style={{ width: `${percent}%` }} />
                </div>
              </div>

              {!solde && (
                <div className="flex gap-2">
                  {canRelancer && (
                    <button onClick={onRelancer}
                      className="flex-1 bg-emerald-600 text-white text-sm font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-transform">
                      📨 Relancer le parent
                    </button>
                  )}
                  {canSimulate && (
                    <button onClick={() => onSimulerPaiement(student)}
                      className="flex-1 border-2 border-dashed border-gray-300 text-gray-500 text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5 hover:border-emerald-400 hover:text-emerald-600 transition-colors">
                      📥 Simuler paiement
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <span className="text-5xl">🎉</span>
            <p className="font-bold text-emerald-600 mt-3 text-lg">Tous les élèves sont soldés !</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Relances ─────────────────────────────────────────────────────────────────

function TabRelances({ students, onSend }: { students: Student[]; onSend: (s: Student, ch: 'sms' | 'whatsapp') => void }) {
  const [tpl, setTpl] = useState(0)
  const debtors = students.filter(s => s.paid < s.total)

  return (
    <div className="space-y-5">
      {/* Sélecteur de modèle horizontal */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h2 className="text-base font-bold text-gray-800 mb-1">Modèle de message</h2>
        <p className="text-sm text-gray-400 mb-3">Envoyé au parent, jamais à l&apos;élève</p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {SMS_TEMPLATES.map((t, idx) => (
            <button key={t.id} onClick={() => setTpl(idx)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl border-2 text-sm font-bold transition-colors whitespace-nowrap ${
                tpl === idx ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 bg-gray-50 text-gray-500'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="mt-3 bg-emerald-50 border border-emerald-100 rounded-xl p-3">
          <p className="text-sm text-gray-600 italic leading-relaxed">{SMS_TEMPLATES[tpl].content}</p>
        </div>
      </div>

      {/* Liste des parents — grille 2 colonnes */}
      <div>
        <h2 className="text-base font-bold text-gray-800 mb-1">Parents à contacter</h2>
        <p className="text-sm text-gray-400 mb-3">{debtors.length} parent(s) avec solde impayé</p>
        {debtors.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-gray-200">
            <span className="text-5xl">🎉</span>
            <p className="font-bold text-emerald-600 mt-3 text-base">Aucune relance nécessaire !</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {debtors.map(student => {
              const remaining = student.total - student.paid
              const preview = SMS_TEMPLATES[tpl].content
                .replace('{parent}', student.parentName)
                .replace('{montant}', fmt(remaining))
                .replace('{eleve}', student.name)
              return (
                <div key={student.id} className="bg-white border border-gray-200 rounded-2xl p-3 shadow-sm flex flex-col gap-2">
                  <div>
                    <p className="font-bold text-gray-800 text-sm leading-tight">{student.parentName}</p>
                    <p className="text-xs text-gray-400">Parent de {student.name}</p>
                    <p className="text-xs text-emerald-600 font-semibold mt-0.5">{student.parentPhone}</p>
                    <p className="text-sm font-black text-red-500 mt-1">{fmt(remaining)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-2 flex-1">
                    <p className="text-xs text-gray-500 italic leading-relaxed line-clamp-3">&quot;{preview}&quot;</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => onSend(student, 'sms')}
                      className="flex-1 bg-emerald-500 text-white text-xs font-bold py-2 rounded-xl active:scale-95 transition-transform">
                      📱 SMS
                    </button>
                    <button onClick={() => onSend(student, 'whatsapp')}
                      className="flex-1 bg-green-600 text-white text-xs font-bold py-2 rounded-xl active:scale-95 transition-transform">
                      💬 WA
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Caisse ───────────────────────────────────────────────────────────────────

function TabCaisse({ students, currentUser, onRecord }: {
  students: Student[]; currentUser: AppUser
  onRecord: (studentId: number, amount: number, mode: PaymentMode, ref: string) => void
}) {
  const [studentId, setStudentId] = useState<number | ''>('')
  const [amount, setAmount] = useState('')
  const [mode, setMode] = useState<PaymentMode>('especes')
  const [ref, setRef] = useState('')
  const [done, setDone] = useState(false)

  const unpaid = students.filter(s => s.paid < s.total)
  const selected = unpaid.find(s => s.id === studentId) ?? null
  const maxAmount = selected ? selected.total - selected.paid : 0
  const modeObj = PAYMENT_MODES.find(m => m.id === mode)!
  const parsedAmount = parseInt(amount, 10)
  const isValid = selected && !isNaN(parsedAmount) && parsedAmount > 0 && parsedAmount <= maxAmount && (!modeObj.needsRef || ref.trim())

  function handleSubmit() {
    if (!isValid || !selected) return
    onRecord(selected.id, parsedAmount, mode, ref)
    setStudentId(''); setAmount(''); setMode('especes'); setRef('')
    setDone(true)
    setTimeout(() => setDone(false), 3000)
  }

  return (
    <div className="space-y-4">
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
        <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0">
          <span className="text-white font-black text-lg">{currentUser.name[0]}</span>
        </div>
        <div>
          <p className="text-base font-bold text-emerald-800">{currentUser.name}</p>
          <p className="text-sm text-emerald-500">{ROLE_LABELS[currentUser.role]} — votre nom figurera sur le reçu</p>
        </div>
      </div>

      {done && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
          <span className="text-2xl">✅</span>
          <p className="text-base font-bold text-emerald-700">Paiement enregistré avec succès !</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800 mb-1">Saisie de paiement</h2>
          <p className="text-sm text-gray-400">Pour les paiements reçus en personne au bureau</p>
        </div>

        <div>
          <label className="text-base font-bold text-gray-700 block mb-2">Élève concerné</label>
          {unpaid.length === 0 ? (
            <div className="bg-emerald-50 rounded-xl p-4 text-center">
              <p className="text-base text-emerald-600 font-bold">🎉 Tous les élèves sont soldés</p>
            </div>
          ) : (
            <select
              value={studentId}
              onChange={e => { setStudentId(Number(e.target.value) || ''); setAmount('') }}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-emerald-400 bg-white"
            >
              <option value="">— Sélectionner un élève —</option>
              {unpaid.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.classe}) — Reste : {fmt(s.total - s.paid)}
                </option>
              ))}
            </select>
          )}
        </div>

        {selected && (
          <div className="bg-gray-50 rounded-xl px-3 py-3 flex items-center gap-3">
            <span className="text-xl">👤</span>
            <div>
              <p className="text-sm font-semibold text-gray-700">{selected.parentName}</p>
              <p className="text-sm text-gray-400">{selected.parentPhone}</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-base text-red-500 font-black">{fmt(maxAmount)}</p>
              <p className="text-xs text-gray-400">à régler</p>
            </div>
          </div>
        )}

        <div>
          <label className="text-base font-bold text-gray-700 block mb-2">Mode de règlement</label>
          <div className="grid grid-cols-3 gap-2">
            {PAYMENT_MODES.map(m => (
              <button key={m.id} onClick={() => { setMode(m.id); setRef('') }}
                className={`py-3 rounded-xl border-2 flex flex-col items-center gap-1 transition-colors text-sm font-bold ${
                  mode === m.id ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 bg-gray-50 text-gray-500'}`}>
                <span className="text-2xl">{m.icon}</span>
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {modeObj.needsRef && (
          <div>
            <label className="text-base font-bold text-gray-700 block mb-2">
              {mode === 'cheque' ? 'Numéro du chèque' : 'Référence du virement'}
            </label>
            <input type="text" value={ref} onChange={e => setRef(e.target.value)}
              placeholder={mode === 'cheque' ? 'Ex : CHQ-00142' : 'Ex : VIR-2026-0587'}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-emerald-400" />
          </div>
        )}

        <div>
          <label className="text-base font-bold text-gray-700 block mb-2">
            Montant reçu (FCFA){selected ? ` — Max : ${fmt(maxAmount)}` : ''}
          </label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
            placeholder="Ex : 75000" min={1} max={maxAmount || undefined} disabled={!selected}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-emerald-400 disabled:bg-gray-50 disabled:text-gray-300" />
        </div>

        <div>
          <label className="text-base font-bold text-gray-700 block mb-2">Enregistré par</label>
          <div className="w-full border border-gray-100 bg-gray-50 rounded-xl px-4 py-3 flex items-center gap-2">
            <span className="text-base text-gray-700 font-semibold">{currentUser.name}</span>
            <span className={`text-sm font-bold px-2 py-0.5 rounded-full ${ROLE_COLORS[currentUser.role]}`}>
              {ROLE_LABELS[currentUser.role]}
            </span>
            <span className="text-sm text-gray-400 ml-auto">🔒 Auto</span>
          </div>
        </div>

        <button onClick={handleSubmit} disabled={!isValid}
          className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all text-base">
          🧾 Enregistrer le paiement
        </button>
      </div>
    </div>
  )
}

// ─── Équipe ───────────────────────────────────────────────────────────────────

function TabEquipe({ staff, onAdd, onRemove }: {
  staff: StaffMember[]
  onAdd: (m: Omit<StaffMember, 'id' | 'addedDate'>) => void
  onRemove: (id: number) => void
}) {
  const [showModal, setShowModal] = useState(false)
  const [name, setName] = useState('')
  const [role, setRole] = useState<'caissier' | 'comptable'>('caissier')
  const [canReminders, setCanReminders] = useState(true)
  const [canReports, setCanReports] = useState(false)

  function handleAdd() {
    if (!name.trim()) return
    onAdd({ name: name.trim(), role, canSendReminders: canReminders, canViewReports: canReports })
    setName(''); setRole('caissier'); setCanReminders(true); setCanReports(false)
    setShowModal(false)
  }

  const PERMS_FIXED = [
    { label: 'Enregistrer des paiements', granted: true },
    { label: 'Supprimer un paiement', granted: false },
    { label: 'Gérer l\'équipe', granted: false },
  ]

  return (
    <div className="space-y-4">
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">🔒</span>
        <div>
          <p className="text-base font-bold text-amber-800">Zone réservée au Directeur</p>
          <p className="text-sm text-amber-600 mt-1">Seul le directeur peut accorder ou retirer des accès.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-800">Membres de l&apos;équipe</h2>
            <p className="text-sm text-gray-400">{staff.length} accès actif(s)</p>
          </div>
          <button onClick={() => setShowModal(true)}
            className="bg-emerald-600 text-white text-sm font-bold px-4 py-2.5 rounded-xl active:scale-95 transition-transform">
            + Ajouter
          </button>
        </div>

        {staff.length === 0 ? (
          <div className="text-center py-10 text-gray-300">
            <span className="text-5xl">👥</span>
            <p className="text-base mt-2">Aucun membre ajouté</p>
          </div>
        ) : (
          <div className="space-y-3">
            {staff.map(m => (
              <div key={m.id} className="border border-gray-100 rounded-xl p-3 bg-gray-50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-emerald-100 rounded-xl flex items-center justify-center">
                      <span className="font-black text-emerald-600 text-base">{m.name[0]}</span>
                    </div>
                    <div>
                      <p className="text-base font-bold text-gray-800">{m.name}</p>
                      <p className="text-sm text-gray-400">Depuis le {m.addedDate}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-bold px-2 py-1 rounded-full ${m.role === 'caissier' ? 'bg-teal-100 text-teal-700' : 'bg-cyan-100 text-cyan-700'}`}>
                    {ROLE_LABELS[m.role]}
                  </span>
                </div>

                <div className="space-y-1.5 mb-3">
                  {[
                    ...PERMS_FIXED,
                    { label: 'Envoyer des relances', granted: m.canSendReminders },
                    { label: 'Voir les rapports financiers', granted: m.canViewReports },
                  ].map(p => (
                    <div key={p.label} className="flex items-center gap-2">
                      <span className={`text-sm font-bold w-5 text-center ${p.granted ? 'text-emerald-500' : 'text-red-400'}`}>{p.granted ? '✓' : '✗'}</span>
                      <span className="text-sm text-gray-600">{p.label}</span>
                    </div>
                  ))}
                </div>

                <button onClick={() => onRemove(m.id)}
                  className="w-full border border-red-200 text-red-500 text-sm font-bold py-2.5 rounded-xl hover:bg-red-50 transition-colors">
                  Retirer l&apos;accès
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto">
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-black text-gray-800">Accorder un accès</h3>
              <button onClick={() => setShowModal(false)} className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold text-lg">✕</button>
            </div>

            <label className="text-base font-bold text-gray-700 block mb-2">Nom complet</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="Ex : Amara Coulibaly"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base mb-4 focus:outline-none focus:border-emerald-400" />

            <label className="text-base font-bold text-gray-700 block mb-2">Rôle</label>
            <div className="grid grid-cols-2 gap-2 mb-5">
              {(['caissier', 'comptable'] as const).map(r => (
                <button key={r} onClick={() => setRole(r)}
                  className={`py-3 rounded-xl border-2 text-base font-bold capitalize transition-colors ${role === r ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 bg-gray-50 text-gray-500'}`}>
                  {ROLE_LABELS[r]}
                </button>
              ))}
            </div>

            <label className="text-base font-bold text-gray-700 block mb-3">Permissions</label>
            <div className="space-y-3 mb-5">
              <div className="flex items-center justify-between bg-emerald-50 rounded-xl px-3 py-3">
                <div>
                  <p className="text-base font-semibold text-gray-700">Enregistrer des paiements</p>
                  <p className="text-sm text-gray-400">Toujours accordé</p>
                </div>
                <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center"><span className="text-emerald-600 text-sm font-bold">✓</span></div>
              </div>
              {[
                { label: 'Supprimer un paiement', sub: 'Directeur uniquement' },
                { label: 'Gérer l\'équipe', sub: 'Directeur uniquement' },
              ].map(p => (
                <div key={p.label} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-3 opacity-50">
                  <div>
                    <p className="text-base font-semibold text-gray-500">{p.label}</p>
                    <p className="text-sm text-gray-400">{p.sub}</p>
                  </div>
                  <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center"><span className="text-red-500 text-sm font-bold">✗</span></div>
                </div>
              ))}
              {[
                { label: 'Envoyer des relances', sub: 'SMS et WhatsApp aux parents', value: canReminders, set: setCanReminders },
                { label: 'Voir les rapports', sub: 'Statistiques et tableaux de bord', value: canReports, set: setCanReports },
              ].map(p => (
                <button key={p.label} onClick={() => p.set(!p.value)}
                  className="w-full flex items-center justify-between bg-gray-50 rounded-xl px-3 py-3 active:bg-gray-100 transition-colors">
                  <div className="text-left">
                    <p className="text-base font-semibold text-gray-700">{p.label}</p>
                    <p className="text-sm text-gray-400">{p.sub}</p>
                  </div>
                  <div className={`w-12 h-6 rounded-full transition-colors relative ${p.value ? 'bg-emerald-500' : 'bg-gray-300'}`}>
                    <div className={`w-5 h-5 bg-white rounded-full shadow absolute top-0.5 transition-transform ${p.value ? 'translate-x-6' : 'translate-x-0.5'}`} />
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="flex-1 border border-gray-200 text-gray-500 font-bold py-3.5 rounded-2xl text-base">Annuler</button>
              <button onClick={handleAdd} disabled={!name.trim()}
                className="flex-1 bg-emerald-600 text-white font-bold py-3.5 rounded-2xl text-base disabled:opacity-40 active:scale-95 transition-transform">
                Accorder l&apos;accès
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Historique ───────────────────────────────────────────────────────────────

function TabHistorique({ events, selectedEvt, currentUser, onSelect, onDismiss, onDelete }: {
  events: PaymentEvent[]; selectedEvt: PaymentEvent | null; currentUser: AppUser
  onSelect: (e: PaymentEvent) => void; onDismiss: () => void; onDelete: (id: string) => void
}) {
  const canDelete = currentUser.role === 'directeur'

  return (
    <div className="space-y-4">
      {selectedEvt && (
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-gray-800">Reçu de paiement</h2>
              <p className="text-sm text-gray-400">Généré automatiquement</p>
            </div>
            <button onClick={onDismiss} className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold text-lg">✕</button>
          </div>
          <ReceiptCard evt={selectedEvt} />
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-1">Historique des paiements</h2>
        <p className="text-sm text-gray-400 mb-4">{events.length} paiement(s) · {canDelete ? 'Vous pouvez supprimer' : 'Lecture seule'}</p>

        {events.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-5xl">🧾</span>
            <p className="text-base font-semibold text-gray-400 mt-3">Aucun paiement</p>
            <p className="text-sm text-gray-300 mt-1">Utilisez la Caisse ou simulez un paiement mobile</p>
          </div>
        ) : (
          <div className="space-y-2">
            {events.map(evt => (
              <div key={evt.id} className="border border-gray-100 rounded-xl overflow-hidden">
                <button onClick={() => onSelect(evt)} className="w-full text-left p-3 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-gray-800 text-base">{evt.parentName}</p>
                      <p className="text-sm text-gray-400">Élève : {evt.studentName}</p>
                      <p className="text-sm text-gray-400">{modeName(evt.mode)} · {evt.operator}</p>
                      <p className="text-sm text-emerald-500 font-medium">Par {evt.recordedBy}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-emerald-600 text-base">{fmt(evt.amount)}</p>
                      <p className="text-xs text-gray-300 font-mono">{evt.reference}</p>
                    </div>
                  </div>
                </button>
                {canDelete && (
                  <button onClick={() => onDelete(evt.id)}
                    className="w-full py-2.5 bg-red-50 text-red-500 text-sm font-bold flex items-center justify-center gap-1 hover:bg-red-100 transition-colors border-t border-red-100">
                    🗑 Supprimer ce paiement
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Modal simulation paiement mobile ────────────────────────────────────────

function PaymentSimModal({ student, onConfirm, onClose }: { student: Student; onConfirm: (amount: number, operator: string) => void; onClose: () => void }) {
  const remaining = student.total - student.paid
  const [amount, setAmount] = useState(String(remaining))
  const [operator, setOperator] = useState(OPERATORS_SIM[0])
  const parsed = parseInt(amount, 10)
  const valid = !isNaN(parsed) && parsed > 0 && parsed <= remaining

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end">
      <div className="bg-white w-full rounded-t-3xl p-5 max-h-[80vh] overflow-y-auto">
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
        <div className="flex items-start gap-3 mb-5 bg-blue-50 border border-blue-100 rounded-2xl p-4">
          <span className="text-2xl flex-shrink-0">📥</span>
          <div>
            <p className="text-base font-bold text-blue-800">Simulation — Paiement mobile entrant</p>
            <p className="text-sm text-blue-500 mt-1 leading-relaxed">Représente la notification reçue du système CinetPay lorsqu&apos;un parent paie via Mobile Money.</p>
          </div>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 mb-4">
          <p className="text-sm text-gray-400">Parent</p>
          <p className="font-bold text-gray-800 text-base">{student.parentName}</p>
          <p className="text-sm text-gray-500">Pour {student.name} · {student.classe}</p>
          <p className="text-sm text-red-400 font-medium mt-1">Solde attendu : {fmt(remaining)}</p>
        </div>
        <label className="text-base font-bold text-gray-700 block mb-2">Opérateur utilisé</label>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {OPERATORS_SIM.map(op => (
            <button key={op} onClick={() => setOperator(op)}
              className={`py-3 rounded-xl border-2 text-sm font-bold transition-colors ${operator === op ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 bg-gray-50 text-gray-500'}`}>
              {op}
            </button>
          ))}
        </div>
        <label className="text-base font-bold text-gray-700 block mb-2">Montant versé (max {fmt(remaining)})</label>
        <input type="number" value={amount} onChange={e => setAmount(e.target.value)} min={1} max={remaining}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base mb-5 focus:outline-none focus:border-emerald-400" />
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 border border-gray-200 text-gray-500 font-bold py-3.5 rounded-2xl text-base">Annuler</button>
          <button onClick={() => valid && onConfirm(parsed, operator)} disabled={!valid}
            className="flex-1 bg-emerald-600 text-white font-bold py-3.5 rounded-2xl text-base disabled:opacity-40 active:scale-95 transition-transform">
            ✅ Confirmer
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Page principale ──────────────────────────────────────────────────────────

export default function ScolarPayDemoPage() {
  const [currentUser, setCurrentUser] = useState<AppUser>(DEMO_USERS[0])
  const [userIdx, setUserIdx] = useState(0)
  const [activeTab, setActiveTab] = useState(0)

  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS)
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF)
  const [events, setEvents] = useState<PaymentEvent[]>([])
  const [selectedEvt, setSelectedEvt] = useState<PaymentEvent | null>(null)
  const [simStudent, setSimStudent] = useState<Student | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'green' | 'blue' | 'red' } | null>(null)

  function showToast(msg: string, type: 'green' | 'blue' | 'red' = 'green') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 4000)
  }

  const ALL_TABS = [
    { key: 'vue',       label: '📊 Vue générale', roles: ['directeur', 'comptable'] as UserRole[] },
    { key: 'eleves',    label: '👥 Élèves',       roles: ['directeur', 'caissier'] as UserRole[] },
    { key: 'relances',  label: '📨 Relances',     roles: ['directeur'] as UserRole[] },
    { key: 'caisse',    label: '💰 Caisse',       roles: ['directeur', 'caissier', 'comptable'] as UserRole[] },
    { key: 'equipe',    label: '⚙️ Équipe',       roles: ['directeur'] as UserRole[] },
    { key: 'historique',label: '🧾 Historique',   roles: ['directeur', 'caissier', 'comptable'] as UserRole[] },
  ]
  const visibleTabs = ALL_TABS.filter(t => t.roles.includes(currentUser.role))

  function switchUser() {
    const next = (userIdx + 1) % DEMO_USERS.length
    setUserIdx(next)
    setCurrentUser(DEMO_USERS[next])
    setActiveTab(0)
    showToast(`Connecté en tant que ${DEMO_USERS[next].name} — ${ROLE_LABELS[DEMO_USERS[next].role]}`, 'blue')
  }

  function recordPayment(studentId: number, amount: number, mode: PaymentMode, ref: string) {
    const student = students.find(s => s.id === studentId)!
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, paid: Math.min(s.paid + amount, s.total) } : s))
    const modeObj = PAYMENT_MODES.find(m => m.id === mode)!
    const id = genRef(); const reference = genRef()
    const evt: PaymentEvent = {
      id, studentName: student.name, parentName: student.parentName, amount,
      date: nowLabel(), operator: ref ? `${modeObj.label} (${ref})` : modeObj.label,
      reference, recordedBy: currentUser.name, mode,
    }
    setEvents(prev => [evt, ...prev])
    setSelectedEvt(evt)
    setActiveTab(visibleTabs.findIndex(t => t.key === 'historique'))
    showToast(`✅ Paiement de ${fmt(amount)} enregistré par ${currentUser.name}`)
    addDemoPayment({
      id, eleve_nom: student.name, eleve_prenom: '', classe_nom: student.classe,
      parent_nom: student.parentName, montant: amount, mode_paiement: mode,
      reference_interne: reference, enregistre_par: currentUser.name, created_at: new Date().toISOString(),
    })
  }

  function handleMobilePaiement(student: Student, amount: number, operator: string) {
    setSimStudent(null)
    setStudents(prev => prev.map(s => s.id === student.id ? { ...s, paid: Math.min(s.paid + amount, s.total) } : s))
    const id = genRef(); const reference = genRef()
    const evt: PaymentEvent = {
      id, studentName: student.name, parentName: student.parentName, amount,
      date: nowLabel(), operator, reference, recordedBy: 'Système CinetPay', mode: 'mobile',
    }
    setEvents(prev => [evt, ...prev])
    setSelectedEvt(evt)
    setActiveTab(visibleTabs.findIndex(t => t.key === 'historique'))
    showToast(`📥 Paiement reçu — ${student.parentName} a versé ${fmt(amount)} via ${operator}`)
    addDemoPayment({
      id, eleve_nom: student.name, eleve_prenom: '', classe_nom: student.classe,
      parent_nom: student.parentName, montant: amount, mode_paiement: 'mobile',
      reference_interne: reference, enregistre_par: 'Système CinetPay', created_at: new Date().toISOString(),
    })
  }

  function deleteEvent(id: string) {
    setEvents(prev => prev.filter(e => e.id !== id))
    if (selectedEvt?.id === id) setSelectedEvt(null)
    showToast('Paiement supprimé', 'red')
  }

  function addStaff(m: Omit<StaffMember, 'id' | 'addedDate'>) {
    const newMember: StaffMember = {
      ...m,
      id: Date.now(),
      addedDate: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }),
    }
    setStaff(prev => [...prev, newMember])
    showToast(`✅ Accès accordé à ${m.name} (${ROLE_LABELS[m.role]})`)
  }

  function removeStaff(id: number) {
    const m = staff.find(s => s.id === id)
    setStaff(prev => prev.filter(s => s.id !== id))
    if (m) showToast(`Accès retiré pour ${m.name}`, 'red')
  }

  const currentKey = visibleTabs[activeTab]?.key ?? visibleTabs[0]?.key

  return (
    <div className="min-h-screen bg-gray-50">
      {/* En-tête vert succès */}
      <div className="bg-gradient-to-br from-emerald-800 to-emerald-600 px-4 pt-10 pb-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-emerald-700 font-black text-base">SP</span>
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">ScolarPay</h1>
              <p className="text-emerald-300 text-sm">Démo interactive</p>
            </div>
          </div>
          <button onClick={switchUser}
            className="flex flex-col items-end gap-0.5 bg-white/10 rounded-xl px-3 py-2.5 active:bg-white/20 transition-colors">
            <p className="text-white text-sm font-bold">{currentUser.name}</p>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              currentUser.role === 'directeur' ? 'bg-white/25 text-white' :
              currentUser.role === 'caissier'  ? 'bg-teal-400/80 text-white' : 'bg-cyan-400/80 text-white'}`}>
              {ROLE_LABELS[currentUser.role]}
            </span>
            <p className="text-emerald-300 text-xs">Tap pour changer ↻</p>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          {([
            ['Collecté', fmt(students.reduce((s, e) => s + e.paid, 0))],
            ['Soldés', `${students.filter(s => s.paid >= s.total).length}/${students.length}`],
            ['Arriérés', `${students.filter(s => s.paid < s.total).length} élèves`],
          ] as [string, string][]).map(([label, val]) => (
            <div key={label} className="bg-white/15 rounded-xl px-2 py-3">
              <p className="text-white font-black text-sm leading-tight">{val}</p>
              <p className="text-emerald-300 text-xs mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Onglets */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="flex overflow-x-auto">
          {visibleTabs.map((tab, idx) => (
            <button key={tab.key} onClick={() => setActiveTab(idx)}
              className={`flex-shrink-0 px-4 py-3.5 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${
                activeTab === idx ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-gray-400'}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Contenu */}
      <div className="px-4 py-5 max-w-lg mx-auto pb-24">
        {currentKey === 'vue' && (
          <TabVue students={students} events={events}
            onViewReceipt={evt => { setSelectedEvt(evt); setActiveTab(visibleTabs.findIndex(t => t.key === 'historique')) }} />
        )}
        {currentKey === 'eleves' && (
          <TabEleves students={students} currentUser={currentUser}
            onRelancer={() => setActiveTab(visibleTabs.findIndex(t => t.key === 'relances'))}
            onSimulerPaiement={setSimStudent} />
        )}
        {currentKey === 'relances' && (
          <TabRelances students={students}
            onSend={(s, ch) => showToast(`${ch === 'sms' ? 'SMS' : 'WhatsApp'} envoyé à ${s.parentName} (parent de ${s.name})`, 'blue')} />
        )}
        {currentKey === 'caisse' && (
          <TabCaisse students={students} currentUser={currentUser} onRecord={recordPayment} />
        )}
        {currentKey === 'equipe' && (
          <TabEquipe staff={staff} onAdd={addStaff} onRemove={removeStaff} />
        )}
        {currentKey === 'historique' && (
          <TabHistorique events={events} selectedEvt={selectedEvt} currentUser={currentUser}
            onSelect={setSelectedEvt} onDismiss={() => setSelectedEvt(null)} onDelete={deleteEvent} />
        )}
      </div>

      {simStudent && (
        <PaymentSimModal student={simStudent}
          onConfirm={(amount, operator) => handleMobilePaiement(simStudent, amount, operator)}
          onClose={() => setSimStudent(null)} />
      )}

      {toast && (
        <div className={`fixed top-4 left-4 right-4 z-50 px-4 py-4 rounded-2xl shadow-xl text-white ${
          toast.type === 'green' ? 'bg-emerald-600' : toast.type === 'blue' ? 'bg-blue-600' : 'bg-red-600'}`}>
          <p className="text-base font-bold leading-tight">{toast.msg}</p>
        </div>
      )}
    </div>
  )
}
