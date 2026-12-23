export const REPEATS = ['None','Hourly','Daily','Weekdays','Weekly','Biweekly','Monthly','Every 3 Months','Yearly','Custom']
export const REMINDERS = { '': 'No reminder', 0: 'At due time', 10: '10 minutes before', 60: '1 hour before', 1440: '1 day before' }
export const CATEGORIES = ['Default','Work','Personal','Wishlist','Birthday']

const pad = n => String(n).padStart(2, '0')
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = (date, time) => new Date(`${date}T${time || '09:00'}`)
export const addDays = (date, n) => { const d = parse(date); d.setDate(d.getDate() + n); return ymd(d) }
export const nice = date => date ? parse(date).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : 'No date'
export const byWhen = (a, b) => `${a.date || '9999'} ${a.time}`.localeCompare(`${b.date || '9999'} ${b.time}`)

export function addMonths(date, n, anchor) {
  const d = parse(date)
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  first.setDate(Math.min(anchor || d.getDate(), last))
  return ymd(first)
}

export function nextOccurrence(t) {
  const { date, time, repeat } = t
  const days = { Daily: 1, Weekly: 7, Biweekly: 14, Custom: Number(t.every) }[repeat]
  if (days) return { date: addDays(date, days), time }
  const months = { Monthly: 1, 'Every 3 Months': 3, Yearly: 12 }[repeat]
  if (months) return { date: addMonths(date, months, t.anchor), time }
  if (repeat === 'Weekdays') {
    let next = addDays(date, 1)
    while ([0, 6].includes(parse(next).getDay())) next = addDays(next, 1)
    return { date: next, time }
  }
  if (repeat === 'Hourly') {
    const d = parse(date, time); d.setHours(d.getHours() + 1)
    return { date: ymd(d), time: `${pad(d.getHours())}:${pad(d.getMinutes())}` }
  }
  return null
}

export const isDuplicate = (tasks, t) => tasks.some(o => o.id !== t.id &&
  o.title.trim().toLowerCase() === t.title.trim().toLowerCase() && o.date === t.date && o.time === t.time)

// Completing a repeating task adds its next occurrence, only once.
export function toggleTask(tasks, id) {
  const t = tasks.find(x => x.id === id)
  const next = !t.done && !t.spawned && nextOccurrence(t)
  const list = tasks.map(x => x.id === id ? { ...x, done: !x.done, spawned: x.spawned || !!next } : x)
  const copy = next && { ...t, ...next, id: crypto.randomUUID(), done: false, spawned: false }
  return copy && !isDuplicate(list, copy) ? [...list, copy] : list
}

export function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
export const save = (key, value) => localStorage.setItem(key, JSON.stringify(value))
