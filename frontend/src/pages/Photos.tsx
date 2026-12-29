import { useState } from 'react'
import { formatDate, useFetch, type Photo } from '../api'
import { showModal, usePageMeta } from '../components'

export default function Photos() {
  usePageMeta('Photos', 'Photos by Steven Wang, mostly from London and on the road.')
  const { data: photos = [], error } = useFetch<Photo[]>('/photos')
  const [index, setIndex] = useState(-1)
  const open = photos[index]
  const step = (by: number) => setIndex((index + by + photos.length) % photos.length)

  return (
    <>
      {error && <p className="page" role="alert">The photos didn’t load. {error}</p>}
      <div className="gallery">
        {photos.map((p, i) => (
          <button key={p.id} type="button" onClick={() => setIndex(i)}>
            <img src={p.imageUrl} alt={p.title || p.description || `Photo ${i + 1}`} loading="lazy" />
          </button>
        ))}
      </div>

      {open && (
        <dialog
          ref={showModal}
          className="lightbox"
          aria-label={open.title || 'Photo'}
          onClose={() => setIndex(-1)}
          onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') step(-1)
            if (e.key === 'ArrowRight') step(1)
          }}
        >
          <img src={open.imageUrl} alt={open.title || open.description || 'Photo'} />
          <form method="dialog">
            <p>
              <strong>{open.title}</strong>{' '}
              {[open.location, open.takenAt && formatDate(open.takenAt, { month: 'long', year: 'numeric' })].filter(Boolean).join(', ')}
              {open.description && <><br />{open.description}</>}
            </p>
            <button type="button" onClick={() => step(-1)}>Previous</button>
            <button type="button" onClick={() => step(1)}>Next</button>
            <button>Close</button>
          </form>
        </dialog>
      )}
    </>
  )
}
