import { content, type Destination } from '../content.ts'

type Example = {
  label: string
  input: string
  evidence: string
  decision: string
  result: string
}

const [compliance, retrieval, acoustic] = content.now.notes
export const stories = [
  {
    name: compliance.title,
    title: 'Multi-agent SaaS for enterprise GRC.',
    context: 'ComplyNinjaz  /  Product lead',
    summary: 'I lead a four-person team building ComplyNinjaz for enterprises with dedicated GRC teams. We work closely with our own GRC specialists to decide which tasks AI agents can automate and which need human review.',
    figure: compliance.figure, result: 'of in-scope ISO 9001 and DPDP tasks automated',
    tools: compliance.tags,
    link: compliance.link, demoLabel: 'Illustrative example', target: compliance.id,
    stages: ['Task', 'Evidence retrieval', 'Human review'],
    examples: [
      { label: 'Record found', input: 'Find the most recent review of the quality manual.',
        evidence: 'A sample approval log lists a review date and the responsible team.',
        decision: 'Attach the approval record and draft a response for the reviewer.',
        result: 'Ready for review' },
      { label: 'Missing evidence', input: 'Find evidence of the most recent staff training session.',
        evidence: 'The sample folder has a training plan, but no attendance record.',
        decision: 'Flag the missing record for a person to check. A plan alone cannot show that the session took place.',
        result: 'Evidence needed' },
    ],
  },
  {
    name: retrieval.title,
    title: 'Your own sovereign AI assistant.',
    context: 'Bilingual RAG  /  On-prem deployment',
    summary: 'I deployed a Hindi–English assistant that runs an Indic LLM on private infrastructure. Ask a question in either language and it answers from your own documents, with citations.',
    figure: retrieval.figure, result: 'correct refusal rate in a 500-query evaluation',
    tools: retrieval.tags,
    demoLabel: 'Illustrative example', target: retrieval.id,
    stages: ['Question', 'Sample document', 'Assistant response'],
    examples: [
      { label: 'Supported question', input: 'पुस्तकालय कब खुलता है? · When does the library open?',
        evidence: 'The sample library guide lists opening hours from 9 am to 6 pm on weekdays.',
        decision: 'पुस्तकालय सोमवार से शुक्रवार सुबह 9 बजे खुलता है। · The library opens at 9 am on weekdays. [Library guide]',
        result: 'Cited answer' },
      { label: 'No source', input: 'क्या रविवार को पुस्तकालय खुला है? · Is the library open on Sundays?',
        evidence: 'The sample guide only lists weekday hours.',
        decision: 'गाइड में रविवार के समय की जानकारी नहीं है। · The guide does not specify Sunday hours.',
        result: 'Refused' },
    ],
  },
  {
    name: acoustic.title,
    title: 'Counter-UAV systems.',
    context: 'AURIS  /  Applied machine learning',
    summary: 'I took an open brief on the drone industry from market research to a working prototype. After comparing several options, I built AURIS to distinguish drone sounds from background noise.',
    figure: acoustic.figure, result: 'F1 score with alert latency under 500 ms',
    tools: acoustic.tags,
    demoLabel: 'Proof of concept · Evaluation', target: acoustic.id,
    stages: ['Test question', 'Measured result', 'Interpretation'],
    examples: [
      { label: 'Quality', input: 'How well does the classifier balance missed cases against false positives?',
        evidence: 'The prototype achieved an F1 score of 0.85.',
        decision: 'F1 combines precision and recall. The score alone doesn’t tell us which type of error was more common.',
        result: 'F1 score · 0.85' },
      { label: 'Latency', input: 'Did the prototype meet the half-second time budget?',
        evidence: 'Alert latency was below 500 ms in the proof of concept.',
        decision: 'The prototype met the timing goal in these tests. A production release would also need latency measurements under sustained load.',
        result: 'Within the test budget' },
    ],
  },
] as const satisfies readonly {
  name: string; title: string; context: string; summary: string; figure: string; result: string
  tools: readonly string[]; link?: typeof content.person.product; demoLabel: string; target: Destination; stages: readonly string[]
  examples: readonly Example[]
}[]

export const chapters = ['Overview', ...stories.map(s => s.name)]
export const artwork = ['Particle portrait', 'Shield and check mark', 'Open book and globe', 'Three-dimensional acoustic waveform']

export function chapterAt(distance: number, stride: number) {
  return Math.min(stories.length, Math.max(0, Math.round(distance / stride)))
}
