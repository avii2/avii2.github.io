import { useEffect, useRef } from 'react'
import { useInView, useReducedMotion } from '../hooks.ts'

// Folded surfaces and their illuminated edges use the same points as the
// passing sparks. Cache the paper texture instead of sampling it every frame.
type Point = [number, number]
function paper() {
  const sheet = document.createElement('canvas')
  sheet.width = 1400
  sheet.height = 1000
  const ctx = sheet.getContext('2d')!
  ctx.scale(2,2)
  let seed = 207
  const random = () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0
    return seed / 4294967296
  }
  const tip: Point = [607,62]
  function fold(a: Point,b: Point, intensity: number) {
    const gradient = ctx.createLinearGradient(...a,...b)
    gradient.addColorStop(0,'#fa5306')
    gradient.addColorStop(1,'#ffddab')
    ctx.beginPath()
    ctx.moveTo(...a)
    ctx.lineTo(...b)
    ctx.lineTo(...tip)
    ctx.closePath()
    ctx.fillStyle = gradient
    ctx.globalAlpha = intensity*.36
    ctx.fill()
    ctx.strokeStyle = '#ffb369'
    ctx.globalAlpha = .88
    ctx.lineWidth = .9
    ctx.stroke()
    for (let i=0; i<12800*intensity; i++) {
      const u = random()
      const v = random() < .16 ? (random() < .5 ? 0 : 1-u) : random()*(1-u)
      const scatter = random()**16*26
      const x = a[0] + (b[0]-a[0])*u + (tip[0]-a[0])*v
      const y = a[1] + (b[1]-a[1])*u + (tip[1]-a[1])*v
      const size = .4 + random()**3*1.7
      ctx.fillStyle = random() < .45 ? '#ff8023' : '#fff2d7'
      ctx.globalAlpha = Math.min(1,.28+intensity*random())
      ctx.fillRect(x-scatter, y+scatter*(random()-.5), size, size)
    }
  }
  fold([161,176],[312,237],1)
  fold([312,237],[322,370],.22)
  fold([322,370],[390,294],.48)
  fold([336,261],[493,363],.83)
  return sheet
}

export default function Airplane() {
  const ref = useRef<HTMLCanvasElement>(null)
  const visible = useInView(ref)
  const reduced = useReducedMotion()
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || !visible) return
    const ctx = canvas.getContext('2d')!
    const sheet = paper()
    let frame = 0, previous = 0
    function paint(now: number) {
      if (!reduced) frame = requestAnimationFrame(paint)
      if (now && now-previous < 36) return
      previous = now
      const t = now*.001
      const dy = 7*Math.sin(t)
      ctx.setTransform(2,0,0,2,0,0)
      ctx.clearRect(0,0,700,500)
      ctx.globalAlpha = 1
      ctx.drawImage(sheet,0,dy,700,500)
      for (let j=0; j<46; j++) {
        const u = j/46
        ctx.beginPath()
        ctx.moveTo(-10,380+120*u)
        ctx.bezierCurveTo(128,260+254*u,161,461-u*144,310,244+u*28+dy)
        ctx.strokeStyle = j%3 ? '#ff8535' : '#fff1d4'
        ctx.lineWidth = .62
        ctx.globalAlpha = .19
        ctx.setLineDash([])
        ctx.stroke()
        ctx.globalAlpha = .83
        ctx.setLineDash([1.3,17+j%7,2,39,9,111])
        ctx.lineDashOffset = -j*83 - t*(21+j%11)
        ctx.stroke()
      }
    }
    paint(0)
    return () => cancelAnimationFrame(frame)
  }, [visible,reduced])
  return <canvas className="airplane" width="1400" height="1000" ref={ref} aria-hidden="true" />
}
