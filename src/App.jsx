import { useEffect, useMemo, useState } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Activity, ArrowRight, BadgeCheck, Clock3, FileText, LayoutDashboard, LogOut, MessageSquareText, Plus, ShieldCheck, Sparkles, Users, X } from 'lucide-react'
import api from './api'

const getStoredUser = () => {
  try { return JSON.parse(localStorage.getItem('fb_user') || 'null') } catch { return null }
}
const timeLeft = createdAt => Math.max(0, 15 * 60 * 1000 - (Date.now() - new Date(createdAt).getTime()))
const niceDate = value => new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })

function App() {
  const [user, setUser] = useState(getStoredUser)
  const navigate = useNavigate()
  const logout = () => {
    localStorage.removeItem('fb_token'); localStorage.removeItem('fb_user')
    setUser(null); navigate('/login')
  }
  const login = (payload) => {
    localStorage.setItem('fb_token', payload.token)
    localStorage.setItem('fb_user', JSON.stringify(payload.user))
    setUser(payload.user)
    navigate(payload.user.role === 'ADMIN' ? '/admin' : '/dashboard')
  }
  return <Routes>
    <Route path="/login" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} /> : <AuthPage onLogin={login} />} />
    <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <AuthPage register onLogin={login} />} />
    <Route path="/" element={<Navigate to={user ? (user.role === 'ADMIN' ? '/admin' : '/dashboard') : '/login'} />} />
    <Route path="/dashboard" element={<Protected user={user} role="USER"><Shell user={user} logout={logout}><UserDashboard user={user} /></Shell></Protected>} />
    <Route path="/admin" element={<Protected user={user} role="ADMIN"><Shell user={user} logout={logout}><AdminDashboard /></Shell></Protected>} />
    <Route path="*" element={<Navigate to="/" />} />
  </Routes>
}

function Protected({ user, role, children }) {
  if (!user || !localStorage.getItem('fb_token')) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
  return children
}

function AuthPage({ register = false, onLogin }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const update = e => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const endpoint = register ? '/auth/register' : '/auth/login'
      const { data } = await api.post(endpoint, register ? { ...form, role: 'USER' } : { email: form.email, password: form.password })
      const token = data.token || data.accessToken
      const account = data.user || data
      if (!token || !account.role) throw new Error('API response must include a token and user role.')
      onLogin({ token, user: account })
    } catch (err) { setError(err.response?.data?.message || err.message || 'Unable to continue. Check your API connection.') }
    finally { setBusy(false) }
  }
  return <main className="auth-page">
    <section className="auth-visual">
      <div className="brand brand-light"><span className="brand-mark"><Activity size={19}/></span> pulseback</div>
      <div className="visual-copy"><span className="eyebrow">LISTEN. LEARN. IMPROVE.</span><h1>Every voice<br/>moves you<br/><em>forward.</em></h1><p>A thoughtful space to share feedback, track responses, and make every experience better.</p></div>
      <div className="visual-bottom"><span><ShieldCheck size={16}/> Secure access</span><span><Clock3 size={16}/> 15-minute edit window</span></div>
      <div className="orb orb-one"/><div className="orb orb-two"/>
    </section>
    <section className="auth-panel">
      <div className="auth-top"><span className="mobile-brand"><Activity size={18}/> pulseback</span><span className="muted small">FEEDBACK PORTAL</span></div>
      <div className="auth-card">
        <div className="icon-tile"><Sparkles size={21}/></div>
        <span className="eyebrow dark-eyebrow">{register ? 'GET STARTED' : 'WELCOME BACK'}</span>
        <h2>{register ? 'Create your account' : 'Sign in to Pulseback'}</h2>
        <p className="muted">{register ? 'Join the conversation. Your feedback matters.' : 'Good to see you again. Let’s make things better.'}</p>
        <form onSubmit={submit}>
          {register && <label>Full name<input name="name" value={form.name} onChange={update} placeholder="Your name" required /></label>}
          <label>Email address<input type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={update} placeholder="At least 6 characters" minLength="6" required /></label>
          {error && <div className="error">{error}</div>}
          <button className="primary-btn full" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'} <ArrowRight size={17}/></button>
        </form>
        <p className="switch-auth">{register ? 'Already have an account?' : 'New to Pulseback?'} <button onClick={() => navigate(register ? '/login' : '/register')}>{register ? 'Sign in' : 'Create an account'}</button></p>
      </div>
      <div className="auth-footer">© {new Date().getFullYear()} Pulseback <span>•</span> Feedback, made useful.</div>
    </section>
  </main>
}

function Shell({ user, logout, children }) {
  const location = useLocation()
  const admin = user?.role === 'ADMIN'
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Activity size={19}/></span> pulseback</div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>
        <div className="nav-item active"><LayoutDashboard size={18}/>{admin ? 'Overview' : 'My feedback'}</div>
        {!admin && <div className="nav-item"><MessageSquareText size={18}/>Submit feedback</div>}
        {admin && <div className="nav-item"><Users size={18}/>All submissions</div>}
      </nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><ShieldCheck size={17}/></div><b>Your voice counts.</b><p>Every piece of feedback helps us improve.</p></div><button className="logout-btn" onClick={logout}><LogOut size={17}/> Sign out</button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>{admin ? 'Admin overview' : 'My feedback'}</b></div><div className="profile"><div className="avatar">{(user?.name || user?.email || 'U').slice(0,1).toUpperCase()}</div><div><b>{user?.name || user?.email}</b><small>{admin ? 'Administrator' : 'User account'}</small></div><span className="role-pill">{user?.role}</span></div></header>
      {children}
    </main>
  </div>
}

function UserDashboard({ user }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [tick, setTick] = useState(Date.now())
  const [form, setForm] = useState({ subject: '', category: 'General', rating: '5', message: '' })
  const load = async () => {
    try { const { data } = await api.get('/feedback/my'); setItems(Array.isArray(data) ? data : data.feedback || data.items || []) }
    catch (e) { setError(e.response?.data?.message || 'Could not load feedback. Check the API endpoint.') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  useEffect(() => { const id = setInterval(() => setTick(Date.now()), 1000); return () => clearInterval(id) }, [])
  const startNew = () => { setEditing(null); setForm({ subject: '', category: 'General', rating: '5', message: '' }); setShowForm(true) }
  const startEdit = item => { setEditing(item); setForm({ subject: item.subject || '', category: item.category || 'General', rating: String(item.rating || 5), message: item.message || item.comments || '' }); setShowForm(true) }
  const submit = async e => {
    e.preventDefault(); setError(''); setNotice('')
    try {
      if (editing) await api.put(`/feedback/${editing._id || editing.id}`, form)
      else await api.post('/feedback', form)
      setShowForm(false); setNotice(editing ? 'Your feedback has been updated.' : 'Your feedback has been submitted. Thank you!')
      await load()
    } catch (e) { setError(e.response?.data?.message || 'Unable to save feedback. The edit window may have expired.') }
  }
  const remaining = item => timeLeft(item.createdAt || item.submittedAt)
  return <div className="content">
    <div className="page-heading"><div><span className="eyebrow dark-eyebrow">YOUR VOICE, YOUR IMPACT</span><h1>My feedback</h1><p>Share your thoughts and keep track of what you’ve submitted.</p></div><button className="primary-btn" onClick={startNew}><Plus size={18}/> New feedback</button></div>
    {notice && <div className="success-banner"><BadgeCheck size={17}/>{notice}<button onClick={() => setNotice('')}><X size={15}/></button></div>}
    {error && <div className="error-banner">{error}<button onClick={() => setError('')}><X size={15}/></button></div>}
    <div className="stats-grid">
      <Stat icon={<FileText/>} label="Total submissions" value={items.length} tint="violet"/>
      <Stat icon={<Clock3/>} label="Open edit windows" value={items.filter(x => remaining(x) > 0).length} tint="amber"/>
      <Stat icon={<BadgeCheck/>} label="Your contribution" value="Valuable" tint="green"/>
    </div>
    <div className="section-heading"><div><h2>Recent submissions</h2><p>Your feedback history, all in one place.</p></div><span className="count-pill">{items.length} entries</span></div>
    {loading ? <div className="empty-state">Loading your feedback…</div> : items.length === 0 ? <div className="empty-state"><div className="empty-icon"><MessageSquareText size={25}/></div><h3>Your feedback starts here</h3><p>You haven’t submitted anything yet. Share an idea or experience to get started.</p><button className="secondary-btn" onClick={startNew}><Plus size={16}/> Submit feedback</button></div> :
      <div className="feedback-list">{items.map(item => {
        const left = remaining(item), canEdit = left > 0
        return <article className="feedback-card" key={item._id || item.id}><div className="feedback-top"><div><span className="category-tag">{item.category || 'General'}</span><span className="date-text">{niceDate(item.createdAt || item.submittedAt)}</span></div><span className={`status ${canEdit ? 'status-open' : 'status-closed'}`}><span/> {canEdit ? 'Edit available' : 'Locked'}</span></div><h3>{item.subject || 'Feedback submission'}</h3><p>{item.message || item.comments}</p><div className="feedback-bottom"><span className="rating">★ {item.rating || '—'} / 5</span>{canEdit ? <><span className="time-remaining"><Clock3 size={14}/> {Math.ceil(left/60000)} min left to edit</span><button className="text-btn" onClick={() => startEdit(item)}>Edit feedback <ArrowRight size={15}/></button></> : <span className="locked-note"><ShieldCheck size={14}/> Editing period ended</span>}</div></article>
      })}</div>}
    {showForm && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowForm(false)}><div className="modal"><div className="modal-head"><div><span className="eyebrow dark-eyebrow">{editing ? 'REFINE YOUR THOUGHTS' : 'WE’RE LISTENING'}</span><h2>{editing ? 'Edit feedback' : 'Share feedback'}</h2><p>{editing ? 'You can edit within 15 minutes of submission.' : 'Tell us about your experience.'}</p></div><button className="icon-btn" onClick={() => setShowForm(false)}><X size={19}/></button></div><form onSubmit={submit} className="feedback-form"><label>Subject<input required value={form.subject} onChange={e => setForm({...form, subject:e.target.value})} placeholder="A short title for your feedback"/></label><div className="form-row"><label>Category<select value={form.category} onChange={e => setForm({...form, category:e.target.value})}><option>General</option><option>Product</option><option>Service</option><option>Support</option><option>Suggestion</option></select></label><label>Rating<select value={form.rating} onChange={e => setForm({...form, rating:e.target.value})}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} / 5</option>)}</select></label></div><label>Your feedback<textarea required rows="5" value={form.message} onChange={e => setForm({...form, message:e.target.value})} placeholder="Tell us what went well or what we could improve…"/></label><div className="form-hint"><Clock3 size={15}/> You’ll have 15 minutes after submission to make edits.</div>{error && <div className="error">{error}</div>}<div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-btn">{editing ? 'Save changes' : 'Submit feedback'} <ArrowRight size={16}/></button></div></form></div></div>}
  </div>
}

function Stat({ icon, label, value, tint }) {
  return <div className="stat-card"><div className={`stat-icon ${tint}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>
}

function AdminDashboard() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  useEffect(() => { api.get('/feedback').then(({data}) => setItems(Array.isArray(data) ? data : data.feedback || data.items || [])).catch(e => setError(e.response?.data?.message || 'Could not load submissions. Check the API endpoint.')).finally(() => setLoading(false)) }, [])
  const filtered = useMemo(() => items.filter(x => `${x.subject} ${x.message || x.comments} ${x.category} ${x.user?.name || x.user?.email || x.userName || ''}`.toLowerCase().includes(query.toLowerCase())), [items, query])
  return <div className="content">
    <div className="page-heading"><div><span className="eyebrow dark-eyebrow">INSIGHTS & OVERSIGHT</span><h1>Feedback overview</h1><p>A clear view of what your users are saying.</p></div><div className="admin-label"><ShieldCheck size={17}/> Admin view · Read only</div></div>
    {error && <div className="error-banner">{error}</div>}
    <div className="stats-grid">
      <Stat icon={<FileText/>} label="Total feedback" value={items.length} tint="violet"/>
      <Stat icon={<Users/>} label="Categories" value={new Set(items.map(x=>x.category || 'General')).size} tint="blue"/>
      <Stat icon={<Activity/>} label="Average rating" value={items.length ? (items.reduce((a,x)=>a+Number(x.rating || 0),0)/items.length).toFixed(1) + ' / 5' : '—'} tint="green"/>
    </div>
    <div className="section-heading"><div><h2>All submissions</h2><p>Feedback submitted by users across the platform.</p></div><span className="count-pill">{filtered.length} results</span></div>
    <div className="table-toolbar"><div className="search-box"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search feedback…"/></div><span className="readonly-note"><ShieldCheck size={14}/> Read only</span></div>
    <div className="table-wrap"><table><thead><tr><th>FEEDBACK</th><th>SUBMITTED BY</th><th>CATEGORY</th><th>RATING</th><th>DATE</th></tr></thead><tbody>
      {loading ? <tr><td colSpan="5" className="table-empty">Loading submissions…</td></tr> : filtered.length === 0 ? <tr><td colSpan="5" className="table-empty">No feedback found.</td></tr> : filtered.map(x=><tr key={x._id || x.id}><td><b>{x.subject || 'Feedback'}</b><small className="cell-description">{x.message || x.comments}</small></td><td>{x.user?.name || x.user?.email || x.userName || 'User'}</td><td><span className="category-tag">{x.category || 'General'}</span></td><td><span className="rating">★ {x.rating || '—'}</span></td><td>{niceDate(x.createdAt || x.submittedAt)}</td></tr>)}
    </tbody></table></div>
    <p className="table-footnote">All records are retrieved from the connected database. Admin access is read-only.</p>
  </div>
}

export default App
