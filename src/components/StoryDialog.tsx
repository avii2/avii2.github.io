import { useState } from 'react'
import { ArrowRight, Route } from 'lucide-react'
import type { stories } from '../scene/stories.ts'
import Dialog from './Dialog.tsx'

export default function StoryDialog({ story, onClose }: {
  story: typeof stories[number]
  onClose: () => void
}) {
  const [scenario, setScenario] = useState(0)
  const example = story.examples[scenario]
  return (
    <Dialog className={`workflow workflow-${story.target}`} label={story.name} onClose={onClose}>
      <p className="section-label">{story.demoLabel}</p>
      <h2>{story.name}</h2>
      <div className="branches" role="group" aria-label="Sample scenario">
        {story.examples.map((option,i) => <button key={option.label} aria-pressed={scenario===i}
          onClick={() => setScenario(i)}>{option.label}</button>)}
      </div>
      <div aria-live="polite" key={example.label}>
        <ol>{story.stages.map((name,index) =>
          <li key={name} style={{ animationDelay: index*.16+'s' }}>
            <span>0{index+1}</span><div><h3>{name}</h3><p>{[example.input,example.evidence,example.decision][index]}</p></div>
          </li>)}</ol>
        <p className="decision"><Route size={16} />{example.result}</p>
      </div>
      <button className="workflow-return" onClick={onClose}>Back to case study <ArrowRight size={16}/></button>
    </Dialog>
  )
}
