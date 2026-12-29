import { Link } from 'react-router-dom'
import { api, formatDate, useFetch, type Post } from '../api'

export default function Posts() {
  const { data: posts, error, reload } = useFetch<Post[]>('/admin/posts')

  const remove = async (post: Post) => {
    if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return
    await api(`/admin/posts/${post.id}`, 'DELETE').catch((e) => alert(e.message))
    reload()
  }

  return (
    <>
      <header>
        <h1>Posts</h1>
        <Link to="/admin/posts/new" className="button">New post</Link>
      </header>
      {error && <p role="alert">{error}</p>}
      {posts?.length === 0 && <p>No posts yet.</p>}
      <ul className="rows">
        {posts?.map((p) => (
          <li key={p.id}>
            <div>
              <Link to={`/admin/posts/${p.id}/edit`}>{p.title}</Link>
              <p>{p.published ? 'Published' : 'Draft'}, {formatDate(p.createdAt)}</p>
            </div>
            <button type="button" onClick={() => remove(p)}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  )
}
