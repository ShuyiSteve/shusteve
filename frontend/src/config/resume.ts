// Short content for the home and resume pages. The detail lives in the PDF in
// public/files/.

// Not in public/resume/: a folder named after the /resume route makes Nginx
// answer that URL with the folder (403) instead of the app.
export const RESUME_PDF = '/files/Shuyi_Wang_Resume.pdf'

export type ResumeEntry = {
  title: string
  subtitle?: string
  tech?: string[]
  date: string
  location?: string
  links?: { label: string; href: string }[]
  summary: string
}

export const EDUCATION: ResumeEntry[] = [
  {
    title: 'University College London (UCL)',
    subtitle: 'BSc Computer Science, First Year',
    date: 'Sep 2026 – Jun 2029 (Expected)',
    location: 'London, UK',
    summary: 'Predicted First Class Honours.',
  },
]

export const EXPERIENCE: ResumeEntry[] = [
  {
    title: 'Cambridge Battlecode (CamBC)',
    subtitle: 'Team Lead, AI Programming Competition',
    tech: ['C++'],
    date: 'Autumn 2026',
    summary: 'C++ bots for a strategy game competition. 47th of 195 UK teams, 212th of 831 overall.',
  },
]

export const PROJECTS: ResumeEntry[] = [
  {
    title: 'Connected Bioreactor Control System',
    tech: ['Node.js', 'Express', 'React', 'TypeScript', 'SQLite', 'MQTT', 'C++'],
    date: 'Oct – Nov 2026',
    summary: 'Controls temperature, pH and stirring speed, with a live web dashboard.',
    links: [{ label: 'GitHub', href: 'https://github.com/ShuyiSteve/bioreactor_interface' }],
  },
  {
    title: 'shuSteve, Personal Website & CMS',
    tech: ['Go', 'Gin', 'GORM', 'MySQL', 'React', 'TypeScript', 'Docker', 'Nginx'],
    date: 'Aug 2026 – Present',
    summary: 'This site, with its own admin for posts and photos.',
    links: [
      { label: 'GitHub', href: 'https://github.com/ShuyiSteve/shusteve' },
      { label: 'shusteve.uk', href: 'https://shusteve.uk' },
    ],
  },
]

export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Programming Languages', items: ['Go', 'JavaScript', 'TypeScript', 'C++', 'Python', 'C', 'Java'] },
  { group: 'Frameworks', items: ['Gin', 'GORM', 'Express', 'React (TypeScript)', 'Node.js', 'Vite'] },
  { group: 'Data', items: ['MySQL', 'SQLite'] },
  { group: 'Tools', items: ['Git', 'Linux', 'Shell', 'Vim', 'Docker', 'Nginx'] },
  { group: 'Languages', items: ['English', 'Mandarin'] },
]
