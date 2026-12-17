import { readFile, access } from 'node:fs/promises'
import { createServer } from 'node:http'
import { resolve, extname, sep } from 'node:path'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { before, after, test } from 'node:test'
import axe from 'axe-core'
import { chromium } from 'playwright'

const dist = resolve('dist')
const types = {
  '.xml': 'application/xml', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg', '.pdf': 'application/pdf',
}
let server
let browser
let origin

before(async () => {
  await access(resolve(dist, 'index.html'))
  server = createServer(async (request, response) => {
    try {
      const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
      const file = resolve(dist, path === '/' ? 'index.html' : `.${path}`)
      if (!file.startsWith(dist + sep)) throw new Error('Outside build directory')
      const data = await readFile(file)
      response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(data)
    } catch {
      response.writeHead(404).end()
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  origin = `http://127.0.0.1:${server.address().port}`
  const executablePath = process.env.PORTFOLIO_CHROME
  browser = await chromium.launch(executablePath ? { executablePath } : undefined)
})

after(async () => {
  await browser?.close()
  if (server?.listening) await new Promise((done) => server.close(done))
})

test('plays the initial trace, supports rapid switching, and restores a filtered destination', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(origin)
  const ask = page.getByRole('button', { name: 'Ask my agent' })
  await ask.click()
  const agent = page.getByRole('region', { name: 'Ask about Anil' })
  await agent.getByText('Running', { exact: true }).waitFor()
  await agent.getByText('Done in 2.2 s', { exact: true }).waitFor()
  assert.equal(await agent.locator('[data-complete="true"]').count(), 3)
  if (process.env.PORTFOLIO_SCREENSHOT) await page.screenshot({ path: process.env.PORTFOLIO_SCREENSHOT })

  await page.keyboard.press('Escape')
  await page.waitForFunction(() => document.activeElement?.classList.contains('button-secondary'))
  await page.getByRole('button', { name: 'Machine learning' }).click()
  assert.equal(await page.locator('#project-grid article').count(), 1)
  await ask.click()
  await agent.getByRole('button', { name: 'Can he deploy LLMs on-prem?' }).click()
  await agent.getByRole('button', { name: 'Show me his RAG work' }).click()
  await agent.getByRole('link', { name: 'See the Graph RAG engine' }).click()
  await page.waitForFunction(() => document.activeElement?.id === 'graph-rag')
  assert.match(page.url(), /#graph-rag$/u)
  assert.ok(await page.locator('#graph-rag details').evaluate(element => element.open))
  assert.equal(await page.locator('#project-grid article').count(), 9)
  await page.getByRole('link', { name: 'Back to top' }).click()
  await page.waitForURL('**/#top')
  await page.waitForFunction(() => window.scrollY <= 1)
  assert.deepEqual(errors, [])
  await context.close()
})

test('fresh visits start dark, even with a light system theme and an old preference', async () => {
  const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce' })
  await context.addInitScript(() => localStorage.setItem('portfolio-theme', 'light'))
  const page = await context.newPage()
  const theme = page.locator('meta[name="theme-color"]')
  await page.goto(origin)
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  assert.equal(await theme.getAttribute('content'), '#090a0c')
  await page.getByRole('button', { name: 'Use light theme' }).click()
  assert.equal(await theme.getAttribute('content'), '#faf9f7')
  const fresh = await context.newPage()
  await fresh.goto(origin)
  assert.equal(await fresh.locator('html').getAttribute('data-theme'), 'dark')
  await context.close()
})

test('mobile keyboard navigation, theme persistence, reduced motion, and email copy', async () => {
  const context = await browser.newContext({
    viewport: { width: 360, height: 800 }, reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await context.newPage()
  await page.goto(origin)
  const ask = page.getByRole('button', { name: 'Ask my agent' })
  await ask.click()
  const agent = page.getByRole('region', { name: 'Ask about Anil' })
  await agent.getByText('Done in 2.2 s', { exact: true }).waitFor()
  const replayAnswers = [
    ['Can he deploy LLMs on-prem?', /private infrastructure.*Indic LLM.*500-query evaluation/u],
    ['Show me his RAG work', /Graph RAG engine separates entity lookups from thematic questions/u],
    ['What ML work has he done?', /AURIS.*0.85/u],
    ['How strong are his fundamentals?', /ranked AIR 2/u],
  ]
  for (const [question, answer] of replayAnswers) {
    await agent.getByRole('button', { name: question }).click()
    await agent.getByText('Done in 2.2 s', { exact: true }).waitFor()
    await agent.locator('.answer-text > p:not(.text-sizer)').getByText(answer).waitFor()
    assert.equal(await agent.locator('[data-complete="true"]').count(), 3)
  }
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360)
  if (process.env.PORTFOLIO_MOBILE_SCREENSHOT) {
    await page.evaluate(() => scrollTo(0, 0))
    await page.screenshot({ path: process.env.PORTFOLIO_MOBILE_SCREENSHOT, fullPage: true })
  }

  const menu = page.getByRole('button', { name: 'Open menu' })
  await menu.focus()
  await page.keyboard.press('Enter')
  await page.getByRole('navigation').getByRole('link', { name: 'Contact' }).waitFor()
  assert.equal(await page.locator('nav a[href="#approach"]').count(), 0)
  assert.equal(await page.getByRole('navigation').getByRole('link', { name: 'Work' })
    .evaluate((element) => element === document.activeElement), true)
  await page.keyboard.press('Escape')
  assert.equal(await menu.getAttribute('aria-expanded'), 'false')
  assert.equal(await menu.evaluate((element) => element === document.activeElement), true)
  await menu.click()
  await page.getByRole('navigation').getByRole('link', { name: 'Contact' }).click()
  await page.waitForURL('**/#contact')

  await page.getByRole('button', { name: 'Copy email' }).click()
  await page.getByRole('button', { name: 'Email copied' }).waitFor()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'anilkumar.iitism@gmail.com')
  await page.getByRole('button', { name: 'Use light theme' }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Use dark theme' }).waitFor()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
  await context.close()
})

test('analyzes both themes against the automated WCAG AA rules', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(origin)
  await page.addScriptTag({ content: axe.source })

  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await page.getByRole('button', { name: 'Use light theme' }).click()
    const { violations } = await page.evaluate(() => window.axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    }))
    assert.deepEqual(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })), [], theme)
  }
  await context.close()
})

test('keeps the identity, chapter controls and actions inside each viewport', async () => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(origin)

  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    for (const element of await page.locator('.hero h1, .chapters > button, .hero-actions').all()) {
      const box = await element.boundingBox()
      assert.ok(box && box.x >= 0 && box.x + box.width <= width, 'Clipped at ' + width)
    }
    const name = await page.locator('.hero h1').boundingBox()
    const model = await page.locator('.artwork').boundingBox()
    assert.ok(name.y + name.height <= model.y || name.x + name.width <= model.x + .1 * model.width)
  }
  await context.close()
})

test('serves discoverable portfolio content and required files without JavaScript', async () => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto(origin)
  await page.getByRole('heading', { name: 'Knowledge Graph RAG Engine' }).waitFor()
  const navigation = page.getByRole('navigation', { name: 'Main navigation' })
  const backToTop = navigation.getByRole('link', { name: 'Back to top' })
  assert.equal(await backToTop.getAttribute('href'), '#top')
  assert.equal(await navigation.getByRole('link', { name: 'Work', exact: true }).count(), 1)
  assert.equal(await navigation.getByRole('link', { name: 'Approach' }).count(), 0)
  await page.locator('#now').getByText(/60% of the ISO 9001 and DPDP tasks in scope/u).waitFor()
  assert.equal(await page.locator('#now article').count(), 3)
  assert.equal(await page.locator('#now').getByText('Solution', {exact: true}).count(), 3)
  assert.equal(await page.locator('.intro strong').innerText(), 'Governance, Risk, and Compliance (GRC)')
  assert.equal(await page.locator('.hero-summary a').getAttribute('href'), 'https://www.complyninjaz.com/')
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://avii2.github.io/')
  assert.match(await page.locator('#auris').innerText(), /F1 score of 0.85/)
  assert.match(await page.locator('#skills').innerText(), /Agent Observability/)
  assert.match(await page.locator('#skills').innerText(), /pgvector/)
  assert.equal(await navigation.getByRole('link', { name: 'Skills' }).getAttribute('href'), '#skills')
  assert.equal(await page.locator('#federated-ids a').getAttribute('href'), 'https://github.com/avii2/CFL-With-Hyperledger-Fabric-BlockChain')
  assert.equal(await page.locator('#research-companion a').getAttribute('href'), 'https://github.com/avii2/Research-Companion')
  await page.locator('#masterplay summary').click()
  await page.locator('#masterplay').getByText(/55%.*28%/u).waitFor()
  await page.locator('#experience').getByText('Mar 2026–now', { exact: true }).waitFor()
  await page.locator('#records').getByText('TCS CodeVita Season 12', { exact: true }).waitFor()
  assert.equal(await page.locator('#proof a:visible').count(), 18)
  assert.equal(await page.locator('#events article:visible').count(), 6)
  assert.equal(await page.locator('#contact a[href^="tel:"]').getAttribute('href'), 'tel:+919289591406')
  const portrait = page.getByRole('img', { name: 'Anil Kumar', exact: true })
  const portraitSrc = await portrait.evaluate(async (img) => {
    await img.decode()
    return img.currentSrc
  })
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
  assert.equal(new URL(portraitSrc).pathname, new URL(schema.mainEntity.image).pathname)
  const resumeLinks = page.getByRole('link', { name: 'Resume', exact: true })
  assert.equal(await resumeLinks.count(), 2)
  const resumePath = '/Anil-Kumar-AI-ML-Engineer.pdf'
  for (const link of await resumeLinks.all()) {
    assert.equal(await link.getAttribute('href'), resumePath)
    assert.notEqual(await link.getAttribute('download'), null)
  }
  const pdf = await page.request.get(origin + resumePath)
  assert.equal((await pdf.body()).subarray(0, 5).toString(), '%PDF-')
  const fallback = await page.request.get(`${origin}/media/portrait.webp`)
  assert.equal((await fallback.body()).subarray(8, 12).toString(), 'WEBP')
  const image = await page.request.get(`${origin}/media/og-anil.jpg`)
  assert.equal((await image.body()).readUInt16BE(0), 0xffd8)
  const summary = await page.request.get(`${origin}/llms.txt`)
  const summaryText = await summary.text()
  assert.match(summaryText, /^# Anil Kumar/u)
  assert.match(summaryText, /\[Resume PDF\]/u)
  const robots = await page.request.get(`${origin}/robots.txt`)
  const rules = await robots.text()
  assert.match(rules, /^User-agent: \*/u)
  assert.ok(rules.includes('https://avii2.github.io/sitemap.xml'))
  const sitemap = await page.request.get(origin + '/sitemap.xml')
  assert.ok((await sitemap.text()).includes('<loc>https://avii2.github.io/</loc>'))
  const mediaLinks = await page.locator(':is(#proof, #records, #events) a[href^="/media/"]').evaluateAll((links) =>
    [...new Set(links.map((link) => link.getAttribute('href')))])
  for (const href of mediaLinks) assert.equal((await page.request.get(origin + href)).status(), 200, href)

  const projectLinks = await page.getByRole('region', { name: 'Project index' })
    .locator('a[href^="/media/projects/"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')))
  assert.equal(projectLinks.length, 3)
  for (const href of projectLinks) {
    const asset = await page.request.get(origin + href)
    assert.equal(asset.status(), 200, href)
    assert.equal(asset.headers()['content-type'], 'image/webp')
  }
  await context.close()
})

test('rotates and pauses the particle scenes and offers the official website only for ComplyNinjaz', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto(origin)
  const canvas = page.locator('.sculpture[data-ready="true"] canvas')
  const pixels = () => canvas.screenshot()
  await page.getByRole('button', { name: 'Play animation' }).waitFor()
  const start = await pixels()
  const frame = () => canvas.evaluate(el => {
    const gl = el.getContext('webgl2')
    return gl.getUniform(gl.getParameter(gl.CURRENT_PROGRAM), gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM), 'daylight'))
  })
  assert.equal(await frame(), false)
  await page.getByRole('button', { name: 'Use light theme' }).click()
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  assert.equal(await frame(), true)
  await page.getByRole('button', { name: 'Use dark theme' }).click()
  await canvas.press('ArrowRight')
  assert.notDeepEqual(await pixels(), start)
  await page.getByRole('button', { name: 'Play animation' }).click()
  await page.getByRole('button', { name: 'Pause animation' }).click()
  await page.getByRole('button', { name: 'Explore work' }).click()
  await page.locator('.impact').getByText('60%', { exact: true }).waitFor()
  const actions = page.locator('.hero-actions')
  const website = actions.getByRole('link', { name: 'Visit ComplyNinjaz' })
  assert.equal(await website.getAttribute('href'), 'https://www.complyninjaz.com/')
  assert.equal(await website.getAttribute('target'), '_blank')
  assert.match(await website.getAttribute('rel'), /noopener/)
  assert.deepEqual(await actions.getByRole('button').allTextContents(), ['Ask my agent'])
  for (const width of [320, 390, 850, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    const buttons = await actions.locator('.button').evaluateAll(items => items.map(el => el.offsetTop))
    assert.equal(buttons[0], buttons[1], 'Wrapped project actions at ' + width)
  }
  for (const metric of ['90%', '0.85']) {
    await page.getByRole('button', { name: 'Next chapter' }).click()
    await page.locator('.impact').getByText(metric, { exact: true }).waitFor()
    assert.equal(await actions.getByRole('link').count(), 0)
    assert.deepEqual(await actions.getByRole('button').allTextContents(), ['Ask my agent'])
  }
  await actions.getByRole('button', { name: 'Ask my agent' }).click()
  await page.getByRole('dialog', { name: 'Portfolio agent' }).waitFor()
  await page.close()
})

test('scrolling the stage changes chapters and returning home restores the overview', async () => {
  const page = await browser.newPage({ viewport: {width: 1366, height: 768} })
  await page.goto(origin)
  await page.evaluate(() => window.scrollBy({top: innerHeight * 1.28, behavior: 'instant'}))
  await page.locator('.impact').getByText('90%', { exact: true }).waitFor()
  await page.getByRole('link', { name: 'Back to top' }).click()
  await page.locator('.hero h1').waitFor()
  await page.close()
})

test('searches portfolio records and restores filtered projects via the agent', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
  await page.goto(origin)
  await page.getByRole('button', { name: 'Machine learning' }).click()
  await page.getByRole('button', { name: 'Ask my agent' }).click()
  const search = page.getByRole('searchbox')
  await search.fill('unknownsubject')
  await page.getByText(/No match in my portfolio/u).waitFor()
  await search.fill('FastAPI')
  await page.getByRole('dialog').getByRole('link', { name: /RAG Chatbot Platform/u }).click()
  await page.waitForFunction(() => document.activeElement?.id === 'rag-platform')
  assert.match(page.url(), /#rag-platform$/u)
  await page.close()
})

test('a recruiter can find project evidence from a role description', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto(origin)
  await page.getByRole('button', { name: 'Ask my agent' }).click()
  await page.getByRole('button', { name: 'Match a role' }).click()
  await page.getByRole('textbox').fill('Looking for a Python engineer with LangGraph and compliance experience')
  const dialog = page.getByRole('dialog')
  await dialog.locator('.tag-list').getByText('LangGraph', { exact: true }).waitFor()
  assert.match(await dialog.locator('a[href="#complyninjaz"] .matched-terms').innerText(), /LangGraph/)
  await dialog.getByRole('link', { name: /^ComplyNinjaz/ }).click()
  await page.waitForURL('**/#complyninjaz')
  await page.close()
})

test('skills opens role matching directly and case studies have interactive examples', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
  await page.goto(origin + '/#skills')
  const compare = page.getByRole('button', { name: 'Compare a role' })
  await compare.click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').fill('Python, FastAPI and Ollama')
  await dialog.getByRole('link', { name: /^RAG Chatbot Platform/ }).waitFor()
  await page.keyboard.press('Escape')
  assert.ok(await compare.evaluate(el => el === document.activeElement))
  for (const [id, option, result] of [
    ['complyninjaz', 'Missing evidence', 'Evidence needed'],
    ['bilingual-rag', 'No source', 'Refused'],
    ['auris', 'Latency', 'Within the test budget'],
  ]) {
    const open = page.locator('#' + id).getByRole('button')
    await open.click()
    await dialog.getByRole('button', { name: option }).click()
    await dialog.getByText(result, { exact: true }).waitFor()
    await dialog.getByRole('button', { name: 'Back to case study' }).click()
    assert.ok(await open.evaluate(el => el === document.activeElement))
  }
  await page.close()
})

test('mobile without WebGL keeps the project artwork and chapter actions', async () => {
  const page = await browser.newPage({ viewport: {width: 390, height: 844} })
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : getContext.call(this, type, ...args)
    }
  })
  await page.goto(origin)
  await page.getByRole('button', { name: 'Use light theme' }).click()
  const lightFallback = await page.locator('.sculpture').evaluate(node => getComputedStyle(node).backgroundImage)
  assert.ok(lightFallback.includes('/media/portrait-light.webp'))
  assert.equal((await page.request.get(origin + '/media/portrait-light.webp')).status(), 200)
  for (const [index, file] of ['shield', 'book', 'auris'].entries()) {
    await page.locator('.chapters > button').nth(index + 1).click()
    const bg = await page.locator('.sculpture').evaluate(node => getComputedStyle(node).backgroundImage)
    assert.ok(bg.includes('/media/' + file + '.webp'))
    assert.equal((await page.request.get(origin + '/media/' + file + '.webp')).status(), 200)
    const actions = page.locator('.hero-actions')
    assert.equal(await actions.getByRole('link').count(), index === 0 ? 1 : 0)
    assert.deepEqual(await actions.getByRole('button').allTextContents(), ['Ask my agent'])
    assert.ok(await actions.evaluate(el => el.scrollWidth <= el.clientWidth))
  }
  await page.close()
})

test('the shield logo links home and the skills section follows work directly', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto(origin)
  assert.equal(await page.locator('h1').textContent(), 'Anil Kumar')
  assert.equal(await page.locator('#approach, .stack, .method, .brand svg').count(), 0)
  assert.equal(await page.locator('#work + #skills h2').innerText(), 'Technical skills')
  assert.doesNotMatch(await (await page.request.get(origin + '/llms.txt')).text(), /Engineering approach|Define the outcome/i)
  const logo = page.locator('.brand img')
  const icon = await page.locator('link[rel="icon"]').getAttribute('href')
  assert.equal(icon, '/media/shield-logo-64.png')
  assert.equal(await logo.getAttribute('src'), '/media/shield-logo-180.png')
  assert.equal(await logo.evaluate(img => getComputedStyle(img).borderRadius), '0px')
  assert.equal(await page.locator('link[rel="apple-touch-icon"]').getAttribute('href'), await logo.getAttribute('src'))
  for (const [url, size] of [[icon, 64], [await logo.getAttribute('src'), 180]]) {
    const pixels = await page.evaluate(async src => {
      const image = new Image()
      image.src = src
      await image.decode()
      const context = document.createElement('canvas').getContext('2d')
      context.drawImage(image, 0, 0, 64, 64)
      return [image.naturalWidth, context.getImageData(0, 0, 1, 1).data[3], context.getImageData(53, 8, 1, 1).data[3]]
    }, url)
    assert.equal(pixels[0], size)
    assert.equal(pixels[1], 0, 'the corner should be transparent')
    assert.ok(pixels[2] >= 250, 'the upper-right arrow should be visible')
  }
  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 850 })
    await page.goto(origin + '/#skills')
    await page.locator('.brand').click()
    await page.waitForURL('**/#top')
    assert.ok(await logo.isVisible())
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  }
  await page.close()
})

test('certifications, records and events are directly reachable on desktop and mobile', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto(origin)
  const nav = page.getByRole('navigation')
  for (const width of [1440, 849, 360]) {
    await page.setViewportSize({ width, height: 800 })
    for (const [label, id] of [['Certifications', 'proof'], ['Records', 'records'], ['Events', 'events']]) {
      const menu = nav.getByRole('button', { name: 'Open menu' })
      if (await menu.isVisible()) await menu.click()
      const link = nav.getByRole('link', { name: label, exact: true })
      await link.click()
      await page.waitForURL('**/#' + id)
      await nav.locator(`a[href="#${id}"][aria-current="location"]`).waitFor({ state: 'attached' })
      const heading = await page.locator('#' + id).getByRole('heading', { name: label, exact: true }).boundingBox()
      assert.ok(heading && heading.y >= (await nav.boundingBox()).height && heading.y < 300, label)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    }
  }
  assert.equal(await page.locator('#events article:visible').count(), 6)
  assert.equal(await page.locator('#records a', { hasText: 'AIR 2' }).getAttribute('href'), '/media/evidence/srmc.webp')
  await page.close()
})

test('credential viewer follows the original documents, wraps with keys and returns focus', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 360, height: 800 } })
  await page.goto(origin + '/#proof')
  const thumbnails = page.locator('.gallery a')
  await thumbnails.first().focus()
  await page.keyboard.press('Enter')
  const viewer = page.getByRole('dialog', { name: 'Certificate viewer' })
  await viewer.waitFor()
  for (const [key, index] of [['', 0], ['ArrowLeft', 2], ['ArrowRight', 0], ['ArrowRight', 1]]) {
    if (key) await page.keyboard.press(key)
    const preview = thumbnails.nth(index)
    assert.equal(await viewer.getByRole('heading').innerText(), await preview.locator('h3').innerText())
    assert.equal(await viewer.getByRole('link').getAttribute('href'), await preview.getAttribute('href'))
    assert.equal(await viewer.locator('img').getAttribute('src'), await preview.getAttribute('href'))
    await viewer.locator('img').evaluate(image => image.decode())
    assert.ok(await viewer.evaluate(element => element.scrollWidth <= element.clientWidth))
  }
  await viewer.getByRole('button', { name: 'Previous certificate' }).click()
  await viewer.getByRole('heading', { name: 'AI Engineer for Data Scientists Associate' }).waitFor()
  await page.keyboard.press('Escape')
  await viewer.waitFor({ state: 'detached' })
  assert.ok(await thumbnails.first().evaluate(element => document.activeElement === element))
  const documents = await page.locator('#proof a:visible').evaluateAll(links => links.map(link => link.href))
  assert.equal(documents.length, 18)
  assert.equal(new Set(documents).size, 18)
  const archive = page.locator('.certificate-list a')
  await archive.first().click()
  await viewer.waitFor()
  for (let i = 0; i < await archive.count(); i++) {
    assert.equal(await viewer.getByRole('heading').innerText(), await archive.nth(i).innerText())
    assert.equal(await viewer.getByRole('link').getAttribute('href'), await archive.nth(i).getAttribute('href'))
    await viewer.locator('img').evaluate(image => image.decode())
    await page.keyboard.press('ArrowRight')
  }
  await page.keyboard.press('Escape')
  assert.ok(await archive.first().evaluate(el => el === document.activeElement))
  const hackathon = page.locator('.event-grid article').filter({ hasText: 'CDSCO–IndiaAI' })
  const illustration = hackathon.getByRole('img', { name: /IndiaAI hackathon/ })
  await illustration.scrollIntoViewIfNeeded()
  await illustration.evaluate(image => image.decode())
  assert.equal(await hackathon.getByRole('link', { name: /View hackathon details/ }).getAttribute('href'),
    'https://indiaai.gov.in/article/cdsco-indiaai-health-innovation-acceleration-hackathon')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360)
  await page.close()
})

test('case studies, the project index and the full skills list fit small and large screens', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto(origin + '/#masterplay')
  await page.locator('#masterplay details[open]').waitFor()
  await page.waitForFunction(() => document.querySelector('#masterplay').getBoundingClientRect().top < innerHeight)
  await page.evaluate(() => {
    document.querySelectorAll('.project-row details, .more-builds').forEach(item => { item.open = true })
  })
  for (const width of [320, 360, 390, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 830 })
    await page.evaluate(() => document.fonts.ready)
    const clipped = await page.locator('.case-row, .project-row, .case-metric, .toolbox dd, .hero-actions, .chapters, .phone-link').evaluateAll(nodes =>
      nodes.filter(node => node.scrollWidth > node.clientWidth + 2 || node.getBoundingClientRect().right > innerWidth + 1)
        .map(node => node.id || node.className))
    assert.deepEqual(clipped, [], 'Clipped at ' + width)
  }
  await page.close()
})

test('featured stories describe the product scope and keep technical tags visible', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: {width: 360, height: 800} })
  await page.goto(origin)
  for (const [index, title] of ['Multi-agent SaaS for enterprise GRC.', 'Your own sovereign AI assistant.', 'Counter-UAV systems.'].entries()) {
    await page.locator('.chapters > button').nth(index + 1).click()
    await page.getByRole('heading', { name: title, exact: true }).waitFor()
    if (index === 0) {
      const summary = await page.locator('.case-copy .hero-summary').innerText()
      assert.match(summary, /enterprises with dedicated GRC teams/)
      assert.match(summary, /our own GRC specialists/)
      assert.match(await page.locator('#complyninjaz').innerText(), /in-house GRC teams/)
      assert.deepEqual(await page.locator('.story-tools span').allTextContents(),
        ['LangGraph', 'RAG', 'Multi-agent systems', 'Reinforcement Learning from Human Feedback (RLHF)'])
    }
    assert.equal(await page.locator('.story-tools').evaluate(el => el.scrollWidth <= el.clientWidth), true)
  }
  await page.close()
})
