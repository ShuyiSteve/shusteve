import { ArrowUpRight, Download, Mail, MapPin } from 'lucide-react'
import Container from '../components/Container'
import Reveal from '../components/Reveal'
import { EMAIL } from '../config/links'
import { PROFILE } from '../config/profile'
import { EDUCATION, EXPERIENCE, PROJECTS, RESUME_PDF, SKILLS, type ResumeEntry } from '../config/resume'
import { usePageMeta } from '../hooks/usePageMeta'

function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="font-serif text-2xl font-medium tracking-tight text-neutral-900 dark:text-neutral-50">
      {children}
    </h2>
  )
}

function Entry({ entry }: { entry: ResumeEntry }) {
  return (
    <article className="card p-6 sm:p-7">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h3 className="text-lg font-semibold leading-snug text-neutral-900 dark:text-neutral-50">{entry.title}</h3>
        <p className="shrink-0 text-sm text-neutral-500 dark:text-neutral-400">{entry.date}</p>
      </div>

      {(entry.subtitle || entry.location) && (
        <div className="mt-1 flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-6">
          {entry.subtitle && <p className="accent-text text-[15px] font-medium">{entry.subtitle}</p>}
          {entry.location && <p className="shrink-0 text-sm text-neutral-500 dark:text-neutral-400">{entry.location}</p>}
        </div>
      )}

      {entry.links && entry.links.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {entry.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-0.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
            >
              {l.label}
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          ))}
        </div>
      )}

      <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-neutral-600 marker:text-neutral-300 dark:text-neutral-300 dark:marker:text-neutral-600">
        {entry.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>

      {entry.tech && entry.tech.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {entry.tech.map((t) => (
            <span key={t} className="chip text-xs font-medium">
              {t}
            </span>
          ))}
        </div>
      )}
    </article>
  )
}

function Section({ title, entries }: { title: string; entries: ResumeEntry[] }) {
  return (
    <Reveal>
      <SectionTitle>{title}</SectionTitle>
      <div className="mt-4 space-y-4">
        {entries.map((e) => (
          <Entry key={e.title} entry={e} />
        ))}
      </div>
    </Reveal>
  )
}

export default function Resume() {
  usePageMeta('Resume', `Resume of ${PROFILE.realName} — ${PROFILE.school.course} student at ${PROFILE.school.short}.`)

  return (
    <Container className="py-14 sm:py-20">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">Resume</p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-5xl">
            {PROFILE.realName} <span className="text-neutral-400 dark:text-neutral-500">({PROFILE.name.split(' ')[0]})</span>
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-600 dark:text-neutral-300">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} /> {PROFILE.location}
            </span>
            <a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-1.5 hover:text-neutral-900 dark:hover:text-white">
              <Mail size={15} /> {EMAIL}
            </a>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={RESUME_PDF} download className="btn-primary">
            <Download size={15} /> Download PDF
          </a>
          <a href={RESUME_PDF} target="_blank" rel="noreferrer" className="btn-secondary">
            View PDF <ArrowUpRight size={15} />
          </a>
        </div>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_300px]">
        <div className="space-y-12">
          <Section title="Education" entries={EDUCATION} />
          <Section title="Experience" entries={EXPERIENCE} />
          <Section title="Projects" entries={PROJECTS} />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Reveal>
            <SectionTitle>Skills</SectionTitle>
            <div className="card mt-4 space-y-5 p-6">
              {SKILLS.map((s) => (
                <div key={s.group}>
                  <p className="eyebrow">{s.group}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {s.items.map((i) => (
                      <span key={i} className="chip font-medium">
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </aside>
      </div>
    </Container>
  )
}
