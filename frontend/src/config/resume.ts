// Content for the /resume page. Keep this in sync with the PDF in
// public/files/ — update both when the CV changes.

// Not in public/resume/: a folder named after the /resume route makes Nginx
// answer that URL with the folder (403) instead of the app.
export const RESUME_PDF = '/files/Shuyi_Wang_Resume.pdf'

export type ResumeLink = { label: string; href: string }

export type ResumeEntry = {
  title: string
  subtitle?: string
  tech?: string[]
  date: string
  location?: string
  links?: ResumeLink[]
  // One-line version shown on the home page cards.
  summary?: string
  bullets: string[]
}

export const EDUCATION: ResumeEntry[] = [
  {
    title: 'University College London (UCL)',
    subtitle: 'BSc Computer Science — First Year',
    date: 'Sep 2026 – Jun 2029 (Expected)',
    location: 'London, UK',
    bullets: [
      'Predicted Grade: First Class Honours',
      'Relevant Coursework: C++, C, Python, Java, OOP, DSA, Embedded Systems (Arduino-ESP32), Discrete Mathematics, Haskell',
    ],
  },
]

export const EXPERIENCE: ResumeEntry[] = [
  {
    title: 'Cambridge Battlecode (CamBC)',
    subtitle: 'Team Lead — AI Programming Competition',
    tech: ['C++'],
    date: 'Autumn 2026',
    summary: 'Founded and led a team writing autonomous C++ AI agents — placed 47th of 195 UK teams (top 25%) and 212th of 831 internationally.',
    bullets: [
      'Founded and led a team in Cambridge Battlecode, a competition in which teams write autonomous AI agents in C++ that play head-to-head matches in a strategy game.',
      'Placed 47th of 195 UK teams (top 25%) and 212th of 831 teams internationally.',
      "Built the agent's decision-making logic in C++ and coordinated the team's split of work, iterating on strategy based on match results.",
    ],
  },
]

export const PROJECTS: ResumeEntry[] = [
  {
    title: 'Connected Bioreactor Control System',
    tech: ['Node.js', 'Express', 'React', 'TypeScript', 'SQLite', 'MQTT', 'C++'],
    date: 'Oct – Nov 2026',
    summary: 'Full-stack control system for a UCL bioreactor: Express API, React dashboard, SQLite telemetry, two-way MQTT and ESP32 C++ firmware with a PI controller.',
    links: [{ label: 'GitHub', href: 'https://github.com/ShuyiSteve/bioreactor_interface' }],
    bullets: [
      "Built a full-stack control system for a UCL engineering challenge's connected bioreactor: an Express REST API (10 endpoints) and a React + TypeScript dashboard for live monitoring and control of temperature (25–35 °C, ±0.5 °C), pH (3–7) and stirring speed (500–1500 RPM, ±20 RPM).",
      'Designed the SQLite data layer (node:sqlite, WAL mode) for telemetry, setpoints, a command queue and an event log, with a down-sampled time-series API feeding tolerance-band charts on the dashboard.',
      'Implemented two-way MQTT messaging: the server ingests telemetry, publishes setpoint and actuator commands, tracks acknowledgements and device presence, and falls back to HTTP for single-board setups.',
      "Made the pipeline fault-tolerant with MQTT last-will offline detection and in-order replay of buffered samples on reconnect; built a simulator emitting the hardware's telemetry schema so the system runs without the rig.",
      'Wrote C++ firmware for a two-board ESP32 design (a 10 Hz control node linked over UART to a WiFi/MQTT bridge), including a PI controller with anti-windup for closed-loop stirring speed.',
    ],
  },
  {
    title: 'shuSteve — Personal Website & CMS',
    tech: ['Go', 'Gin', 'GORM', 'MySQL', 'React', 'TypeScript', 'Docker', 'Nginx'],
    date: 'Aug 2026 – Present',
    summary: 'This site — a portfolio, blog and photo gallery with a Go (Gin + GORM) API, React + TypeScript frontend and an admin CMS, deployed with Docker and Nginx.',
    links: [
      { label: 'GitHub', href: 'https://github.com/ShuyiSteve/shusteve' },
      { label: 'shusteve.uk', href: 'https://shusteve.uk' },
    ],
    bullets: [
      'Designed, built and deployed shusteve.uk, a portfolio, blog and photo gallery with a Go (Gin + GORM) REST API over MySQL and a React + TypeScript (Vite) frontend.',
      'Built an admin CMS with full CRUD for posts, photos and vlogs, a Markdown editor and image uploads across 20+ REST endpoints.',
      'Secured it with bcrypt-hashed passwords, JWT sessions in HttpOnly cookies, server-side validation and MIME-sniffed uploads covered by Go unit tests.',
      "Deployed with Docker Compose on Ubuntu behind an Nginx reverse proxy with Let's Encrypt HTTPS.",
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
