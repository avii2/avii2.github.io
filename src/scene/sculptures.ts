import { vertices, triangles } from './mesh.ts'

export const count = 144000
const tau = 2 * Math.PI

function sequence(seed: number) {
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0
    return seed / 4294967296
  }
}

type Plot = (x: number, y: number, z: number, energy: number) => void

// Extend the face mesh beyond the temples, then subdivide each triangle
// and average its neighbours to soften the low-poly silhouette.
function head() {
  let points = vertices.slice()
  let faces = triangles.slice()
  const border = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,
    152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
  let last = border
  for (let band = 1; band <= 8; band++) {
    const next = border.map((id, i) => {
      const [x, y, z] = vertices[id]
      const t = band / 8 * Math.PI * .5
      const s = Math.sin(t)
      return points.push([x * Math.cos(t) ** .66, y * Math.cos(t) ** .63 + s * 2.3 + Math.sin(2*t)*2.4,
        z*(1-s) - 13*s + Math.max(0,y-5)*Math.sin(2*t)*.82 + (y < 0 ? 4*s*(1-s) : 0)]) - 1
    })
    last.forEach((a, i) => {
      const j = (i + 1) % last.length
      faces.push([a, last[j], next[i]], [last[j], next[j], next[i]])
    })
    last = next
  }
  for (let pass = 0; pass < 2; pass++) {
    const edges = new Map<number, number>()
    const links = points.map(() => new Set<number>())
    const split = (a: number, b: number) => {
      const key = Math.min(a,b) * 100000 + Math.max(a,b)
      const old = edges.get(key)
      if (old !== undefined) return old
      links[a].add(b)
      links[b].add(a)
      const id = points.push(points[a].map((x,i) => (x+points[b][i])*.5)) - 1
      edges.set(key, id)
      return id
    }
    faces = faces.flatMap(([a,b,c]) => {
      const d = split(a,b), e = split(b,c), f = split(c,a)
      return [[a,d,f],[d,b,e],[f,e,c],[d,e,f]]
    })
    points = points.map((p,i) => i >= links.length ? p : p.map((x,j) => {
      let total = 0
      for (const k of links[i]) total += points[k][j]
      return x*.56 + .44*total/links[i].size
    }))
  }
  return { points, faces }
}

function geometry() {
  const { points, faces } = head()
  const areas: number[] = []
  let surface = 0
  const normals = points.map(() => [0,0,0])
  for (const face of faces) {
    const [a,b,c] = face.map(i => points[i])
    const [x,y,z] = b.map((val,i)=>val-a[i])
    const [u,v,w] = c.map((val,i)=>val-a[i])
    const n = [y*w-z*v, z*u-x*w, x*v-y*u]
    surface += Math.hypot(...n)*(a[2]>1 ? 3.2 : .8)
    areas.push(surface)
    for (const id of face) for (let j=0;j<3;j++) normals[id][j] += n[j]
  }
  return { points, faces, areas, surface, normals }
}

let cached: ReturnType<typeof geometry> | undefined
function faceGeometry() {
  return cached ??= geometry()
}

// The face and its particles share a surface. Its depth stops the hidden
// cheek and the back of the skull from showing through the eyes and lips.
export function portraitSurface() {
  const { points, normals, faces } = faceGeometry()
  const data = new Float32Array(points.length * 6)
  points.forEach(([x,y,z],i) => {
    const normal = normals[i]
    const length = Math.hypot(...normal) || 1
    data.set([x,y,z+2,...normal.map(n => n / length)],i*6)
  })
  return { data, indices: new Uint16Array(faces.flat()) }
}

function portrait(plot: Plot, random: () => number) {
  const { points, faces, areas, surface, normals } = faceGeometry()
  // Sample by surface area. The rear of the head breaks into filaments.
  const mix = (a: number,b: number,c: number,s: number,t: number) => a + (b-a)*s + (c-a)*t
  let idx = 0
  for (let i=0;i<count*.66;i++) {
    while (areas[idx] < i*surface/(count*.66)) idx++
    const [a,b,c] = faces[idx]
    const s = random(), t = random()
    const sample = (list: number[][], j: number) => mix(list[a][j],list[b][j],list[c][j],
      s+t>1 ? 1-s : s, s+t>1 ? 1-t : t)
    const x = sample(points,0), y = sample(points,1), z = sample(points,2)
    const nx = sample(normals,0), ny = sample(normals,1), nz = sample(normals,2)
    const length = Math.hypot(nx,ny,nz) || 1
    const key = Math.max(0,(.32*nx+.8*ny+.48*nz)/length)
    const rim = Math.abs(.7*nx+.7*nz)/length
    let energy = .10 + .71*key**2.5 + .32*(1-rim)**3
    if (nx+nz < -.3*length) energy *= .13
    const eye = ((Math.abs(x)-3.15)/1.33)**2 + ((y-2.62)/.34)**2
    if (eye < 1 && z>2) energy *= .015
    if (eye>1 && eye<1.6 && z>2) energy*=1.35
    if (z>0 && Math.abs(y-3.42)<.14 && Math.abs(Math.abs(x)-3.12)<1.4) energy *= .22
    if (Math.abs(y+4.21)<.19 && Math.abs(x)<2 && z>3) energy *= .08
    const decay = Math.max(0, -z*.084)
    const spread = decay ** 2 * random() ** 2 + (random() < .05 ? random()*.18 : 0)
    plot(x + spread*3, y + spread*(random()-.5)*8, z+2-spread*10, energy*(1-.55*decay))
  }
  for (let i = 0; i < count*.08; i++) {
    const a = random()*tau, t = random()
    const r = 4.95 + t*t*7
    plot(Math.sin(a)*r+t*2,-4.6-t*12,Math.cos(a)*r-1.5-t*1.8, (.26+.96*Math.max(0, Math.cos(a-.38)))*(1-t*t))
  }
  // Each band unspools from the temple into a trail of tokens.
  for (let i=0; i<count*.26; i++) {
    const u = Math.floor(random()*100)/100
    const t = random()
    const a = u*tau + 1.4*t + .21*Math.sin(t*6+u*tau)
    const radius = (6.9+random()**5*2.6)*(1+.67*t)
    plot(Math.sin(a)*radius+t*6, Math.cos(a)*radius+1.35 + t*3*Math.sin(8*t), 1.6-t*21, (random()*.96+.12)*(.35+1.7*Math.sin(t*3.14)))
  }
}

function shield(plot: Plot, random: () => number) {
  for (let i = 0; i < count; i++) {
    const r = random()
    if (r < .16) {
      // Raised check mark.
      const t = random()
      const x = t < .36 ? -4.4 + 3.1*t/.36 : -1.3 + (t-.36)*6/.64
      const y = t < .36 ? .15 - 3.1*t/.36 : -2.95 + (t-.36)*6.6/.64
      plot(x + (random()-.5)*.86, y + (random()-.5)*.84, 2.4+random()*.32, 1.2)
    } else if (r < .8) {
      const a = random()*tau
      const radius = r < .45 ? 1-random()*.027 : r < .49 ? .91 : Math.sqrt(random())
      const x = Math.sin(a)*radius
      const y = Math.cos(a)*radius
      const u = Math.sign(x) * Math.abs(x)**.78
      const v = y > 0 ? y**.18*(1-.25*Math.abs(u)) : y*(1-.32*Math.abs(u))
      plot(8.4*u, 10.3*v, 2-3*u*u-random()**3*1.8, r < .49 ? .64 : .11+.26*Math.abs(u))
    } else {
      const t = random()*tau
      const ring = Math.floor(random()*26)
      const radius = 12 + .035*ring + random()**6*2.5
      plot(Math.cos(t)*radius, Math.sin(t)*3 + Math.cos(t)*.18*ring + (ring-13)*.08, Math.sin(t)*radius, random()**2*.85)
    }
  }
}

function book(plot: Plot, random: () => number) {
  for (let i = 0; i < count; i++) {
    const r = random()
    const side = random()<.5 ? 1 : -1
    const t = random()
    if (r < .67) {
      const page = Math.floor(random()**2 * 16)
      const angle = .08 + page*.042
      const u = r<.14 ? 1 : t
      const depth = r<.3 && r>=.14 ? (random()<.5 ? 1 : -1) : random()*2-1
      const y = u*10*Math.sin(angle)+Math.sin(Math.PI*u)*1.35
      plot(side*u*10*Math.cos(angle), -5.4+y, depth*6.7, r<.3 ? .84 : .11)
    } else if (r < .85) {
      const angle = t*tau
      const lat = Math.acos(2*random()-1)
      const lon = r < .79 ? Math.round(angle*4)*.25 : angle
      const theta = r < .79 ? lat : Math.round(lat*5)*.2
      plot(5.2*Math.sin(theta)*Math.cos(lon),5+5.2*Math.cos(theta),5.2*Math.sin(theta)*Math.sin(lon),.61)
    } else {
      // Two opposed flows rise from the pages.
      const phase = t*3.8 + random()**3*.55
      const width = (10.5-4*t+random()**5*3)
      plot(side*width*Math.cos(phase),-2.5+11*t,side*width*Math.sin(phase),.85*random())
    }
  }
}

// Layered sound waves travel through depth. This is an illustration, not a
// plot of a recorded example or the evaluation dataset.
function waveform(plot: Plot, random: () => number) {
  for (let i = 0; i < count; i++) {
    const t = random() * 2 - 1
    const r = random()
    if (r < .42) {
      // The vertical sample bars and their endpoints trace the central wave.
      const x = Math.round(t * 52) / 52
      const envelope = Math.exp(-3.4*x*x)
      const height = .1 + envelope * (3.8 + 2.4*Math.cos(16*x) + 1.4*Math.sin(39*x) + 2*random())
      const level = r < .38 ? random() * 2 - 1 : (random() < .5 ? 1 : -1)
      plot(x*13, height*level, .07*random(), .34 + .72*Math.abs(level))
    } else if (r < .9) {
      const lane = Math.floor(random()*60)
      const z = (lane - 30) / 4.8
      const envelope = Math.exp(-2.65*t*t - .032*z*z)
      const y = Math.sin(t*11 + z*.6)*6.6 + Math.cos(t*23 - z*.52)*2.45
      plot(t*14, y*envelope, z, (.3 + random()*.73) * (lane % 10 ? .5 : 1.2))
    } else {
      const angle = tau*t
      const radius = 10.4 + Math.floor(random()*4)*.36
      plot(Math.cos(angle)*radius, Math.sin(angle)*radius, Math.cos(angle)*3, .21 + random()**8*.86)
    }
  }
}

// Return a tightly packed [x, y, z, brightness] attribute per particle.
export function sculpture(scene: number) {
  const random = sequence(789 + scene)
  const result = new Float32Array(count * 4)
  let offset = 0
  const plot: Plot = (x,y,z,energy) => {
    result[offset++] = x
    result[offset++] = y
    result[offset++] = z
    result[offset++] = energy
  }
  const build = [portrait, shield, book, waveform][scene]
  build(plot,random)
  if (offset !== result.length) throw new Error('Incomplete sculpture')
  return result
}
