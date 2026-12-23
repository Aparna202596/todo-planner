import { useState } from 'react'
import { TaskList } from './Tasks'
import { CATEGORIES, ymd, addDays, addMonths, nice, byWhen, parse } from './utils'

const count = tasks => {
  const done = tasks.filter(t => t.done).length
  return <div className="stats"><p><b>{done}</b> completed</p><p><b>{tasks.length - done}</b> pending</p></div>
}

export function Home(props) {
  const [filter, setFilter] = useState('All')
  const { tasks } = props.data
  const shown = tasks.filter(t => filter === 'All' || t.done === (filter === 'Completed'))
  return <>
    <div className="row between"><h1>All tasks</h1><button className="primary" onClick={() => props.onAdd()}>Add task</button></div>
    {count(tasks)}
    <div className="tabs">{['All', 'Completed', 'Pending'].map(f => <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>)}</div>
    <TaskList {...props} tasks={shown} empty={tasks.length ? `No ${filter.toLowerCase()} tasks.` : undefined} />
  </>
}

export function MyPage({ user, ...props }) {
  const today = ymd(new Date())
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i + 1))
  const upcoming = props.data.tasks.filter(t => days.includes(t.date)).sort(byWhen)
  return <>
    <h1>{user.username}’s page</h1>
    <p>{user.email}</p>
    {count(props.data.tasks)}
    <h2>Next 7 days</h2>
    {!upcoming.length && <p className="empty">Nothing scheduled for the next seven days.</p>}
    {days.map(d => {
      const list = upcoming.filter(t => t.date === d)
      return list.length > 0 && <section key={d}><h3>{nice(d)}</h3><TaskList {...props} tasks={list} /></section>
    })}
  </>
}

export function Calendar(props) {
  const today = ymd(new Date())
  const [view, setView] = useState('List')
  const [category, setCategory] = useState('All Tasks')
  const [cursor, setCursor] = useState(today)
  const tasks = props.data.tasks.filter(t => category === 'All Tasks' || t.category === category).sort(byWhen)
  const on = d => tasks.filter(t => t.date === d)
  const move = dir => setCursor(view === '3 Months' ? addMonths(cursor, dir * 3, 1) : addDays(cursor, dir * 3))

  const month = offset => {
    const first = parse(addMonths(cursor, offset, 1))
    const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
    return (
      <div className="card" key={offset}>
        <h3>{first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h3>
        <div className="month">
          {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <small key={d}>{d}</small>)}
          {Array.from({ length: first.getDay() }, (_, i) => <span key={'blank' + i} />)}
          {Array.from({ length }, (_, i) => {
            const d = addDays(ymd(first), i), n = on(d).length
            return <button key={d} aria-pressed={d === cursor} className={d === today ? 'today' : ''}
              aria-label={`${nice(d)}, ${n} tasks`} onClick={() => setCursor(d)}>{i + 1}{n > 0 && <sup>{n}</sup>}</button>
          })}
        </div>
      </div>
    )
  }
  const groups = [...new Set(tasks.map(t => t.date))]
  return <>
    <h1>Calendar</h1>
    <div className="tabs">{['All Tasks', ...CATEGORIES, ...props.data.categories].map(c => <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>)}</div>
    <div className="tabs">{['List', '3 Months', '3 Days'].map(v => <button key={v} aria-pressed={v === view} onClick={() => setView(v)}>{v} view</button>)}</div>
    {view !== 'List' && <div className="tabs">
      <button onClick={() => move(-1)}>Previous</button><button onClick={() => setCursor(today)}>Today</button><button onClick={() => move(1)}>Next</button>
    </div>}
    {view === 'List' && <>
      {!tasks.length && <p className="empty">{category === 'All Tasks' ? 'No tasks yet. Use + to add one.' : `No tasks in ${category}.`}</p>}
      {groups.map(d => <section key={d}><h3>{nice(d)}</h3><TaskList {...props} tasks={on(d)} /></section>)}
    </>}
    {view === '3 Months' && <>
      <div className="three">{[0, 1, 2].map(month)}</div>
      <h2>{nice(cursor)}</h2>
      <TaskList {...props} tasks={on(cursor)} empty="Nothing on this day." />
    </>}
    {view === '3 Days' && <div className="three">
      {[0, 1, 2].map(i => { const d = addDays(cursor, i); return <section key={d}><h3>{nice(d)}</h3><TaskList {...props} tasks={on(d)} empty="Nothing on this day." /></section> })}
    </div>}
    <button className="primary fab" aria-label="Add task" onClick={() => props.onAdd(view === 'List' ? '' : cursor)}>+</button>
  </>
}
