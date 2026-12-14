import { useEffect, useState } from 'react'
import useSWR, { useSWRConfig } from 'swr'
import { Activity, ArrowLeft, ArrowRight, Check, Clipboard, Clock3, FileQuestion, KeyRound, LayoutDashboard, LockKeyhole, LogOut, Plus, Radio, Settings2, ShieldAlert, Trash2, Users, Zap } from 'lucide-react'
import { supabase, isInvitationFlow, clearInvitationFlow } from '../lib/supabase.js'
import './AdminDashboard.css'

const missions = ['The Blackout Breach', 'The AI Control Failure', 'The Collapsing Grid', 'The Final Override']
const blankQuestion = { mission: 1, category: '', question: '', options: ['', '', '', ''], correct_option: 0, explanation: '', time_limit: 30 }
const formatDate = value => value ? new Date(value).toLocaleString() : 'No expiration'
const dateInput = value => value ? new Date(new Date(value).getTime() - new Date(value).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''
const toISO = value => value ? new Date(value).toISOString() : null

async function fetchTable([table]) {
  const query = supabase.from(table).select('*')
  const { data, error } = table === 'dd_event_settings' ? await query.single() : await query.order(table === 'dd_admin_audit' ? 'occurred_at' : 'created_at', { ascending: false }).limit(200)
  if (error) throw error
  return data
}

function Login({ onBack }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const submit = async event => {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (authError) setError(authError.status === 429 ? 'Too many attempts. Please try again later.' : authError.code === 'email_not_confirmed' ? 'Confirm your email before signing in.' : authError.status >= 500 ? 'Sign-in is temporarily unavailable. Please try again.' : 'Invalid email or password.')
    setBusy(false)
  }
  const resetPassword = async () => {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter your email address first.')
    setBusy(true); setError(''); setNotice('')
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin })
    setBusy(false)
    if (resetError) return setError(resetError.status === 429 ? 'Too many attempts. Please try again later.' : 'Unable to send the password link. Please try again later.')
    setNotice('If the account exists, check your email for a password setup link.')
  }
  return <main className="admin-login"><div className="admin-login-bg" /><div className="admin-login-header"><div className="admin-brand"><span><Zap size={18} fill="currentColor" /></span><div><b>DOOMSDAY</b><small>COMMAND CENTER</small></div></div><button className="admin-back" onClick={onBack}><ArrowLeft size={15} /> BACK TO BASE</button></div><section className="admin-login-card"><div className="admin-card-top"><span><LockKeyhole size={20} /></span><b>RESTRICTED ACCESS</b><i>SECURE CHANNEL / 01</i></div><div className="admin-kicker"><span /> COMMAND CENTER <em>/ AUTHENTICATION</em></div><h1>ADMIN PORTAL<span>.</span></h1><p>Authorized personnel only. Sign in to manage the Doomsday command center.</p>{!supabase ? <div className="admin-message error">Supabase configuration is unavailable.</div> : <form onSubmit={submit} className="admin-login-form"><label>Email address<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@organization.com" /></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" /></label>{error && <div className="admin-message error" role="alert">{error}</div>}{notice && <div className="admin-message" role="status">{notice}</div>}<button className="admin-primary" disabled={busy}>{busy ? 'PLEASE WAIT…' : 'ACCESS COMMAND CENTER'} <ArrowRight size={16} /></button><button type="button" className="admin-back" disabled={busy} onClick={resetPassword}>SET OR RESET PASSWORD</button></form>}<div className="admin-security"><ShieldAlert size={15} /> ADMIN ACCESS MUST BE GRANTED SEPARATELY</div></section><div className="admin-login-footer">TTT RESPONSE NETWORK <span>//</span> SECURE TRANSMISSION</div></main>
}

function InvitationPassword({ user, onComplete, onBack }) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async event => {
    event.preventDefault()
    if (password !== confirmPassword) return setError('Passwords do not match.')
    setBusy(true)
    setError('')
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (updateError) return setError(updateError.code === 'weak_password' ? 'Choose a stronger password and try again.' : 'Unable to set your password. Please try again.')
    clearInvitationFlow()
    onComplete()
  }
  const leave = async () => {
    clearInvitationFlow()
    if (supabase) await supabase.auth.signOut()
    onBack()
  }
  return <main className="admin-login"><section className="admin-login-card"><div className="admin-card-top"><span><LockKeyhole size={20} /></span><b>ACCOUNT SECURITY</b></div><h1>SET YOUR PASSWORD<span>.</span></h1>{user ? <><p>Choose a password to finish setting up your administrator account.</p><form onSubmit={submit} className="admin-login-form"><label>New password<input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></label><label>Confirm password<input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /></label>{error && <div className="admin-message error" role="alert">{error}</div>}<button className="admin-primary" disabled={busy}>{busy ? 'SAVING…' : 'SET PASSWORD'} <ArrowRight size={16} /></button></form></> : <p role="alert">This password link is invalid or has expired. Request a new password link to continue.</p>}<button className="admin-back" onClick={leave}><ArrowLeft size={15} /> RETURN TO SITE</button></section></main>
}

function Shell({ user, onBack, children, section, setSection }) {
  const nav = [['overview', LayoutDashboard, 'Overview'], ['codes', KeyRound, 'Access codes'], ['questions', FileQuestion, 'Question bank'], ['event', Settings2, 'Event settings'], ['activity', Activity, 'Activity log']]
  return <div className="admin-app"><aside className="admin-sidebar"><div className="admin-brand"><span><Zap size={18} fill="currentColor" /></span><div><b>DOOMSDAY</b><small>COMMAND CENTER</small></div></div><div className="admin-sidebar-label">OPERATIONS <span> / 01</span></div><nav aria-label="Admin navigation">{nav.map(([id, Icon, label]) => <button key={id} className={section === id ? 'active' : ''} onClick={() => setSection(id)}><Icon size={17} /> {label}{section === id && <span />}</button>)}</nav><div className="admin-sidebar-bottom"><div className="admin-online"><span /> SECURE CONNECTION</div><p>Signed in as<br /><b>{user.email}</b></p><button onClick={() => supabase.auth.signOut()}><LogOut size={16} /> Sign out</button><button onClick={onBack}><ArrowLeft size={16} /> Return to site</button></div></aside><div className="admin-main"><header className="admin-topbar"><div><span className="admin-dot" /> COMMAND CENTER <i> / {section.toUpperCase()}</i></div><span>TTT / SECURE NETWORK</span></header>{children}</div></div>
}

function SectionHead({ eyebrow, title, description, action }) {
  return <div className="admin-section-head"><div><div className="admin-kicker"><span /> {eyebrow} <em>/ DOOMSDAY</em></div><h1>{title}<span>.</span></h1><p>{description}</p></div>{action}</div>
}

function Overview({ questions, codes, settings, participation, participationError, retryParticipation, go }) {
  const activeCodes = codes.filter(code => !code.revoked_at && (!code.expires_at || new Date(code.expires_at) > new Date()))
  return <><SectionHead eyebrow="SYSTEM OVERVIEW" title="COMMAND CENTER" description="Your operational overview for the last 24 hours." /><div className="admin-banner"><div className="admin-banner-icon"><Radio size={22} /></div><div><b>STUDENT QUIZ CONNECTED</b><p>Students can start the quiz with an access code and see the top three scores after finishing. Participation counts update every 30 seconds.</p></div><span>STANDBY</span></div><div className="admin-stat-grid"><div><span>QUESTIONS READY</span><strong>{String(questions.length).padStart(2, '0')}<small> / 20</small></strong><p>In your question bank</p><FileQuestion /></div><div><span>ACTIVE ACCESS CODES</span><strong>{String(activeCodes.length).padStart(2, '0')}</strong><p>Not expired or revoked</p><KeyRound /></div><div><span>QUIZ STARTS</span><strong>{participation ? participation.started : '—'}</strong><p>{participationError ? 'Unable to load counts' : 'Attempts started, including repeat students'}</p>{participationError && <button className="admin-inline" onClick={retryParticipation}>RETRY</button>}<Users /></div><div><span>COMPLETED ATTEMPTS</span><strong>{participation ? participation.completed : '—'}</strong><p>{participationError ? 'Unable to load counts' : 'Attempts finished'}</p><Activity /></div></div><div className="admin-overview-grid"><section className="admin-panel"><div className="admin-panel-head"><div><div className="admin-micro">MISSION READINESS</div><h2>QUESTION COVERAGE</h2></div><button className="admin-inline" onClick={() => go('questions')}>MANAGE QUESTIONS <ArrowRight size={14} /></button></div><div className="admin-missions">{missions.map((mission, index) => { const count = questions.filter(q => q.mission === index + 1).length; return <div className="admin-mission" key={mission}><div><span>0{index + 1}</span><b>{mission}</b></div><div className="admin-progress"><i style={{ width: `${Math.min(count / 5 * 100, 100)}%` }} /></div><strong>{count} / 5</strong></div> })}</div></section><section className="admin-panel"><div className="admin-panel-head"><div><div className="admin-micro">EVENT CONFIGURATION</div><h2>SYSTEM STATUS</h2></div></div><div className="admin-status-row"><span>Student quiz</span><b className="status-muted">AVAILABLE BY CODE</b></div><div className="admin-status-row"><span>Participation reporting</span><b className="status-muted">{participationError ? 'UNAVAILABLE' : participation ? 'CONNECTED' : 'LOADING'}</b></div><div className="admin-status-row"><span>Violation threshold</span><b>{settings.violation_threshold} EVENTS</b></div><button className="admin-inline admin-panel-link" onClick={() => go('event')}>VIEW EVENT SETTINGS <ArrowRight size={14} /></button></section></div></>
}

function Codes({ codes, refresh, notify }) {
  const [count, setCount] = useState(1), [single, setSingle] = useState(true), [expires, setExpires] = useState(''), [assigned, setAssigned] = useState(''), [busy, setBusy] = useState(false)
  const generate = async e => { e.preventDefault(); setBusy(true); const { error } = await supabase.rpc('dd_generate_codes', { p_count: Number(count), p_single_use: single, p_expires_at: toISO(expires), p_assigned_to: assigned.trim() || null }); setBusy(false); if (error) return notify('Could not generate codes. Check your settings and try again.', true); setAssigned(''); refresh(); notify('Access codes generated.') }
  const revoke = async code => { if (!window.confirm('Revoke this code? This cannot be undone from the dashboard.')) return; const { error } = await supabase.from('dd_access_codes').update({ revoked_at: new Date().toISOString() }).eq('id', code.id).is('revoked_at', null); if (error) return notify('Could not revoke the code.', true); refresh(); notify('Code revoked.') }
  const copy = async code => { try { await navigator.clipboard.writeText(code); notify('Code copied to clipboard.') } catch { notify('Clipboard unavailable. Select and copy the code instead.', true) } }
  return <><SectionHead eyebrow="ACCESS CONTROL" title="ACCESS CODES" description="Generate and manage secure event credentials." /><div className="admin-banner compact"><ShieldAlert size={20} /><p>Share these codes with students to start the live quiz. Single-use codes are consumed when a quiz begins.</p></div><div className="admin-columns"><section className="admin-panel"><div className="admin-panel-head"><div><div className="admin-micro">ISSUE CREDENTIALS</div><h2>GENERATE CODES</h2></div><KeyRound size={20} /></div><form className="admin-form" onSubmit={generate}><label>Number of codes<input type="number" min="1" max="50" required value={count} onChange={e => setCount(e.target.value)} /></label><label>Usage<select value={single ? 'single' : 'reusable'} onChange={e => setSingle(e.target.value === 'single')}><option value="single">Single use</option><option value="reusable">Reusable</option></select></label><label>Expires at <small>OPTIONAL</small><input type="datetime-local" value={expires} onChange={e => setExpires(e.target.value)} /></label><label>Participant label <small>OPTIONAL / NOT IDENTITY VERIFICATION</small><input maxLength={254} value={assigned} onChange={e => setAssigned(e.target.value)} placeholder="Email or participant ID" /></label><button className="admin-primary" disabled={busy}><Plus size={16} /> {busy ? 'GENERATING…' : 'GENERATE CODES'}</button></form></section><section className="admin-panel"><div className="admin-panel-head"><div><div className="admin-micro">CREDENTIAL DIRECTORY</div><h2>ISSUED CODES <span className="admin-count">{codes.length}</span></h2></div></div>{codes.length ? <div className="admin-code-list">{codes.map(code => { const status = code.revoked_at ? 'REVOKED' : code.expires_at && new Date(code.expires_at) <= new Date() ? 'EXPIRED' : code.single_use && code.used_count ? 'USED' : 'ACTIVE'; return <div className="admin-code" key={code.id}><div className="admin-code-line"><code>{code.code}</code><span className={`admin-badge ${status === 'ACTIVE' ? 'good' : ''}`}>{status}</span></div><div className="admin-code-details">{code.single_use ? 'Single use' : 'Reusable'} · {code.used_count} uses · {formatDate(code.expires_at)}{code.assigned_to && <> · {code.assigned_to}</>}</div><div className="admin-code-actions"><button onClick={() => copy(code.code)}><Clipboard size={14} /> COPY</button>{!code.revoked_at && <button onClick={() => revoke(code)}>REVOKE</button>}</div></div> })}</div> : <div className="admin-empty"><KeyRound size={23} /><b>NO CODES ISSUED</b><p>Generate your first access codes to prepare for the event.</p></div>}</section></div></>
}

function Questions({ questions, refresh, notify }) {
  const [form, setForm] = useState(blankQuestion), [editing, setEditing] = useState(null), [show, setShow] = useState(false), [preview, setPreview] = useState(false), [busy, setBusy] = useState(false)
  const update = (key, value) => setForm(old => ({ ...old, [key]: value }))
  const edit = q => { setEditing(q.id); setForm({ mission: q.mission, category: q.category, question: q.question, options: [...q.options], correct_option: q.correct_option, explanation: q.explanation, time_limit: q.time_limit }); setShow(true); setPreview(false) }
  const reset = () => { setEditing(null); setForm({ ...blankQuestion, options: ['', '', '', ''] }); setShow(false); setPreview(false) }
  const save = async e => { e.preventDefault(); if (form.options.some(x => !x.trim())) return notify('All four answer options are required.', true); setBusy(true); const payload = { mission: Number(form.mission), category: form.category.trim(), question: form.question.trim(), options: form.options.map(x => x.trim()), correct_option: Number(form.correct_option), explanation: form.explanation.trim(), time_limit: Number(form.time_limit) }; const { error } = editing ? await supabase.from('dd_questions').update(payload).eq('id', editing) : await supabase.from('dd_questions').insert(payload); setBusy(false); if (error) return notify('Could not save the question. Check the fields and try again.', true); reset(); refresh(); notify('Question saved.') }
  const remove = async q => { if (!window.confirm('Delete this question permanently?')) return; const { error } = await supabase.from('dd_questions').delete().eq('id', q.id); if (error) return notify('Could not delete the question.', true); if (editing === q.id) reset(); refresh(); notify('Question deleted.') }
  return <><SectionHead eyebrow="MISSION INTELLIGENCE" title="QUESTION BANK" description="Build and organize the challenges for each mission." action={<button className="admin-primary" onClick={() => { reset(); setShow(true) }}><Plus size={16} /> ADD QUESTION</button>} /><div className="admin-banner compact"><FileQuestion size={20} /><p>Students receive these questions when they start a quiz. Correct answers remain private and are graded on the server.</p></div>{show && <section className="admin-panel admin-question-form"><div className="admin-panel-head"><div><div className="admin-micro">MISSION CONFIGURATION</div><h2>{editing ? 'EDIT QUESTION' : 'NEW QUESTION'}</h2></div><button className="admin-inline" onClick={reset}>CLOSE</button></div><form className="admin-form" onSubmit={save}><div className="admin-form-row"><label>Mission<select value={form.mission} onChange={e => update('mission', Number(e.target.value))}>{missions.map((m, i) => <option key={m} value={i + 1}>0{i + 1} / {m}</option>)}</select></label><label>Category<input required maxLength={100} value={form.category} onChange={e => update('category', e.target.value)} placeholder="e.g. Networking" /></label><label>Timer in seconds<input required type="number" min="5" max="600" value={form.time_limit} onChange={e => update('time_limit', e.target.value)} /></label></div><label>Question<textarea required maxLength={2000} value={form.question} onChange={e => update('question', e.target.value)} rows="3" /></label><div className="admin-options">{form.options.map((option, i) => <label key={i}>Option {String.fromCharCode(65 + i)}<input required maxLength={1000} value={option} onChange={e => update('options', form.options.map((x, index) => index === i ? e.target.value : x))} /></label>)}</div><label>Correct answer<select value={form.correct_option} onChange={e => update('correct_option', Number(e.target.value))}>{form.options.map((_, i) => <option key={i} value={i}>Option {String.fromCharCode(65 + i)}</option>)}</select></label><label>Explanation <small>OPTIONAL</small><textarea maxLength={4000} value={form.explanation} onChange={e => update('explanation', e.target.value)} rows="2" /></label><div className="admin-form-actions"><button className="admin-primary" disabled={busy}>{busy ? 'SAVING…' : 'SAVE QUESTION'} <Check size={16} /></button><button type="button" className="admin-outline" onClick={() => setPreview(!preview)}>{preview ? 'HIDE PREVIEW' : 'PREVIEW QUESTION'}</button></div>{preview && <div className="admin-preview"><div className="admin-micro">STUDENT PREVIEW / {missions[form.mission - 1]}</div><h2>{form.question || 'Your question appears here'}</h2>{form.options.map((option, i) => <div key={i}>{String.fromCharCode(65 + i)} <span>{option || `Option ${String.fromCharCode(65 + i)}`}</span></div>)}<p><Clock3 size={14} /> {form.time_limit} seconds</p></div>}</form></section>}<section className="admin-panel"><div className="admin-panel-head"><div><div className="admin-micro">MISSION DIRECTORY</div><h2>ALL QUESTIONS <span className="admin-count">{questions.length}</span></h2></div></div>{questions.length ? <div className="admin-question-list">{questions.map(q => <div className="admin-question" key={q.id}><div><div className="admin-micro">MISSION 0{q.mission} / {q.category.toUpperCase()} / {q.time_limit} SEC</div><b>{q.question}</b></div><div><button onClick={() => edit(q)}>EDIT</button><button aria-label="Delete question" onClick={() => remove(q)}><Trash2 size={16} /></button></div></div>)}</div> : <div className="admin-empty"><FileQuestion size={23} /><b>NO QUESTIONS YET</b><p>Add questions to start building your missions.</p></div>}</section></>
}

function EventSettings({ settings, refresh, notify }) {
  const [form, setForm] = useState({ starts_at: dateInput(settings.starts_at), ends_at: dateInput(settings.ends_at), violation_threshold: settings.violation_threshold })
  const [busy, setBusy] = useState(false)
  const save = async e => { e.preventDefault(); if (form.starts_at && form.ends_at && new Date(form.starts_at) >= new Date(form.ends_at)) return notify('End time must be after start time.', true); setBusy(true); const { error } = await supabase.from('dd_event_settings').update({ starts_at: toISO(form.starts_at), ends_at: toISO(form.ends_at), violation_threshold: Number(form.violation_threshold), updated_at: new Date().toISOString() }).eq('id', true); setBusy(false); if (error) return notify('Could not save event settings.', true); refresh(); notify('Event settings saved.') }
  return <><SectionHead eyebrow="SYSTEM CONFIGURATION" title="EVENT SETTINGS" description="Prepare your event schedule and monitoring rules." /><div className="admin-banner compact"><ShieldAlert size={20} /><p>These settings are saved for planning only. They do not restrict quiz entry or enforce participant monitoring.</p></div><section className="admin-panel admin-settings-panel"><div className="admin-panel-head"><div><div className="admin-micro">OPERATION PARAMETERS</div><h2>EVENT CONFIGURATION</h2></div><Settings2 size={20} /></div><form className="admin-form" onSubmit={save}><div className="admin-form-row"><label>Event start<input type="datetime-local" value={form.starts_at} onChange={e => setForm({ ...form, starts_at: e.target.value })} /></label><label>Event end<input type="datetime-local" value={form.ends_at} onChange={e => setForm({ ...form, ends_at: e.target.value })} /></label></div><label>Visibility event review threshold<input type="number" min="1" max="100" required value={form.violation_threshold} onChange={e => setForm({ ...form, violation_threshold: e.target.value })} /><small>Tab switches are signals for review, not proof of cheating. No automatic disqualification.</small></label><button className="admin-primary" disabled={busy}>{busy ? 'SAVING…' : 'SAVE SETTINGS'} <Check size={16} /></button></form></section></>
}

function ActivityLog({ audit }) {
  return <><SectionHead eyebrow="SECURITY RECORD" title="ACTIVITY LOG" description="A timestamped record of changes made in the command center." /><section className="admin-panel"><div className="admin-panel-head"><div><div className="admin-micro">AUDIT TRAIL</div><h2>RECENT ACTIVITY</h2></div></div>{audit.length ? <div className="admin-question-list">{audit.map(entry => <div className="admin-question" key={entry.id}><div><div className="admin-micro">{formatDate(entry.occurred_at)}</div><b>{entry.action} / {entry.resource.replace('dd_', '').replaceAll('_', ' ')}</b><p>Actor: {entry.actor_id || 'Unavailable'}</p></div></div>)}</div> : <div className="admin-empty"><Activity size={23} /><b>NO ACTIVITY RECORDED</b><p>Admin changes will appear here.</p></div>}</section></>
}

function Dashboard({ user, onBack }) {
  const [section, setSection] = useState('overview'), [message, setMessage] = useState(null)
  const { mutate } = useSWRConfig()
  const { data: member, error: memberError, isLoading: checking } = useSWR(['dd_admins', user.id], async () => { const { data, error } = await supabase.from('dd_admins').select('user_id').eq('user_id', user.id).maybeSingle(); if (error) throw error; return data })
  const allowed = !!member
  const { data: questions, error: questionsError } = useSWR(allowed ? ['dd_questions', user.id] : null, fetchTable)
  const { data: codes, error: codesError } = useSWR(allowed ? ['dd_access_codes', user.id] : null, fetchTable)
  const { data: settings, error: settingsError } = useSWR(allowed ? ['dd_event_settings', user.id] : null, fetchTable)
  const { data: audit, error: auditError } = useSWR(allowed ? ['dd_admin_audit', user.id] : null, fetchTable)
  const { data: participation, error: participationError, mutate: retryParticipation } = useSWR(allowed ? ['dd_admin_participation_counts', user.id] : null, async () => {
    const { data, error } = await supabase.rpc('dd_admin_participation_counts')
    if (error) throw error
    return data
  }, { refreshInterval: 30000 })
  const refresh = () => { for (const table of ['dd_questions', 'dd_access_codes', 'dd_event_settings', 'dd_admin_audit']) mutate([table, user.id]) }
  const notify = (text, error = false) => setMessage({ text, error })
  if (checking) return <main className="admin-loading">VERIFYING CLEARANCE…</main>
  if (memberError || !allowed) return <main className="admin-login"><section className="admin-login-card admin-denied"><div className="admin-card-top"><span><LockKeyhole size={20} /></span><b>RESTRICTED ACCESS</b></div><h1>ACCESS DENIED<span>.</span></h1><p>{memberError ? 'Unable to verify admin permissions. Please try again.' : 'This account does not have administrator clearance.'}</p><button className="admin-primary" onClick={() => supabase.auth.signOut()}>SIGN OUT <LogOut size={16} /></button><button className="admin-back" onClick={onBack}><ArrowLeft size={15} /> RETURN TO SITE</button></section></main>
  const error = questionsError || codesError || settingsError || auditError
  return <Shell user={user} onBack={onBack} section={section} setSection={setSection}><main className="admin-content">{message && <div className={`admin-message ${message.error ? 'error' : ''}`} role="status">{message.text}<button aria-label="Dismiss message" onClick={() => setMessage(null)}>×</button></div>}{error ? <div className="admin-message error" role="alert">Unable to load dashboard data. Please check your connection and try again. <button onClick={refresh}>RETRY</button></div> : !questions || !codes || !settings || !audit ? <div className="admin-loading">LOADING COMMAND CENTER…</div> : section === 'overview' ? <Overview questions={questions} codes={codes} settings={settings} participation={participation} participationError={participationError} retryParticipation={retryParticipation} go={setSection} /> : section === 'codes' ? <Codes codes={codes} refresh={refresh} notify={notify} /> : section === 'questions' ? <Questions questions={questions} refresh={refresh} notify={notify} /> : section === 'event' ? <EventSettings settings={settings} refresh={refresh} notify={notify} /> : <ActivityLog audit={audit} />}</main><footer className="admin-footer"><span>DOOMSDAY / COMMAND CENTER</span><span>THINK FAST. DEBUG SMART. SAVE THE SYSTEM.</span></footer></Shell>
}

export default function AdminDashboard({ onBack }) {
  const [user, setUser] = useState(null), [loading, setLoading] = useState(!!supabase)
  const [settingPassword, setSettingPassword] = useState(isInvitationFlow)
  useEffect(() => { if (!supabase) return; let active = true; supabase.auth.getSession().then(({ data }) => { if (active) { setUser(data.session?.user || null); setLoading(false) } }); const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { setUser(session?.user || null); setLoading(false) }); return () => { active = false; subscription.unsubscribe() } }, [])
  if (loading) return <main className="admin-loading">ESTABLISHING SECURE CHANNEL…</main>
  if (settingPassword) return <InvitationPassword user={user} onComplete={() => setSettingPassword(false)} onBack={onBack} />
  return user ? <Dashboard key={user.id} user={user} onBack={onBack} /> : <Login onBack={onBack} />
}
