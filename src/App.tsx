import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowUp, Award, Check, Clipboard, Download,
  Github, GraduationCap, Linkedin, MapPin, Phone,
  Trophy,
} from 'lucide-react'
import { content } from './content.ts'
import type { Destination } from './content.ts'
import { useInView, useReducedMotion } from './hooks.ts'
import Skills from './components/Skills.tsx'
import AgentConsole from './components/AgentConsole.tsx'
import Dialog from './components/Dialog.tsx'
import CertificateGallery from './components/CertificateGallery.tsx'
import Airplane from './components/Airplane.tsx'
import Hero from './components/Hero.tsx'
import Navigation from './components/Navigation.tsx'
import Work from './components/Work.tsx'
import type { ProjectFilter } from './components/Work.tsx'

const { person, experience, proof, contact, ui } = content

function Experience() {
  const timeline = useRef<HTMLOListElement>(null)
  const progress = useRef<HTMLSpanElement>(null)
  const visible = useInView(timeline)
  const reduced = useReducedMotion()

  useEffect(() => {
    const list = timeline.current
    const line = progress.current
    if (!list || !line || !visible || reduced) return

    let frame: number | undefined
    function update() {
      frame = undefined
      if (!list || !line) return
      const { top, height } = list.getBoundingClientRect()
      const scale = Math.max(0, Math.min(1, (window.innerHeight * 0.72 - top) / height))
      line.style.transform = `scaleY(${scale})`
    }

    function schedule() {
      if (frame === undefined) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame !== undefined) cancelAnimationFrame(frame)
    }
  }, [visible, reduced])

  return (
    <section id="experience" className="section-space shell experience" tabIndex={-1} aria-labelledby="experience-title">
      <div className="career-intro">
        <p className="section-label">{experience.label}</p>
        <h2 id="experience-title">{experience.heading}</h2>
        <div className="career-photo">
          <img src={person.portrait} alt={person.name} width="720" height="1080" loading="lazy" decoding="async" />
        </div>
      </div>
      <div className="timeline">
        <span className="timeline-track" aria-hidden="true"><span ref={progress} /></span>
        <ol ref={timeline}>
          {experience.roles.map((role) => (
            <li key={role.title}>
              <span className="timeline-node" aria-hidden="true" />
              <div className="role-meta"><h3>{role.title}</h3><span className="role-date">{role.date}</span></div>
              <p className="organization">{role.organization}</p>
              <p>{role.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Proof() {
  const icons = [GraduationCap, Award, Trophy]

  return (
    <div className="section-space section-band">
      <section id="proof" className="shell" aria-labelledby="proof-title" tabIndex={-1}>
        <p className="section-label">{proof.label}</p>
        <h2 id="proof-title">{proof.heading}</h2>
        <CertificateGallery />
      </section>
      <section id="records" className="shell" aria-labelledby="records-title" tabIndex={-1}>
        <p className="section-label">{proof.recordsLabel}</p>
        <h2 id="records-title">{proof.recordsHeading}</h2>
        <div className="proof-panels">
          {proof.panels.map(({ title, items }, index) => {
            const Icon = icons[index]
            return <article key={title} className="proof-panel">
              <span className="icon-tile"><Icon size={21} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <ul>{items.map(({ label, href, detail }) => <li key={label}>
                {href ? <a href={href}>{label}</a> : <strong>{label}</strong>}
                {detail && <p>{detail}</p>}
              </li>)}</ul>
            </article>
          })}
        </div>
      </section>
      <section id="events" className="shell" aria-labelledby="events-title" tabIndex={-1}>
        <p className="section-label">{proof.eventsLabel}</p>
        <h2 id="events-title">{proof.eventsHeading}</h2>
        <div className="event-grid">
          {proof.events.map(event => <article key={event.title}>
            <div className={`event-image${'bannerDetail' in event && event.bannerDetail ? ' banner-detail' : ''}`}>
              <img src={event.image} alt={event.alt} width="480" height="270" loading="lazy" decoding="async" />
            </div>
            <h3>{event.title}</h3><p>{event.description}</p>
            <a href={event.href}>{'linkLabel' in event ? event.linkLabel : ui.evidence}<span className="sr-only"> · {event.title}</span></a>
          </article>)}
        </div>
      </section>
    </div>
  )
}

function Contact() {
  const [message, setMessage] = useState('')
  const [copied, setCopied] = useState(false)
  const emailLink = useRef<HTMLAnchorElement>(null)
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(reset.current), [])

  async function copyEmail() {
    clearTimeout(reset.current)
    try {
      await navigator.clipboard.writeText(person.email)
      setCopied(true)
      setMessage(contact.copied)
      reset.current = setTimeout(() => { setCopied(false); setMessage('') }, 2500)
    } catch {
      const selection = window.getSelection()
      const anchor = emailLink.current
      if (selection && anchor) {
        const range = document.createRange()
        range.selectNodeContents(anchor)
        selection.removeAllRanges()
        selection.addRange(range)
      }
      setCopied(false)
      setMessage(contact.copyError)
    }
  }

  return (
    <section id="contact" tabIndex={-1} className="section-space shell" aria-labelledby="contact-title">
      <Airplane />
      <div className="contact-panel">
        <p className="section-label">{contact.label}</p>
        <h2 id="contact-title">{contact.heading}</h2>
        <p className="contact-intro">{contact.introduction}</p>
        <a className="phone-link" href={`tel:${person.phone}`}><Phone size={18} aria-hidden />{person.phoneDisplay}</a>
        <div className="email-row">
          <a ref={emailLink} className="email-link" href={`mailto:${person.email}`}>{person.email}</a>
          <button className="button button-copy" type="button" onClick={() => void copyEmail()}>
            {copied ? <Check size={17} aria-hidden="true" /> : <Clipboard size={17} aria-hidden="true" />}
            {copied ? contact.copied : contact.copy}
          </button>
        </div>
        <p className={message && !copied ? 'copy-message' : 'sr-only'} role="status">{message}</p>
        <div className="contact-links">
          {person.social.map(({ label, href }, index) => {
            const Icon = [Linkedin, Github, null][index]
            return <a key={href} href={href}>{Icon && <Icon size={17} aria-hidden="true" />}{label}</a>
          })}
          <a href={person.resume} download><Download size={17} aria-hidden="true" />{ui.resume}</a>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [filter, setFilter] = useState<ProjectFilter>('all')
  const [agent, setAgent] = useState<'ask' | 'match' | null>(null)

  const jump = useCallback((destination: Destination) => {
    const isProject = content.work.projects.some(project => project.id === destination)
    if (isProject) setFilter('all')
    requestAnimationFrame(() => {
      const target = document.getElementById(destination)
      const details = isProject && target?.querySelector('details')
      if (details) details.open = true
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'start' })
    })
  }, [])

  useEffect(() => {
    const reveal = () => {
      const id = location.hash.slice(1)
      const project = content.work.projects.find(item => item.id === id)
      if (project) jump(project.id)
    }
    reveal()
    window.addEventListener('hashchange', reveal)
    return () => window.removeEventListener('hashchange', reveal)
  }, [jump])

  return (
    <>
      <a className="skip-link" href="#main">{ui.skip}</a>
      <Navigation />
      <main id="main" tabIndex={-1}>
        <Hero asking={agent !== null} onAsk={() => setAgent('ask')} />
        <Work filter={filter} onFilter={setFilter} />
        <Skills onMatch={() => setAgent('match')} />
        <Experience />
        <Proof />
        <Contact />
      </main>
      <footer className="site-footer shell">
        <span><strong>{person.name}</strong><span><MapPin size={15} aria-hidden="true" />{person.location}</span></span>
        <a href="/llms.txt">{ui.agentSummary}</a>
        <a className="to-top" href="#top">Return to overview <ArrowUp size={16} aria-hidden /></a>
      </footer>
      {agent && <Dialog className="agent-dialog" label="Portfolio agent" onClose={() => setAgent(null)}>
        <AgentConsole startMatching={agent === 'match'} onJump={destination => { setAgent(null); jump(destination) }} />
      </Dialog>}
    </>
  )
}
