import { useRef, useState } from 'react'
import { ArrowUpRight, Boxes, ChartNoAxesCombined, Database, FileText, Github, Image, Network, Play, Plus, ScanLine, Terminal, Route } from 'lucide-react'
import { content } from '../content.ts'
import type { Project, ProjectLink } from '../content.ts'
import { useInView } from '../hooks.ts'
import { stories } from '../scene/stories.ts'
import StoryDialog from './StoryDialog.tsx'
import ProjectMark from './ProjectMark.tsx'

const { now, work, ui } = content
const linkIcons = { github: Github, image: Image, video: Play }
export type ProjectFilter = typeof work.filters[number]['id']
type Study = typeof now.notes[number]

function WorkLink({ link, title, className }: { link: ProjectLink; title: string; className?: string }) {
  const Icon = linkIcons[link.kind]
  return (
    <a className={className} href={link.href}>
      <Icon size={17} aria-hidden="true" />{link.label}<span className="sr-only"> · {title}</span>
    </a>
  )
}

function Metric({ study }: { study: Study }) {
  return (
    <figure className="case-metric">
      <svg viewBox="0 0 160 160" aria-hidden="true">
        <g transform="rotate(-90 80 80)">
          <circle cx="80" cy="80" r="59" fill="none" stroke="var(--edge)" />
          <circle cx="80" cy="80" r="59" fill="none" stroke="currentColor"
            pathLength="100" strokeDasharray={`${100*study.value} 100`} strokeWidth="1.6" />
          {Array.from({ length: 100 }, (_, i) =>
            <path key={i} d={i % 5 ? 'M145 80h6' : 'M144 80h12'} strokeWidth="2"
              stroke={i < study.value * 100 ? 'currentColor' : 'var(--edge)'} transform={`rotate(${i*3.6} 80 80)`} />)}
        </g>
      </svg>
      <strong>{study.figure}</strong>
      <figcaption>{study.metric}</figcaption>
    </figure>
  )
}

function CaseStudies() {
  const [example, setExample] = useState<typeof stories[number] | null>(null)
  return (
    <section id="now" aria-labelledby="case-title">
      <p className="section-label">{now.label}</p>
      <h2 id="case-title">{now.heading}</h2>
      {now.notes.map((study, i) => (
        <article className="case-row" id={study.id} key={study.id} tabIndex={-1} aria-labelledby={study.id + '-title'}>
          <div className="case-title">
            <span>0{i + 1} / {study.scope}</span>
            <h3 id={study.id + '-title'}>{study.title}</h3>
            <div className="study-actions">
              <button aria-haspopup="dialog" onClick={() => setExample(stories[i])}>
                {study.id === 'auris' ? <ChartNoAxesCombined size={17} aria-hidden /> : <Route size={17} aria-hidden />}
                {study.exampleLabel}
              </button>
              {'link' in study && <a href={study.link.href} target="_blank" rel="noreferrer">
                Visit {study.link.name} <ArrowUpRight size={15} aria-hidden />
              </a>}
            </div>
          </div>
          <dl className="case-text">
            <dt>Problem</dt><dd>{study.problem}</dd>
            <dt>Solution</dt><dd>{study.description}</dd>
            <dt>{i === 0 ? 'Impact' : 'Evaluation'}</dt><dd>{study.outcome}</dd>
          </dl>
          <Metric study={study} />
        </article>
      ))}
      {example && <StoryDialog story={example} onClose={() => setExample(null)} />}
    </section>
  )
}

function ProjectRow({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref)
  const nodeIcons = [FileText, project.category === 'security' ? ScanLine : Database, Network, Boxes]
  const lastIcon = project.category === 'ml' ? ChartNoAxesCombined : Terminal
  return (
    <article id={project.id} tabIndex={-1} className="project-row" data-tone={project.tone}>
      <details>
        <summary>
          <ProjectMark id={project.id} />
          <h3>{project.title}</h3>
          <span>{project.tags.join(' · ')}</span>
          <Plus size={20} aria-hidden />
        </summary>
        <div className="project-detail">
          <dl className="case-text">
            <dt>Problem</dt><dd>{project.problem}</dd>
            <dt>My approach</dt><dd>{project.description}</dd>
            <dt>Result</dt><dd>{project.outcome}</dd>
          </dl>
          <div>
            <div ref={ref} data-visible={visible} className="pipeline" role="group" aria-label={ui.pipeline}>
              <ol>
                {project.pipeline.map((node, index) => {
                  const Icon = index === project.pipeline.length - 1 ? lastIcon : nodeIcons[index] ?? Boxes
                  return <li key={node}>
                    <span className="pipeline-icon"><Icon size={17} aria-hidden="true" /></span>
                    <span>{node}</span>
                  </li>
                })}
              </ol>
              <div className="pipeline-wire" aria-hidden="true"><span className="packet-travel"><i /></span></div>
            </div>
            <WorkLink className="project-link" link={project.link} title={project.title} />
          </div>
        </div>
      </details>
    </article>
  )
}

export default function Work({ filter, onFilter }: { filter: ProjectFilter; onFilter: (value: ProjectFilter) => void }) {
  const projects = work.projects.filter(project => filter === 'all' || project.category === filter)
  return (
    <div id="work" className="section-space shell" tabIndex={-1}>
      <CaseStudies />
      <section aria-labelledby="work-title">
        <div className="work-heading">
          <div>
            <p className="section-label">{work.label}</p>
            <h2 id="work-title">{work.heading}</h2>
          </div>
          <div className="filters" role="group" aria-label={work.filterLabel}>
            {work.filters.map(({ id, label }) => <button type="button" key={id} aria-pressed={filter === id}
              aria-controls="project-grid" onClick={() => onFilter(id)}>{label}
              <span aria-hidden>{id === 'all' ? work.projects.length : work.projects.filter(p => p.category === id).length}</span>
            </button>)}
          </div>
        </div>
        <p className="sr-only" role="status">{work.projectCount.replace('{count}', String(projects.length))}</p>
        <div id="project-grid">
          {projects.map(project => <ProjectRow key={project.id} project={project} />)}
        </div>
        <details className="more-builds">
          <summary>{work.moreHeading}</summary>
          <ul>{work.more.map(({ title, description, link }) => (
            <li key={title}>
              <div><h4>{title}</h4><p>{description}</p></div>
              <WorkLink link={link} title={title} />
            </li>
          ))}</ul>
        </details>
      </section>
    </div>
  )
}
