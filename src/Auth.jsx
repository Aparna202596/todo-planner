import { useState } from 'react'
import { load, save } from './utils'

async function hash(password, salt) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + password))
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
}

export default function Auth({ signup, onLogin }) {
  const [f, setF] = useState({ name: '', username: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const field = (key, label, type = 'text') => (
    <label>{label}<input type={type} value={f[key]} onChange={e => setF({ ...f, [key]: e.target.value })} /></label>
  )
  async function submit(e) {
    e.preventDefault()
    const users = load('users', [])
    const username = f.username.trim(), email = f.email.trim().toLowerCase(), name = f.name.trim().toLowerCase()
    let user
    if (signup) {
      const problem =
        !/^\w{3,20}$/.test(username) ? 'Username needs 3–20 letters, numbers or underscores.' :
        !/^\S+@\S+\.\S+$/.test(email) ? 'Enter a valid email address.' :
        f.password.length < 8 ? 'Password needs at least 8 characters.' :
        f.password !== f.confirm ? 'Passwords do not match.' :
        users.some(u => u.username.toLowerCase() === username.toLowerCase()) ? 'That username is taken.' :
        users.some(u => u.email === email) ? 'That email already has an account. Log in instead.' : ''
      if (problem) return setError(problem)
      const id = crypto.randomUUID()
      user = { id, username, email, hash: await hash(f.password, id) }
      save('users', [...users, user])
    } else {
      if (!name || !f.password) return setError('Enter your username or email and your password.')
      user = users.find(u => u.username.toLowerCase() === name || u.email === name)
      if (!user || user.hash !== await hash(f.password, user.id)) return setError('Username, email or password is incorrect.')
    }
    onLogin(user.id)
  }
  return (
    <form className="card auth" onSubmit={submit} noValidate>
      <h1>{signup ? 'Create your account' : 'Log in'}</h1>
      {signup ? <>{field('username', 'Username')}{field('email', 'Email', 'email')}</> : field('name', 'Username or email')}
      {field('password', 'Password', 'password')}
      {signup && field('confirm', 'Confirm password', 'password')}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary">{signup ? 'Sign up' : 'Log in'}</button>
      <p>{signup ? <a href="#/login">I already have an account</a> : <a href="#/signup">Create an account</a>}</p>
    </form>
  )
}
