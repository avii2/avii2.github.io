import { useEffect, useRef, useState } from 'react'
import { useInView } from '../hooks.ts'
import { artwork } from '../scene/stories.ts'

const yaw = [1.04, -.44, .36, -.27]
const pitch = [.075, -.14, .42, .26]

export default function Sculpture({ chapter, paused }: { chapter: number; paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const visible = useInView(canvas)
  const current = useRef({ chapter, paused, visible })
  const [ready, setReady] = useState(false)
  const redraw = useRef<() => void>(() => {})
  const pointer = useRef({ dragging: false, start: 0, rotation: 0, x: 0, y: 0 })

  useEffect(() => {
    if (chapter !== current.current.chapter) pointer.current.rotation = 0
    current.current = { chapter, paused, visible }
    redraw.current()
  }, [chapter, paused, visible])

  useEffect(() => {
    let disposed = false
    let cleanup: (() => void) | undefined
    const surface = canvas.current!
    function init() {
      void import('../scene/renderer.ts').then(({ createRenderer }) => {
        if (disposed) return
        const renderer = createRenderer(surface)
        if (!renderer) return
        let frame = 0
        let elapsed = 0
        let prev = performance.now()
        let from = current.current.chapter
        let to = from
        let progress = 1
        function draw(now: number) {
          frame = 0
          const { chapter, visible, paused } = current.current
          if (!visible) return
          if (chapter !== to) {
            from = progress < .5 ? from : to
            to = chapter
            progress = from === to ? 1 : 0
          }
          const dt = Math.max(0, Math.min(64, now-prev)) / 1000
          prev = now
          if (!paused) elapsed += dt
          progress = paused ? 1 : Math.min(1, progress + dt * 1.05)
          const t = progress * progress * (3 - 2 * progress)
          const camera = pointer.current
          const horizontal = yaw[from]*(1-t) + yaw[to]*t + camera.rotation +
            .065*Math.sin(elapsed*.56) + (paused ? 0 : camera.x*.09)
          const vertical = pitch[from]*(1-t) + pitch[to]*t + .025*Math.sin(elapsed*.4) + (paused ? 0 : camera.y*.055)
          renderer!.draw(progress === 1 ? to : from, to, progress, elapsed, horizontal, vertical)
          setReady(true)
          if (!paused) frame = requestAnimationFrame(tick)
        }
        function tick(now: number) {
          if (now-prev < 28) frame = requestAnimationFrame(tick)
          else draw(now)
        }
        redraw.current = () => {
          cancelAnimationFrame(frame)
          frame = requestAnimationFrame(draw)
        }
        const observer = new ResizeObserver(() => {
          const ratio = Math.min(2, devicePixelRatio, 1800 / surface.clientWidth)
          surface.width = Math.round(surface.clientWidth * ratio)
          surface.height = Math.round(surface.clientHeight * ratio)
          redraw.current()
        })
        observer.observe(surface)
        const theme = new MutationObserver(() => redraw.current())
        theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
        cleanup = () => {
          theme.disconnect()
          observer.disconnect()
          cancelAnimationFrame(frame)
          renderer.dispose()
        }
      }).catch(() => setReady(false))
    }
    function lose(event: Event) {
      event.preventDefault()
      cleanup?.()
      redraw.current = () => {}
      setReady(false)
    }
    surface.addEventListener('webglcontextlost', lose)
    surface.addEventListener('webglcontextrestored', init)
    init()
    return () => {
      disposed = true
      cleanup?.()
      surface.removeEventListener('webglcontextlost', lose)
      surface.removeEventListener('webglcontextrestored', init)
    }
  }, [])

  return <div className="sculpture" data-ready={ready}>
    <canvas ref={canvas} role="img" aria-label={artwork[chapter] + (ready ? '. Drag or use arrow keys to rotate.' : '')}
      tabIndex={ready ? 0 : -1}
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        pointer.current.rotation += event.key === 'ArrowLeft' ? -.18 : .18
        redraw.current()
      }}
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId)
        pointer.current.start = event.clientX
        pointer.current.dragging = true
      }}
      onLostPointerCapture={() => { pointer.current.dragging = false }}
      onPointerMove={event => {
        const camera = pointer.current
        if (camera.dragging) {
          camera.rotation += (event.clientX - camera.start)*.008
          camera.start = event.clientX
          redraw.current()
        } else {
          const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
          camera.x = (event.clientX-left)/width-.5
          camera.y = (event.clientY-top)/height-.5
        }
      }} />
  </div>
}
