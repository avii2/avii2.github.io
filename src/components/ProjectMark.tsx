import type { Project } from '../content.ts'

// A small line study for each project, using the same contours as the 3D scenes.
const contours = {
  'graph-rag': 'M0-18 17-9V9L0 18-17 9V-9Z M-17-9 0 0 17-9 M0 0V18',
  masterplay: 'M-13-17 17 0-13 17Z',
  'federated-ids': 'M0-19 16-13V-2Q16 10 0 19Q-16 10-16-2V-13Z',
  'rag-platform': 'M-17 0 0-8 17 0 0 8Z',
  'research-companion': 'M-13-12H13V12H-13Z',
  'interview-coach': 'M-13-9Q-13-12-10-12H10Q13-12 13-9V5Q13 8 10 8H-3L-10 14V8Q-13 8-13 5Z',
  homeobuddy: 'M-5-17H5V-5H17V5H5V17H-5V5H-17V-5H-5Z',
  'stock-prediction': 'M-18 7-11 0-4 5 5-6 10-1 18-9',
  'security-guide': 'M0-18A18 18 0 1 1 0 18A18 18 0 1 1 0-18Z',
} satisfies Record<Project['id'], string>

export default function ProjectMark({ id }: { id: Project['id'] }) {
  return <svg aria-hidden="true" className="project-mark" viewBox="-22 -22 44 44" fill="none" stroke="currentColor" strokeLinejoin="round">
    {Array.from({ length: 5 }, (_, i) => {
      const layer = i - 2
      const transform = id === 'rag-platform' || id === 'stock-prediction' ? `translate(0 ${layer * 5})`
        : id === 'research-companion' || id === 'interview-coach' ? `translate(${layer * 2.6} ${layer * 2.6})`
        : `scale(${1 - i * .17})`
      return <path key={i} d={contours[id]} transform={transform} opacity={1 - i * .13} vectorEffect="non-scaling-stroke" />
    })}
  </svg>
}
