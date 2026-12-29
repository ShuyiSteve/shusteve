import { useEffect, useRef } from 'react'
import { usePageMeta } from '../components'
import { EMAIL, GITHUB_URL, PROFILE } from '../config/profile'
import { EXPERIENCE, PROJECTS } from '../config/resume'

// Sets --x and --y (-1 to 1) from the pointer, or drifts slowly until there is one.
// The layers in index.css move by them, each by its own depth.
function useParallax() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let x = 0, y = 0, target: [number, number] | undefined, frame = 0
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      target = [((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1]
    }
    const draw = (time: number) => {
      const [tx, ty] = target ?? [Math.sin(time / 2600) * 0.6, Math.sin(time / 3700) * 0.5]
      x += (tx - x) * 0.06
      y += (ty - y) * 0.06
      el.style.setProperty('--x', x.toFixed(4))
      el.style.setProperty('--y', y.toFixed(4))
      frame = requestAnimationFrame(draw)
    }
    el.addEventListener('pointermove', move)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', move)
    }
  }, [])
  return ref
}

export default function Home() {
  usePageMeta(PROFILE.name, `${PROFILE.realName}. ${PROFILE.bio}.`)
  const hero = useParallax()

  return (
    <>
      <header ref={hero} className="hero">
        <div className="photo">
          <img src="/images/hero-sky.jpg" alt="" />
          <img src="/images/hero-bank.webp" alt="" />
        </div>
        <h1>{PROFILE.name}</h1>
        <div className="photo person">
          <img src="/images/hero-person.webp" alt={`${PROFILE.name} by the Thames, across from Big Ben`} />
        </div>
        <div className="intro">
          <p><strong>{PROFILE.realName}</strong></p>
          <p>{PROFILE.bio}</p>
          <p className="links">
            <a href={`mailto:${EMAIL}`}>Email</a><a href={GITHUB_URL}>GitHub</a>
          </p>
        </div>
      </header>

      <div className="page">
        <section>
          <h2>Projects</h2>
          <div>
            {[...PROJECTS, ...EXPERIENCE].map((e) => (
              <article key={e.title} className="entry">
                <h3>{e.title}</h3>
                <p>{e.date}</p>
                <div>
                  <p className="lead">{e.summary}</p>
                  {e.links?.[0] && <p className="links"><a href={e.links[0].href}>{e.links[0].label}</a></p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
