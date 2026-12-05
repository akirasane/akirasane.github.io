// Turns PortfolioData into what the page sections render. Pure functions, no I/O.
import type { Certification, Experience, PortfolioData, Project } from './types'
import { isSafeUrl } from './safeUrl'

export const MAX_FEATURED = 3

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2025-10-01" → "Oct 2025"; empty or invalid → "". */
export function formatMonth(iso: string): string {
  const m = /^(\d{4})-(\d{2})/.exec(iso)
  if (!m) return ''
  const month = MONTHS[Number(m[2]) - 1]
  return month ? `${month} ${m[1]}` : m[1]
}

export function formatRange(start: string, end: string): string {
  return `${formatMonth(start)} — ${end ? formatMonth(end) : 'Now'}`
}

/** "Chatkawin taola" → "Chatkawin Taola". */
export function displayName(name: string): string {
  return name.replace(/\b\p{Ll}/gu, (c) => c.toUpperCase())
}

/** The address if it looks like a plain email (safe for mailto:), else "". */
export function safeEmail(email: string | undefined): string {
  return email && /^[^\s@<>"]+@[^\s@<>"]+$/.test(email) ? email : ''
}

/** "https://www.linkedin.com/in/x/" → "linkedin.com/in/x": a URL short enough to print. */
export function shortUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')
}

/** Shortens text to at most `max` characters at a word boundary, with an ellipsis (for meta descriptions). */
export function clip(text: string, max = 160): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  return cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : cut.length).replace(/[,.;:—-]+$/, '') + '…'
}

/** A link usable as href: safe, non-empty. */
export function safeHref(url: string | undefined): string | null {
  return url && isSafeUrl(url) ? url : null
}

export function isThai(text: string): boolean {
  return /[฀-๿]/.test(text)
}

/** One headline word: its letters, and whether it ends with a full stop (drawn in accent). */
export interface HeadlineWord {
  letters: string[]
  dot: boolean
}

/** "Analyze. Secure. Automate." → three words, each animated letter by letter on its own line. */
export function splitHeadline(text: string): HeadlineWord[] {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const dot = word.endsWith('.')
      return { letters: [...(dot ? word.slice(0, -1) : word)], dot }
    })
}

/** "Claudrift — Desktop GUI for Claude Code" → { name: "Claudrift", tagline: "Desktop GUI for Claude Code" }. */
export function splitTitle(title: string): { name: string; tagline: string } {
  const m = /^(.+?)\s+[—–-]\s+(.+)$/.exec(title)
  return m ? { name: m[1], tagline: m[2] } : { name: title, tagline: '' }
}

export type ProjectKind = 'Internal' | 'Open source' | 'Project'

export interface IndexedProject {
  number: string
  title: string
  stack: string
  kind: ProjectKind
  href: string | null
}

const INTERNAL_PREFIX = /^\[internal\]\s*/i

export function projectKind(p: Project): ProjectKind {
  if (INTERNAL_PREFIX.test(p.title)) return 'Internal'
  if (/^https:\/\/github\.com\//i.test(p.link)) return 'Open source'
  return 'Project'
}

export function linkLabel(url: string): string {
  return /^https:\/\/github\.com\//i.test(url) ? 'GitHub ↗︎' : 'Live site ↗︎'
}

export interface FeaturedProject {
  number: string
  name: string
  tagline: string
  description: string
  stack: string
  href: string | null
  linkLabel: string
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

export function splitProjects(projects: Project[]): { featured: FeaturedProject[]; rest: IndexedProject[] } {
  const featuredSrc = projects.filter((p) => p.featured).slice(0, MAX_FEATURED)
  const restSrc = projects.filter((p) => !featuredSrc.includes(p))

  const featured = featuredSrc.map((p, i) => {
    const { name, tagline } = splitTitle(p.title.replace(INTERNAL_PREFIX, ''))
    const href = safeHref(p.link)
    return {
      number: pad2(i + 1),
      name,
      tagline,
      description: p.description,
      stack: p.tags.join(' · '),
      href,
      linkLabel: href ? linkLabel(href) : '',
    }
  })

  const rest = restSrc.map((p, i) => ({
    number: pad2(featured.length + i + 1),
    title: p.title.replace(INTERNAL_PREFIX, ''),
    stack: p.tags.slice(0, 4).join(' · '),
    kind: projectKind(p),
    href: safeHref(p.link),
  }))

  return { featured, rest }
}

export interface ExperienceRow {
  range: string
  title: string
  company: string
  description: string
  current: boolean
}

export function experienceRows(experiences: Experience[]): ExperienceRow[] {
  return [...experiences]
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
    .map((e) => ({
      range: formatRange(e.startDate, e.endDate),
      title: e.title,
      company: e.company,
      description: e.description,
      current: !e.endDate,
    }))
}

/** "RAG (Retrieval-Augmented Generation) Architecture" → "RAG Architecture": short enough for a marquee. */
export function shortSkill(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim()
}

export interface CertRow {
  name: string
  issuer: string
  date: string
  href: string | null
}

export function certRows(certs: Certification[]): CertRow[] {
  return [...certs]
    .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
    .map((c) => ({ name: c.name, issuer: c.issuer, date: formatMonth(c.issueDate), href: safeHref(c.credentialUrl) }))
}

export interface NavItem {
  id: string
  label: string
}

/** Header links, only for sections that render. */
export function navItems(data: PortfolioData): NavItem[] {
  const { rest } = splitProjects(data.projects)
  return [
    { id: 'about', label: 'About' },
    ...(data.projects.length ? [{ id: 'work', label: 'Work' }] : []),
    ...(rest.length ? [{ id: 'index', label: 'Index' }] : []),
    ...(data.experiences.length ? [{ id: 'experience', label: 'Experience' }] : []),
    ...(data.skills.length ? [{ id: 'stack', label: 'Stack' }] : []),
    { id: 'contact', label: 'Contact' },
  ]
}

export const RESUME_PATH = '/resume/'

/** Résumé link: an external PDF when the config sets one, else the generated page. */
export function resumeHref(data: PortfolioData): string {
  const url = data.profile.resumeUrl
  return url && /^https:\/\//i.test(url) && isSafeUrl(url) ? url : RESUME_PATH
}
