import { useState } from 'react'
import { api, formatDate, useFetch, type Upload } from '../api'

export default function Images() {
  const { data: files = [], error, reload } = useFetch<Upload[]>('/admin/uploads')
  const [onlyUnused, setOnlyUnused] = useState(false)
  const unused = files.filter((f) => !f.used)

  const remove = async (targets: Upload[], question: string) => {
    if (!confirm(question)) return
    try {
      for (const f of targets) await api(`/admin/uploads/${f.name}?force=${f.used}`, 'DELETE')
    } catch (e) {
      alert((e as Error).message)
    }
    reload()
  }

  return (
    <>
      <header>
        <h1>Images</h1>
        <button
          type="button"
          disabled={!unused.length}
          onClick={() => remove(unused, `Delete ${unused.length} unused images? This cannot be undone.`)}
        >
          Delete unused ({unused.length})
        </button>
      </header>
      <label className="check">
        <input type="checkbox" checked={onlyUnused} onChange={(e) => setOnlyUnused(e.target.checked)} />
        Show only images that no post or photo uses
      </label>
      {error && <p role="alert">{error}</p>}
      <ul className="tiles">
        {(onlyUnused ? unused : files).map((f) => (
          <li key={f.name}>
            <a href={f.url}><img src={f.url} alt={f.name} loading="lazy" /></a>
            <p>{f.used ? 'In use' : 'Unused'}, {(f.size / 1e6).toFixed(1)} MB, {formatDate(f.modifiedAt)}</p>
            <button
              type="button"
              onClick={() => remove([f], f.used
                ? 'A post or photo still uses this image and will show a broken picture. Delete it anyway?'
                : 'Delete this image? This cannot be undone.')}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
