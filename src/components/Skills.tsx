import { Boxes, Code2, Cpu, Layers3, Database, Server, ListChecks, FileSearch } from 'lucide-react'
import { content } from '../content.ts'

const { skills } = content
const toolIcons = [Layers3, Boxes, Database, ListChecks, Cpu, Server, Code2]

export default function Skills({ onMatch }: { onMatch: () => void }) {
  return (
    <section className="section-space section-band" id="skills" tabIndex={-1} aria-labelledby="skills-title">
      <div className="shell toolbox">
        <div className="toolbox-intro">
          <h2 id="skills-title">{skills.toolboxHeading}</h2>
          <p>Compare a job description with my skills and see which projects match.</p>
          <button className="button button-secondary" aria-haspopup="dialog" onClick={onMatch}>
            <FileSearch size={18} aria-hidden />Compare a role
          </button>
        </div>
        <dl>{skills.toolbox.map(({ title, tools }, index) => {
          const Icon = toolIcons[index]
          return <div key={title}>
            <dt><Icon size={18} aria-hidden="true" />{title}</dt>
            <dd>{tools.map(tool => <span key={tool}>{tool}</span>)}</dd>
          </div>
        })}</dl>
      </div>
    </section>
  )
}
