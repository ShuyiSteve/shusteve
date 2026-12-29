import { useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import remarkGfm from 'remark-gfm'
import { EMAIL, GITHUB_URL, PROFILE } from './config/profile'

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <nav className="site-nav" aria-label="Main">
        <Link to="/" className="wordmark">shuSteve</Link>
        <NavLink to="/resume">Resume</NavLink>
        <NavLink to="/blog">Blog</NavLink>
        <NavLink to="/photos">Photos</NavLink>
      </nav>
      <main>
        <Masthead />
        <Outlet />
      </main>
      <footer>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <a href={GITHUB_URL}>GitHub</a>
        <span>© {new Date().getFullYear()} {PROFILE.name}</span>
      </footer>
    </>
  )
}

const TITLES: Record<string, string> = { '/resume': 'Resume', '/blog': 'Blog', '/photos': 'Photos' }

function Masthead() {
  const { pathname } = useLocation()
  const path = pathname.replace(/\/$/, '')
  if (path === '' || path.startsWith('/blog/')) return null // these bring their own header
  const title = TITLES[path] ?? 'Not found'
  return <header className="masthead"><h1 key={title}>{title}</h1></header>
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  )
}

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | shuSteve`
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}

// Ref for a <dialog> that should be modal for as long as it is rendered.
// Close it with .close() or a method="dialog" form so focus returns to the opener.
export const showModal = (dialog: HTMLDialogElement | null) => dialog?.showModal()
