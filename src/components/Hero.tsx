import { useEffect, useRef, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, ArrowRight, ArrowLeft, AudioLines, Github, Linkedin, Mail, MapPin, Pause, Play, Rotate3D } from 'lucide-react'
import { content } from '../content.ts'
import { useInView, useReducedMotion } from '../hooks.ts'
import { stories, chapters, chapterAt } from '../scene/stories.ts'
import Streams from './Streams.tsx'
import Sculpture from './Sculpture.tsx'

const { hero, person } = content
const [beforeProduct, productSummary] = hero.summary.split(person.product.name)
const [beforeGrc, afterGrc] = productSummary.split(hero.grc)

export default function Hero({ asking, onAsk }: { asking: boolean; onAsk: () => void }) {
  const [chapter, setChapter] = useState(0)
  const [override, setOverride] = useState<boolean>()
  const reduced = useReducedMotion()
  const paused = override ?? reduced
  const story = stories[chapter-1]
  const product = story && 'link' in story ? story.link : null
  const track = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const onScreen = useInView(stage)

  // Native scrolling drives the sticky stage. Short screens and reduced
  // motion use the same controls without extending the document.
  function geometry() {
    const distance = track.current!.offsetHeight - stage.current!.offsetHeight
    const top = track.current!.getBoundingClientRect().top
    return { stride: distance / stories.length, position: parseFloat(getComputedStyle(stage.current!).top) - top }
  }
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const { stride, position } = geometry()
      if (stride > 0) setChapter(chapterAt(position,stride))
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const home = () => { if (location.hash === '#top') setChapter(0) }
    update()
    window.addEventListener('scroll',schedule)
    window.addEventListener('resize',schedule)
    window.addEventListener('hashchange',home)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
      window.removeEventListener('hashchange',home)
    }
  }, [])

  function select(index: number) {
    const { stride, position } = geometry()
    if (stride > 0) window.scrollBy({ top: index*stride-position, behavior: 'instant' })
    else if (position > 22) track.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    setChapter(index)
  }

  return (
    <section ref={track} className="story-track" id="top" aria-label="Anil Kumar's portfolio">
      <div ref={stage} className="stage" data-chapter={chapter} data-paused={paused || asking || !onScreen}>
        <div className="hero shell">
          <div className="hero-copy" aria-live="polite">
            <div hidden={chapter !== 0} className="intro">
              <p className="availability"><span />{hero.availability}</p>
              <h1>{person.name}</h1>
              <p className="role">{hero.role}</p>
              <p className="hero-summary">{beforeProduct}<a href={person.product.href} target="_blank" rel="noreferrer">{person.product.name}</a>{beforeGrc}<strong>{hero.grc}</strong>{afterGrc}</p>
            </div>
            {story && <div key={story.name} className="case-copy">
              <p className="section-label">{story.context}</p>
              <h2>{story.title}</h2>
              <p className="hero-summary">{story.summary}</p>
              <div className="impact"><strong>{story.figure}</strong><span>{story.result}</span></div>
            </div>}
            <div className="hero-actions">
              {!story && <button className="button button-primary explore" onClick={() => select(1)}>
                {hero.primary}<ArrowDownRight size={19} aria-hidden />
              </button>}
              {product && <a className="button button-primary product-link" href={product.href} target="_blank" rel="noopener noreferrer">
                Visit {product.name}<ArrowUpRight size={18} aria-hidden />
              </a>}
              <button className={`button ${story && !product ? 'button-primary' : 'button-secondary'}`} aria-haspopup="dialog" onClick={onAsk}>
                <AudioLines size={20} aria-hidden="true" />{hero.secondary}
              </button>
            </div>
            {story ? <div className="story-tools">{story.tools.map(tool => <span key={tool}>{tool}</span>)}</div> :
              <div className="socials">
                <a href={person.social[1].href} aria-label="GitHub"><Github /></a>
                <a href={person.social[0].href} aria-label="LinkedIn"><Linkedin /></a>
                <a href={`mailto:${person.email}`} aria-label="Email Anil"><Mail /></a>
                <span><MapPin size={16} aria-hidden="true" />{person.location}</span>
              </div>}
          </div>
          <div className="artwork">
            <Streams />
            <Sculpture chapter={chapter} paused={paused || asking} />
            <div className="art-tools">
              <span><Rotate3D size={15} />Drag to rotate</span>
              <button aria-label={paused ? 'Play animation' : 'Pause animation'} onClick={() => setOverride(!paused)}>
                {paused ? <Play size={13}/> : <Pause size={13}/>}
              </button>
            </div>
          </div>
          <div className="chapters" role="group" aria-label="Featured work">
            {chapters.map((name,i) => <button key={name} aria-pressed={chapter === i} onClick={() => select(i)}>
              <span>0{i}</span>{name}
            </button>)}
            <div className="chapter-arrows">
              <button aria-label="Previous chapter" onClick={() => select((chapter+3)%4)}><ArrowLeft size={19} /></button>
              <button aria-label="Next chapter" onClick={() => select((chapter+1)%4)}><ArrowRight size={19} /></button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
