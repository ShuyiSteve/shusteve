import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, useFetch, type Post } from '../api'
import { Markdown } from '../components'
import FileButton, { IMAGE_TYPES } from './FileButton'
import { localImages, parseMarkdownFile, replaceLocalImage } from './markdown'

const empty = { title: '', slug: '', description: '', category: '', coverImageUrl: '', content: '', published: false }

async function upload(file: File) {
  const body = new FormData()
  body.append('file', file)
  return (await api<{ url: string }>('/admin/uploads', 'POST', body)).url
}

export default function PostEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: posts, error: loadError } = useFetch<Post[]>('/admin/posts')
  const [form, setForm] = useState(empty)
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const textarea = useRef<HTMLTextAreaElement>(null)
  const missing = localImages(form.content)

  useEffect(() => {
    const post = posts?.find((p) => String(p.id) === id)
    if (post) setForm(post)
  }, [posts, id])

  const field = (name: Exclude<keyof typeof empty, 'published'>) => ({
    value: form[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [name]: e.target.value })),
  })

  const run = async (task: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await task()
    } catch (e) {
      setError((e as Error).message)
    }
    setBusy(false)
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      await api(id ? `/admin/posts/${id}` : '/admin/posts', id ? 'PUT' : 'POST', form)
      navigate('/admin/posts')
    })
  }

  const setCover = ([file]: File[]) => run(async () => {
    const coverImageUrl = await upload(file)
    setForm((f) => ({ ...f, coverImageUrl }))
  })

  const insertPhotos = (files: File[]) => run(async () => {
    for (const file of files) {
      const url = await upload(file)
      if (missing.includes(file.name)) {
        setForm((f) => ({ ...f, content: replaceLocalImage(f.content, file.name, url) }))
        continue
      }
      const el = textarea.current!
      const { selectionStart: start, selectionEnd: end } = el
      const snippet = `\n![${file.name.replace(/\.[^.]+$/, '')}](${url})\n`
      setForm((f) => ({ ...f, content: f.content.slice(0, start) + snippet + f.content.slice(end) }))
      requestAnimationFrame(() => el.setSelectionRange(start + snippet.length, start + snippet.length))
    }
  })

  const importMarkdown = ([file]: File[]) => run(async () => {
    if (form.content.trim() && !confirm(`Replace the current text with "${file.name}"?`)) return
    const doc = parseMarkdownFile(await file.text())
    setForm((f) => ({ ...f, ...doc, title: doc.title || f.title || file.name.replace(/\.[^.]+$/, '') }))
  })

  if (loadError) return <p role="alert">{loadError}</p>
  if (id && !posts) return null
  if (id && !posts?.some((p) => String(p.id) === id)) return <p>This post no longer exists.</p>

  return (
    <form onSubmit={save}>
      <header>
        <h1>{id ? 'Edit post' : 'New post'}</h1>
        <button type="button" onClick={() => setPreview(!preview)}>{preview ? 'Back to editing' : 'Preview'}</button>
      </header>

      {preview ? (
        <article className="post">
          <h1>{form.title}</h1>
          <Markdown>{form.content}</Markdown>
        </article>
      ) : (
        <>
          <label>Title <input required {...field('title')} /></label>
          <label>Description <input {...field('description')} /></label>
          <div className="fields">
            <label>Category <input {...field('category')} /></label>
            <label>Web address <input placeholder="Made from the title" {...field('slug')} /></label>
          </div>
          <label>Cover image <input placeholder="https://… or /uploads/…" {...field('coverImageUrl')} /></label>
          {form.coverImageUrl && <img src={form.coverImageUrl} alt="Cover" />}
          <p><FileButton label="Upload cover" accept={IMAGE_TYPES} onFiles={setCover} /></p>

          <label>Text (Markdown) <textarea ref={textarea} required rows={20} {...field('content')} /></label>
          {missing.length > 0 && (
            <p role="status">Still on your computer: {missing.join(', ')}. Insert those files and each one drops into its place.</p>
          )}
          <p>
            <FileButton label="Insert photos" accept={IMAGE_TYPES} multiple onFiles={insertPhotos} />
            <FileButton label="Open .md file" accept=".md,.markdown,text/markdown" onFiles={importMarkdown} />
          </p>
        </>
      )}

      <label className="check">
        <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
        Published
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="button" disabled={busy}>{busy ? 'Working…' : 'Save post'}</button>
    </form>
  )
}
