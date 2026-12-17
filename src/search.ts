import { additionalCertificates, content } from './content.ts'
import type { Destination } from './content.ts'

type PortfolioRecord = {
  title: string
  text: string
  destination: Destination
  keywords?: string
}

const { person, now, skills: technicalSkills, work, experience, proof } = content
const records: PortfolioRecord[] = [
  { title: person.name, text: `${person.role} at ${person.company}, based in ${person.location}. ${content.hero.summary}`,
    destination: 'experience', keywords: 'who profile location based live job background summary about' },
  { title: 'Contact Anil', text: `${person.email} · ${person.phoneDisplay} · ${person.location}. Find my resume and social profiles in Contact.`,
    destination: 'contact', keywords: 'phone number call reach mail email hire contact resume cv linkedin github opportunities hiring' },
  ...now.notes.map(note => ({
    title: note.title, text: note.scope + '. ' + note.description + ' ' + note.outcome, destination: note.id,
    keywords: [note.keywords, ...note.tags].join(' '),
  })),
  ...work.projects.map(project => ({
    title: project.title, text: [project.description, project.outcome].filter(Boolean).join(' '),
    destination: project.id, keywords: project.tags.join(' ') + ' project',
  })),
  ...experience.roles.map(role => ({
    title: role.title, text: `${role.organization} · ${role.date}. ${role.description}`,
    destination: 'experience' as const, keywords: 'career experience role job',
  })),
  { title: 'Technical skills', text: technicalSkills.toolbox.map(group => group.title).join(' · '),
    destination: 'skills', keywords: 'toolbox stack AI ML tech technologies programming languages tools frameworks' },
  ...technicalSkills.toolbox.map(group => ({
    title: group.title, text: group.tools.join(' · '), destination: 'skills' as const,
    keywords: 'stack tech skills tools technologies frameworks' + (group.title.startsWith('Evaluation') ? ' LLM' : ''),
  })),
  ...proof.featured.map(item => ({
    title: item.title, text: item.issuer + ' · ' + item.kind,
    destination: 'proof' as const, keywords: 'certificate certifications credentials',
  })),
  ...proof.panels.map(panel => ({
    title: panel.title, text: panel.items.map(item => [item.label, item.detail].filter(Boolean).join(' · ')).join(' / '),
    destination: 'records' as const, keywords: 'records academic credentials college university',
  })),
  ...proof.events.map(event => ({
    title: event.title, text: event.description, destination: 'events' as const, keywords: 'events',
  })),
  ...additionalCertificates.map(item => ({
    title: item.label, text: proof.certificateHeading, destination: 'evidence' as const,
    keywords: 'certificate credentials',
  })),
]

const aliases: { [key: string]: string } = {
  certificates: 'certificate', certification: 'certifications', event: 'events', record: 'records', hackathons: 'hackathon',
  eval: 'evaluation', evals: 'evaluation', evaluations: 'evaluation', evaluating: 'evaluation',
  classifications: 'classification', deploys: 'deployment', poc: 'prototype',
  agents: 'agent', agentic: 'agent', projects: 'project', llms: 'llm', deploy: 'deployment',
  deployed: 'deployment', deployments: 'deployment', premises: 'prem', gpus: 'gpu', skills: 'skill',
  degrees: 'education', degree: 'education', studied: 'education', study: 'education',
  leads: 'lead', leadership: 'lead', led: 'lead', leading: 'lead', teams: 'team',
}
const ignored = new Set('is an in he at the of to on what does his and with for me anil kumar your you do can has work show'.split(' '))
function terms(text: string) {
  return new Set((text.toLowerCase().match(/[a-z0-9]+[+#]*/g) ?? [])
    .filter(word => (word.length > 1 || word === 'c') && !ignored.has(word))
    .map(word => Object.hasOwn(aliases, word) ? aliases[word] : word))
}

const index = records.map(record => ({
  record, title: terms(record.title), text: terms(record.text), keywords: terms(record.keywords ?? ''),
}))

// Rank exact terms in local records. Return the original evidence and its
// destination, without inventing an answer when the index has no match.
export function searchPortfolio(question: string) {
  const query = terms(question)
  return index.map(({ record, title, text, keywords }) => {
    let score = 0
    if (query.size && [...query].every(term => title.has(term))) score += 5
    for (const term of query) {
      if (title.has(term)) score += 5
      else if (keywords.has(term)) score += 3
      else if (text.has(term)) score++
    }
    return { record, score }
  }).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3).map(({ record }) => record)
}

// Only count documented terms in the job description. Do not infer the
// applicant's level, years of experience, or suitability from keyword overlap.
const skills = new Set([
  ...technicalSkills.toolbox.flatMap(group => [...group.tools]),
  ...work.projects.flatMap(project => project.tags),
  'Machine learning', 'SaaS', 'Audio classification', 'GRC', 'RLHF', 'Indic LLM', 'Sovereign AI', 'Counter-UAV',
  'LLM', 'RAG', 'Multi-agent', 'Compliance', 'Vector search', 'Retrieval', 'LangGraph',
  'On-prem', 'Agent', 'Mistral', 'ISO 9001', 'DPDP',
])
const normalize = (text: string) => ' ' + text.toLowerCase()
  .replace(/\b(agents|llms)\b/g, word => word.slice(0, -1))
  .replace(/\bagentic\b/g, 'agent')
  .replace(/\bon[ -]premises?\b/g, 'on-prem')
  .replace(/[^a-z0-9+#]+/g, ' ').trim() + ' '

export function matchRole(description: string) {
  const input = normalize(description)
  const hits = [...skills].filter(skill => input.includes(normalize(skill)))
  const matched = hits.filter(skill => !hits.some(other =>
    other !== skill && normalize(other).includes(normalize(skill))))
  const evidence = records.flatMap(record => {
    if (record.destination === 'contact' || record.title === person.name || record.title === 'Technical skills') return []
    const source = normalize([record.title, record.text, record.keywords].join(' '))
    const found = matched.filter(skill => source.includes(normalize(skill)))
    return found.length ? [{ ...record, found }] : []
  }).sort((a, b) => b.found.length - a.found.length)
  return { matched, evidence }
}
