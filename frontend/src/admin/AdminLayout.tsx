import { useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { api, useFetch } from '../api'
import { usePageMeta } from '../components'

export default function AdminLayout() {
  usePageMeta('Admin', '')
  const { data: user, error, reload } = useFetch<{ email: string }>('/auth/me')

  if (error) return <Login onSuccess={reload} />
  if (!user) return null

  return (
    <div className="admin">
      <nav aria-label="Admin">
        <NavLink to="/admin/posts">Posts</NavLink>
        <NavLink to="/admin/photos">Photos</NavLink>
        <NavLink to="/admin/images">Images</NavLink>
        <Link to="/">View site</Link>
        <button type="button" onClick={() => api('/auth/logout', 'POST').then(reload, (e) => alert(e.message))}>Log out</button>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  )
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [error, setError] = useState('')

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    try {
      await api('/auth/login', 'POST', Object.fromEntries(new FormData(e.currentTarget)))
      onSuccess()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <main className="admin login">
      <h1>Sign in</h1>
      <form onSubmit={submit}>
        <label>Email <input name="email" type="email" autoComplete="email" required /></label>
        <label>Password <input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p role="alert">{error}</p>}
        <button className="button">Sign in</button>
      </form>
    </main>
  )
}
