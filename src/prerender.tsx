import { readFile, writeFile, rm } from 'node:fs/promises'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'
import { content } from './content.ts'
import { discoveryFiles } from './metadata.ts'

const output = new URL('../dist/', import.meta.url)
const page = new URL('index.html', output)
const html = await readFile(page, 'utf8')

if (!html.includes('<!--portfolio-app-->')) throw new Error('Prerender marker missing from dist/index.html.')
await Promise.all([
  writeFile(page, html.replace('<!--portfolio-app-->', () => renderToString(<App />))),
  ...discoveryFiles(content).map(file => writeFile(new URL(file.path, output), file.body)),
])
await rm(new URL('./', import.meta.url), { recursive: true })
