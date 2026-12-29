import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatDate, useFetch, type Post } from '../api'
import { usePageMeta } from '../components'

export default function Blog() {
  usePageMeta('Blog', 'Steven Wang writes about programming, university and side projects.')
  const { data: posts, error } = useFetch<Post[]>('/posts')
  const [category, setCategory] = useState('')
  const categories = [...new Set(posts?.map((p) => p.category).filter(Boolean))]

  return (
    <>
      <div className="page">
        {error && <p role="alert">The posts didn’t load. {error}</p>}
        {posts?.length === 0 && <p>Nothing published yet.</p>}
        {categories.length > 1 && (
          <p className="filters">
            {['', ...categories].map((c) => (
              <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)}>
                {c || 'All'}
              </button>
            ))}
          </p>
        )}
        {posts?.filter((p) => !category || p.category === category).map((p) => (
          <Link key={p.id} to={`/blog/${p.slug}`} className="post-link">
            <time dateTime={p.createdAt}>{formatDate(p.createdAt)}</time>
            <div>
              <h2>{p.title}</h2>
              {p.description && <p>{p.description}</p>}
            </div>
            {p.coverImageUrl && <img src={p.coverImageUrl} alt="" loading="lazy" />}
          </Link>
        ))}
      </div>
    </>
  )
}
