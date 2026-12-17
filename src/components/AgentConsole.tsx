import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion/mini'
import { ArrowUpRight, Search, Check, CircleCheck, Info, LoaderCircle, MessagesSquare, Route, Terminal } from 'lucide-react'
import { matchRole, searchPortfolio } from '../search.ts'
import { content } from '../content.ts'
import type { Destination, Replay } from '../content.ts'
import { useInView, useReducedMotion } from '../hooks.ts'
import { runReplay, scriptedAgent } from '../replay.ts'
import type { AgentProvider } from '../replay.ts'

const { title, caption, idle, running, answerLabel, replays } = content.console
const initialReplay = replays[0]
const start = runReplay(initialReplay)
const stepIcons = { plan: Route, tool: Terminal, check: CircleCheck }

export default function AgentConsole({ onJump, startMatching = false, provider = scriptedAgent }: {
  onJump: (destination: Destination) => void
  startMatching?: boolean
  provider?: AgentProvider
}) {
  const panel = useRef<HTMLElement>(null)
  const visible = useInView(panel)
  const reduced = useReducedMotion()
  const autoplay = useRef(false)
  const elapsed = useRef(0)
  const request = useRef<AbortController | null>(null)
  const [matching, setMatching] = useState(startMatching)
  const [query, setQuery] = useState('')
  const searching = Boolean(query.trim())
  const matches = searching ? searchPortfolio(query) : []
  const [selection, setSelection] = useState(initialReplay.id)
  const [run, setRun] = useState({ replay: initialReplay, timeline: start, id: 0 })
  const [frameIndex, setFrameIndex] = useState(start.frames.length - 1)
  const [error, setError] = useState(false)
  const frame = run.timeline.frames[frameIndex]
  const finished = frame.phase === 'done'
  const status = error ? content.console.error : run.id === 0 ? idle : finished
    ? content.console.done.replace('{seconds}', (run.timeline.duration / 1000).toFixed(1))
    : running

  function ask(replay: Replay) {
    autoplay.current = true
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setSelection(replay.id)
    setError(false)

    void provider(replay, controller.signal).then((result) => {
      if (controller.signal.aborted) return
      const timeline = runReplay(result)
      elapsed.current = 0
      setRun((previous) => ({ replay: result, timeline, id: previous.id + 1 }))
      setFrameIndex(reduced ? timeline.frames.length - 1 : 0)
    }).catch(() => {
      if (!controller.signal.aborted) setError(true)
    })
  }

  useEffect(() => () => request.current?.abort(), [])

  useEffect(() => {
    if (matching || searching || !visible || autoplay.current) return
    const timer = window.setTimeout(() => {
      if (!autoplay.current) ask(initialReplay)
    }, reduced ? 0 : 500)
    return () => window.clearTimeout(timer)
  }, [visible, reduced, provider, matching, searching])

  useEffect(() => {
    if (reduced) {
      elapsed.current = run.timeline.duration
      setFrameIndex(run.timeline.frames.length - 1)
    }
    if (!visible || reduced || run.id === 0 || elapsed.current >= run.timeline.duration) return

    let token = 0
    let prior = performance.now()
    let next = 0
    const tick = (time: number) => {
      elapsed.current += Math.max(0, time - prior)
      prior = time
      const previous = next
      while (next + 1 < run.timeline.frames.length && run.timeline.frames[next + 1].at <= elapsed.current) next++
      if (next !== previous) setFrameIndex(next)
      if (next + 1 < run.timeline.frames.length) token = requestAnimationFrame(tick)
    }
    token = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(token)
  }, [run, visible, reduced])

  return (
    <section className="console" aria-labelledby="console-title" ref={panel} data-visible={visible}>
      <header className="console-head">
        <div className="console-name">
          <span className="icon-tile"><MessagesSquare size={19} aria-hidden="true" /></span>
          <h2 id="console-title">{title}</h2>
        </div>
        {matching ? null : searching ? <span className="status-pill" role="status">Local search</span> : <div className="status-pill" data-phase={error || run.id === 0 ? 'idle' : frame.phase} role="status">
          {run.id > 0 && finished && !error ? <Check size={14} aria-hidden="true" /> : <span aria-hidden="true" />}
          {status}
        </div>}
      </header>
      <div className="agent-modes">
        <button aria-pressed={!matching} onClick={() => setMatching(false)}>Ask a question</button>
        <button aria-pressed={matching} onClick={() => setMatching(true)}>Match a role</button>
      </div>
      {matching && <RoleMatch onJump={onJump} />}
      <div className="console-body" hidden={matching}>
        <label className="agent-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" value={query} onChange={event => setQuery(event.target.value)}
            aria-label="Search Anil’s portfolio" placeholder="Ask about projects, skills or experience…" maxLength={160} />
        </label>
        <div className="question-choices">
          {replays.map((replay) => (
            <button type="button" key={replay.id} aria-pressed={!searching && selection === replay.id} onClick={() => { setQuery(''); ask(replay) }}>
              {replay.question}
            </button>
          ))}
        </div>
        {searching && <div className="search-results">
          <p role="status">{matches.length ? 'Closest matches from my portfolio' : 'No match in my portfolio. Try “LangGraph”, “GPU” or “education”.'}</p>
          {matches.map(item =>
            <a href={`#${item.destination}`} key={item.title} onClick={() => onJump(item.destination)}>
              <strong>{item.title} <ArrowUpRight size={16} /></strong>
              <span>{item.text}</span>
            </a>
          )}
        </div>}
        <div hidden={searching} className="trace-window" aria-busy={!finished}>
          <ol className="trace-list" aria-label={content.console.traceLabel}>
            {run.replay.steps.map((step, index) => (
              <TraceRow key={`${run.id}-${step.call}`} step={step} started={index < frame.started}
                complete={index < frame.completed} animated={visible && !reduced && run.id > 0} />
            ))}
          </ol>
          <div className="console-answer" aria-busy={!finished}>
            <span className="answer-label">{answerLabel}</span>
            <div className="answer-text">
              {replays.map((replay) => <p className="text-sizer" key={replay.id} aria-hidden="true">{replay.answer}</p>)}
              <p>{run.timeline.words.slice(0, frame.words).join('')}</p>
            </div>
            <a className="answer-link" href={`#${run.replay.destination}`} hidden={!finished}
              onClick={() => onJump(run.replay.destination)}>{run.replay.linkLabel}</a>
          </div>
        </div>
      </div>
      <footer hidden={matching} className="console-caption"><Info size={14} aria-hidden="true" />{caption}</footer>
    </section>
  )
}

function RoleMatch({ onJump }: { onJump: (destination: Destination) => void }) {
  const [description, setDescription] = useState('')
  const { matched, evidence } = matchRole(description)
  return <div className="console-body role-match">
    <label>Paste a job description or a list of skills
      <textarea rows={4} value={description} maxLength={10000}
        placeholder="For example, LangGraph, RAG, Python and FastAPI"
        onChange={event => setDescription(event.target.value)} />
    </label>
    <p>I match keywords against my skills and projects. Your text stays in this tab.</p>
    <div className="search-results">
      <p role="status">{!description.trim() ? 'Related skills and projects will appear here.' :
        matched.length ? 'Shared skills and topics' : 'No matching skills or topics found.'}</p>
      <ul className="tag-list">{matched.map(name => <li key={name}>{name}</li>)}</ul>
      {evidence.map(item => <a href={`#${item.destination}`} key={item.title} onClick={() => onJump(item.destination)}>
        <strong>{item.title}<ArrowUpRight size={16} /></strong>
        <span className="matched-terms">{item.found.join(' · ')}</span>
        <span>{item.text}</span>
      </a>)}
    </div>
  </div>
}

function TraceRow({ step, started, complete, animated }: {
  step: Replay['steps'][number]; started: boolean; complete: boolean; animated: boolean
}) {
  const row = useRef<HTMLLIElement>(null)
  const Icon = stepIcons[step.kind]

  useEffect(() => {
    if (!animated || !started || !row.current) return
    const animation = animate(row.current, { opacity: [0, 1], transform: ['translateY(3px)', 'translateY(0)'] }, { duration: 0.12 })
    return () => animation.cancel()
  }, [animated, started])

  return (
    <li ref={row} className="trace-step" data-kind={step.kind} data-complete={complete} data-started={started} aria-hidden={!started}>
      <span className="trace-icon"><Icon size={14} aria-hidden="true" /></span>
      <div className="trace-step-body">
        <div className="trace-call"><span>{content.console.kinds[step.kind]}</span><code>{step.call}</code></div>
        <p className="trace-result" style={{ visibility: complete ? undefined : 'hidden' }}>{step.result}</p>
      </div>
      <div className="trace-timing">
        {complete
          ? <><Check size={14} aria-label={content.console.complete} /><span>{step.ms} ms</span></>
          : <LoaderCircle size={15} className="spinner" aria-label={running} />}
      </div>
    </li>
  )
}
