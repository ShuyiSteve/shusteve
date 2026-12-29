import { useState, type FormEvent } from 'react'
import { api, useFetch, type Photo } from '../api'
import { showModal } from '../components'
import { IMAGE_TYPES } from './FileButton'

export default function Photos() {
  const { data: photos, error, reload } = useFetch<Photo[]>('/photos')
  const [editing, setEditing] = useState<Photo>()

  const remove = async (photo: Photo) => {
    if (!confirm(`Delete "${photo.title || 'this photo'}"? This cannot be undone.`)) return
    await api(`/admin/photos/${photo.id}`, 'DELETE').catch((e) => alert(e.message))
    reload()
  }

  return (
    <>
      <h1>Photos</h1>
      <PhotoForm onSaved={reload} />
      {error && <p role="alert">{error}</p>}
      {photos?.length === 0 && <p>No photos yet.</p>}
      <ul className="tiles">
        {photos?.map((p) => (
          <li key={p.id}>
            <img src={p.imageUrl} alt="" loading="lazy" />
            <p>{p.title || 'Untitled'}</p>
            <button type="button" onClick={() => setEditing(p)}>Edit</button>
            <button type="button" onClick={() => remove(p)}>Delete</button>
          </li>
        ))}
      </ul>
      {editing && (
        <dialog ref={showModal} aria-label="Edit photo" onClose={() => setEditing(undefined)}>
          <PhotoForm photo={editing} onSaved={(form) => { form.closest('dialog')!.close(); reload() }} />
          <form method="dialog"><button>Cancel</button></form>
        </dialog>
      )}
    </>
  )
}

function PhotoForm({ photo, onSaved }: { photo?: Photo; onSaved: (form: HTMLFormElement) => void }) {
  const [preview, setPreview] = useState(photo?.imageUrl)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setBusy(true)
    setError('')
    try {
      await api(`/admin/photos${photo ? `/${photo.id}` : ''}`, photo ? 'PUT' : 'POST', new FormData(form))
      form.reset()
      setPreview(undefined)
      onSaved(form)
    } catch (err) {
      setError((err as Error).message)
    }
    setBusy(false)
  }

  return (
    <form onSubmit={save}>
      <label>
        {photo ? 'Replace image' : 'Image'}
        <input
          name="file"
          type="file"
          accept={IMAGE_TYPES}
          required={!photo}
          onChange={(e) => setPreview(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : photo?.imageUrl)}
        />
      </label>
      {preview && <img src={preview} alt="Preview" />}
      <div className="fields">
        <label>Title <input name="title" defaultValue={photo?.title} /></label>
        <label>Location <input name="location" defaultValue={photo?.location} /></label>
        <label>Date taken <input name="takenAt" type="date" defaultValue={photo?.takenAt?.slice(0, 10)} /></label>
        <label>Description <input name="description" defaultValue={photo?.description} /></label>
      </div>
      {error && <p role="alert">{error}</p>}
      <button className="button" disabled={busy}>{busy ? 'Saving…' : photo ? 'Save photo' : 'Upload photo'}</button>
    </form>
  )
}
