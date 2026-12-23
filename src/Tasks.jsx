import { useState } from 'react'
import { REPEATS, REMINDERS, CATEGORIES, nice, isDuplicate, toggleTask, parse } from './utils'

const NEW = '__new'

export function TaskForm({ task, date = '', data, setData, onClose }) {
  const [f, setF] = useState(task || { title: '', category: 'Default', date, time: '', reminder: '', repeat: 'None', every: 2, notes: '' })
  const [custom, setCustom] = useState('')
  const [error, setError] = useState('')
  const set = key => e => setF({ ...f, [key]: e.target.value })
  const all = [...CATEGORIES, ...data.categories]
  const select = (key, label, options) => (
    <label>{label}<select value={f[key]} onChange={set(key)}>
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select></label>
  )
  function submit(e) {
    e.preventDefault()
    const name = custom.trim()
    const category = f.category === NEW ? all.find(c => c.toLowerCase() === name.toLowerCase()) || name : f.category
    const t = { ...f, title: f.title.trim(), category, id: task?.id || crypto.randomUUID(), done: task?.done || false }
    const problem =
      !t.title ? 'Enter a task title.' :
      !category ? 'Name the new category.' :
      (t.repeat !== 'None' || t.reminder !== '') && !t.date ? 'Repeating tasks and reminders need a date.' :
      (t.repeat === 'Hourly' || t.reminder !== '') && !t.time ? 'Hourly repeats and reminders need a time.' :
      t.repeat === 'Custom' && !(Number.isInteger(+t.every) && +t.every > 0) ? 'Enter a whole number of days, 1 or more.' :
      isDuplicate(data.tasks, t) ? 'A task with this title, date and time already exists.' : ''
    if (problem) return setError(problem)
    if (!task || task.date !== t.date) t.anchor = t.date ? parse(t.date).getDate() : null
    if (task && (task.date !== t.date || task.repeat !== t.repeat)) t.spawned = false
    if (t.reminder !== '' && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission()
    setData({
      categories: all.includes(category) ? data.categories : [...data.categories, category],
      tasks: task ? data.tasks.map(x => x.id === t.id ? t : x) : [...data.tasks, t],
    })
    onClose()
  }
  return (
    <div className="overlay">
      <form className="card modal" onSubmit={submit} noValidate>
        <h2>{task ? 'Edit task' : 'New task'}</h2>
        <label>Title<input autoFocus value={f.title} onChange={set('title')} /></label>
        {select('category', 'Category', [...all.map(c => [c, c]), [NEW, 'Create new category…']])}
        {f.category === NEW && <label>Category name<input value={custom} onChange={e => setCustom(e.target.value)} /></label>}
        <div className="row">
          <label>Date<input type="date" value={f.date} onChange={set('date')} /></label>
          <label>Time<input type="time" value={f.time} onChange={set('time')} /></label>
        </div>
        {select('reminder', 'Reminder', Object.entries(REMINDERS))}
        {select('repeat', 'Repeat', REPEATS.map(r => [r, r]))}
        {f.repeat === 'Custom' && <label>Repeat every (days)<input type="number" min="1" value={f.every} onChange={set('every')} /></label>}
        <label>Notes<textarea value={f.notes} onChange={set('notes')} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row end">
          <button type="button" onClick={onClose}>Cancel</button>
          <button className="primary">{task ? 'Save changes' : 'Add task'}</button>
        </div>
      </form>
    </div>
  )
}

export function TaskList({ tasks, data, setData, onEdit, empty = 'No tasks yet. Add your first one.' }) {
  if (!tasks.length) return <p className="empty">{empty}</p>
  const remove = t => window.confirm(`Delete "${t.title}"?`) && setData({ ...data, tasks: data.tasks.filter(x => x.id !== t.id) })
  return (
    <ul className="tasks">
      {tasks.map(t => (
        <li key={t.id} className={t.done ? 'done' : ''}>
          <input type="checkbox" checked={t.done} aria-label={`Complete ${t.title}`}
            onChange={() => setData({ ...data, tasks: toggleTask(data.tasks, t.id) })} />
          <div className="grow">
            <strong>{t.title}</strong>
            <dl>
              {[['Category', t.category], ['Due', nice(t.date)], ['Time', t.time || 'Any'], ['Reminder', REMINDERS[t.reminder]],
                ['Repeat', t.repeat === 'Custom' ? `Every ${t.every} days` : t.repeat]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <p>{t.notes || 'No notes'}</p>
          </div>
          <button onClick={() => onEdit(t)}>Edit</button>
          <button onClick={() => remove(t)}>Delete</button>
        </li>
      ))}
    </ul>
  )
}
