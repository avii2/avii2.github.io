import test from 'node:test'
import assert from 'node:assert/strict'
import { content } from '../src/content.ts'
import { count, portraitSurface, sculpture } from '../src/scene/sculptures.ts'
import { stories, chapters, chapterAt } from '../src/scene/stories.ts'
import { searchPortfolio, matchRole } from '../src/search.ts'

test('each story links to real work and covers both sample outcomes', () => {
  const targets = new Set<string>(content.now.notes.map(note => note.id))
  assert.deepEqual(stories.map(story => story.name), ['ComplyNinjaz', 'Bilingual RAG', 'AURIS'])
  for (const story of stories) {
    assert.ok(targets.has(story.target))
    assert.equal(story.stages.length, 3)
    assert.notEqual(story.examples[0].result, story.examples[1].result)
  }
})

test('native scrolling selects the nearest chapter within bounds', () => {
  assert.deepEqual([-10, 49, 51, 165, 260, 700].map(value => chapterAt(value, 100)), [0,0,1,2,3,3])
})

test('all particle buffers have the same finite dimensions for morphing', () => {
  for (const i of chapters.keys()) {
    const data = sculpture(i)
    assert.equal(data.length, count*4)
    assert.ok(data.every(Number.isFinite))
  }
})

test('typed questions retrieve evidence from the portfolio, including project links', () => {
  for (const [query, destination] of [
    ['Tell me about MasterPlay', 'masterplay'],
    ['Can he deploy LLMs on-prem?', 'bilingual-rag'],
    ['Who is Anil Kumar?', 'experience'],
    ['How can I reach Anil?', 'contact'],
    ['Show his federated learning projects', 'federated-ids'],
    ['C++ and SQL', 'skills'],
    ['Where did he study?', 'records'],
    ['academic records', 'records'],
    ['CDSCO hackathon', 'events'],
    ['Meta Hacker Cup', 'evidence'],
    ['Graph RAG', 'graph-rag'],
    ['LangGraph', 'complyninjaz'],
    ['AURIS', 'auris'],
    ['Sovereign Indic LLM', 'bilingual-rag'],
    ['Counter-UAV systems', 'auris'],
    ['RLHF', 'complyninjaz'],
    ['Drone audio classification', 'auris'],
    ['Who leads ComplyNinjaz?', 'complyninjaz'],
    ['Pune', 'experience'],
    ['phone number', 'contact'],
    ['AI ML skills', 'skills'],
    ['pgvector', 'skills'],
    ['Research Companion', 'research-companion'],
    ['LLM evals', 'skills'],
    ['DataCamp certification', 'proof'],
  ]) {
    assert.equal(searchPortfolio(query)[0]?.destination, destination, query)
  }
  assert.deepEqual(searchPortfolio('  '), [])
  assert.deepEqual(searchPortfolio('unlisted-topic'), [])
  assert.equal(searchPortfolio('MasterPlay')[0].text.includes(content.work.projects[1].description), true)
})

test('role matching distinguishes C, C++ and C# and uses whole terms', () => {
  assert.deepEqual(matchRole('Rust C# Django storage').matched, [])
  assert.deepEqual(matchRole('C++').matched, ['C++'])
  const result = matchRole('Multi-agent systems with LangGraph and RAG')
  assert.equal(result.evidence[0].title, 'ComplyNinjaz')
  assert.ok(result.matched.includes('LangGraph'))
  assert.ok(result.matched.includes('RAG'))
})

test('portrait depth mesh has valid triangles and normalized lighting vectors', () => {
  const { data, indices } = portraitSurface()
  assert.ok(data.length > 0 && data.length % 6 === 0)
  assert.ok(indices.length > 0 && indices.length % 3 === 0)
  assert.ok(data.every(Number.isFinite))
  assert.ok(indices.every(index => index < data.length / 6))
  for (let i = 3; i < data.length; i += 6) {
    const length = Math.hypot(data[i], data[i + 1], data[i + 2])
    assert.ok(Math.abs(1 - length) < 1e-6)
  }
})

test('the three featured credentials are distinct documents in the full archive', () => {
  const { featured, certificates } = content.proof
  assert.equal(new Set(featured.map(item => item.href)).size, 3)
  for (const item of featured) {
    assert.ok(certificates.some(record => record.href === item.href), item.title)
    assert.equal(searchPortfolio(item.title)[0].title, item.title)
  }
})

test('the toolbox and role comparison cover the skills listed on the new resume', () => {
  const skills = new Set<string>(content.skills.toolbox.flatMap(group => group.tools))
  for (const skill of [
    'Python', 'C++', 'SQL', 'C', 'RAG', 'Prompt Engineering', 'LLM Pipelines', 'Hugging Face Transformers',
    'Agentic AI', 'Multi-Agent Systems', 'Agent Orchestration', 'LLM Evaluation', 'Agent Observability', 'Guardrails',
    'Tool Calling', 'Function Calling', 'Agent Memory', 'FastAPI', 'Docker', 'Git', 'Linux', 'PostgreSQL', 'FAISS',
    'Vector Databases', 'Hybrid Search', 'Reranking', 'pgvector',
  ]) {
    assert.ok(skills.has(skill), skill)
    assert.ok(matchRole(skill).matched.includes(skill), skill)
  }
  assert.ok(searchPortfolio('phone')[0].text.includes(content.person.phoneDisplay))
})

test('public case studies, demos, agent replies and metadata omit deployment specifics', async () => {
  const { renderHead, renderAgentSummary } = await import('../src/metadata.ts')
  const profile = JSON.parse(renderHead(content).match(/<script type="application\/ld\+json">(.+)<\/script>/u)![1])
  const summary = renderAgentSummary(content).split('## Skills')[0]
  const publicCopy = JSON.stringify([content.now.notes, stories, content.experience.roles[0],
    content.console.replays, profile.hasPart, summary, searchPortfolio('sovereign AI')])
  assert.doesNotMatch(publicCopy, /BGE-M3|Sarvam-30B|DGX Spark|150 m\b|MFCC|FFT|MLP classifier|deployment note/i)
  assert.ok(content.now.notes.every(note => !/\b(I|my|we|our)\b/i.test(note.description)))
  assert.match(publicCopy, /ISO 9001 and DPDP/)
  assert.match(publicCopy, /counter-UAV/i)
})
