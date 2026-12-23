import { useState, useEffect } from 'react'
import Auth from './Auth'
import { TaskForm } from './Tasks'
import { Home, Calendar, MyPage } from './Pages'
import { load, save, parse } from './utils'

const ACCENTS = { Teal: '#0f766e', Blue: '#2563eb', Plum: '#8b3a8f', Rose: '#be123c' }
const FONTS = { System: 'system-ui, sans-serif', Serif: 'Georgia, serif', Rounded: '"Trebuchet MS", Verdana, sans-serif', Mono: 'ui-monospace, Consolas, monospace' }

function Workspace({ user, page }) {
  const [data, setData] = useState(() => load('data:' + user.id, { tasks: [], categories: [] }))
  const [form, setForm] = useState(null)
  const [alerts, setAlerts] = useState([])
  useEffect(() => save('data:' + user.id, data), [data, user.id])

  useEffect(() => {
    const check = () => {
      const sent = load('sent:' + user.id, [])
      data.tasks.forEach(t => {
        if (t.done || t.reminder === '' || !t.date || !t.time) return
        const due = parse(t.date, t.time).getTime()
        const key = `${t.id}|${due}|${t.reminder}`
        const now = Date.now()
        if (sent.includes(key) || now < due - t.reminder * 60000 || now > due + 3600000) return
        sent.push(key)
        setAlerts(a => [...a, { key, text: `${t.title}, due ${t.time}` }])
        if (window.Notification?.permission === 'granted') try { new Notification(t.title) } catch { /* unsupported on some phones */ }
      })
      save('sent:' + user.id, sent)
    }
    check()
    const timer = setInterval(check, 15000)
    return () => clearInterval(timer)
  }, [data, user.id])

  const props = { data, setData, onEdit: task => setForm({ task }), onAdd: date => setForm({ date }) }
  return (
    <main>
      {alerts.map(a => <div className="card alert" role="status" key={a.key}>Reminder: {a.text}
        <button onClick={() => setAlerts(alerts.filter(x => x.key !== a.key))}>Dismiss</button></div>)}
      {page === 'calendar' ? <Calendar {...props} /> : page === 'me' ? <MyPage user={user} {...props} /> : <Home {...props} />}
      {form && <TaskForm {...form} data={data} setData={setData} onClose={() => setForm(null)} />}
    </main>
  )
}

export default function App() {
  const [session, setSession] = useState(() => load('session', null))
  const [route, setRoute] = useState(location.hash)
  const [look, setLook] = useState(() => load('look', { dark: false, accent: 'Teal', font: 'System' }))
  const user = load('users', []).find(u => u.id === session)
  const page = route.replace('#/', '')

  useEffect(() => {
    const onHash = () => setRoute(location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    save('look', look)
    const root = document.documentElement
    root.dataset.theme = look.dark ? 'dark' : 'light'
    root.style.setProperty('--accent', ACCENTS[look.accent])
    root.style.setProperty('--font', FONTS[look.font])
  }, [look])
  useEffect(() => {
    if (user && ['login', 'signup', ''].includes(page)) location.hash = '/home'
    if (!user && !['login', 'signup'].includes(page)) location.hash = '/login'
  }, [user, page])

  const login = id => { save('session', id); setSession(id); location.hash = '/home' }
  const logout = () => { localStorage.removeItem('session'); setSession(null); location.hash = '/login' }
  const picker = (key, label, options) => <select aria-label={label} value={look[key]} onChange={e => setLook({ ...look, [key]: e.target.value })}>
    {Object.keys(options).map(o => <option key={o}>{o}</option>)}</select>

  return <>
    <header>
      <b>To-Do Planner</b>
      {user && <nav>
        {[['home', 'Home'], ['calendar', 'Calendar'], ['me', 'My Page']].map(([id, label]) => <a key={id} href={'#/' + id} aria-current={page === id ? 'page' : undefined}>{label}</a>)}
        <button onClick={logout}>Logout</button>
      </nav>}
      <div className="look">
        {picker('accent', 'Theme color', ACCENTS)}
        {picker('font', 'Font', FONTS)}
        <button aria-label={look.dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setLook({ ...look, dark: !look.dark })}>{look.dark ? '☀️' : '🌙'}</button>
      </div>
    </header>
    {user ? <Workspace key={user.id} user={user} page={page} /> : <main><Auth key={page} signup={page === 'signup'} onLogin={login} /></main>}
  </>
}
