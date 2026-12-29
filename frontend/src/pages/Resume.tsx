import { usePageMeta } from '../components'
import { PROFILE } from '../config/profile'
import { EDUCATION, EXPERIENCE, PROJECTS, RESUME_PDF, SKILLS } from '../config/resume'

const sections = { Education: EDUCATION, Experience: EXPERIENCE, Projects: PROJECTS }

export default function Resume() {
  usePageMeta('Resume', `Resume of ${PROFILE.realName}, computer science student at UCL.`)

  return (
    <div className="page">
      <p className="header-action"><a href={RESUME_PDF} download className="button">Download PDF</a></p>

      {Object.entries(sections).map(([title, entries]) => (
        <section key={title}>
          <h2>{title}</h2>
          <div>
            {entries.map((e) => (
              <article key={e.title} className="entry">
                <h3>{e.title}</h3>
                <p>{e.date}</p>
                <div>
                  {e.subtitle && <p>{e.subtitle}</p>}
                  <p className="lead">{e.summary}</p>
                  {e.tech && <p>{e.tech.join(', ')}</p>}
                  {e.links && <p className="links">{e.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section>
        <h2>Skills</h2>
        <dl>
          {SKILLS.map((s) => (
            <div key={s.group}>
              <dt>{s.group}</dt>
              <dd>{s.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
