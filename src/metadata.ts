import type { content as portfolio } from './content.ts'

type Content = typeof portfolio

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char)
}

export function renderHead({ person, seo, skills, now, proof }: Content) {
  const url = new URL('/', seo.url).href
  const image = new URL(seo.image, url).href
  const profileId = url + '#anil-kumar'
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: seo.title,
    url,
    description: seo.description,
    inLanguage: 'en-IN',
    mainEntity: {
      '@type': 'Person',
      '@id': profileId,
      name: person.name,
      jobTitle: person.role,
      description: seo.description,
      url,
      email: `mailto:${person.email}`,
      telephone: person.phone,
      address: { '@type': 'PostalAddress', addressLocality: person.location.split(',')[0], addressRegion: 'Maharashtra', addressCountry: 'IN' },
      image: new URL(person.portrait, url).href,
      sameAs: person.social.map(({ href }) => href),
      worksFor: { '@type': 'Organization', name: person.company },
      alumniOf: person.alumni.map(name => ({ '@type': 'CollegeOrUniversity', name })),
      knowsAbout: [...new Set([...person.specialties, ...skills.toolbox.flatMap(group => group.tools)])],
      hasCredential: proof.featured.filter(item => item.kind === 'Certification').map(item => ({
        '@type': 'EducationalOccupationalCredential', name: item.title,
        url: new URL(item.href, url).href, credentialCategory: item.kind,
      })),
    },
    hasPart: now.notes.map(study => ({
      '@type': 'Article',
      headline: study.title, description: study.description + ' ' + study.outcome,
      url: url + '#' + study.id, author: { '@id': profileId },
      ...('link' in study ? { about: { '@type': 'SoftwareApplication', name: study.title, url: study.link.href } } : {}),
    })),
  }

  return [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}">`,
    `<meta name="author" content="${escapeHtml(person.name)}">`,
    '<meta name="robots" content="index,follow,max-image-preview:large">',
    '<meta name="theme-color" content="#090a0c">',
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    `<link rel="icon" href="${person.icon}" sizes="64x64" type="image/png">`,
    `<link rel="apple-touch-icon" href="${person.logo}" sizes="180x180">`,
    '<link rel="alternate" type="text/markdown" href="/llms.txt">',
    '<meta property="og:type" content="profile">',
    '<meta property="og:locale" content="en_IN">',
    `<meta property="og:site_name" content="${escapeHtml(person.name)}">`,
    `<meta property="og:url" content="${escapeHtml(url)}">`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}">`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}">`,
    `<meta property="og:image" content="${escapeHtml(image)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${escapeHtml(seo.imageAlt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(image)}">`,
    `<meta name="twitter:image:alt" content="${escapeHtml(seo.imageAlt)}">`,
    `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

export function renderAgentSummary({ person, seo, work, experience, skills, proof, now, hero, ui, console: agent }: Content) {
  const absolute = (path: string) => new URL(path, seo.url).href
  const projectLine = (title: string, description: string, link: { href: string; label: string }, outcome?: string) =>
    `- **${title}** — ${description}${outcome ? ` ${outcome}` : ''} [${link.label}](${absolute(link.href)})`
  return [
    `# ${person.name}`,
    `> ${person.role} in ${person.location}. ${hero.summary}`,
    '## Product case studies',
    ...now.notes.map(note => `### [${note.title}](${absolute('#' + note.id)})\n\n${note.scope}\n\n${note.problem} ${note.description} ${note.outcome}`),
    `[Visit ${person.product.name}](${person.product.href})`,
    '## Experience',
    ...experience.roles.map(({ title, organization, date, description }) => `- **${title}**, ${organization} (${date}). ${description}`),
    '## Project index',
    ...work.projects.map(({ title, problem, description, link, outcome }) => projectLine(title, problem + ' ' + description, link, outcome)),
    '## Earlier web projects',
    ...work.more.map(({ title, description, link }) => projectLine(title, description, link)),
    '## Skills',
    ...skills.toolbox.map(({ title, tools }) => `- **${title}** — ${tools.join(', ')}`),
    '## Featured credentials',
    ...proof.featured.map(({ title, issuer, kind, href }) => `- [${title}](${absolute(href)}) — ${issuer} · ${kind}`),
    `- [${proof.certificateHeading}](${absolute('#evidence')})`,
    ...proof.panels.flatMap(({ title, items }) => [
      `## ${title}`,
      ...items.map(({ label, detail, href }) => {
        const name = href ? `[${label}](${absolute(href)})` : label
        return `- ${name}${detail ? ` — ${detail}` : ''}`
      }),
    ]),
    '## Events',
    ...proof.events.map(({ title, href, description }) => `- [${title}](${absolute(href)}) — ${description}`),
    '## Links',
    `- [Portfolio](${absolute('/')})`,
    `- [${ui.resume} PDF](${absolute(person.resume)})`,
    ...person.social.map(({ label, href }) => `- [${label}](${href})`),
    `- [${person.phoneDisplay}](tel:${person.phone})`,
    `- [Email](mailto:${person.email})`,
    `> ${agent.title} searches portfolio content locally and includes scripted example replays.`,
  ].join('\n\n') + '\n'
}

// This portfolio has a single canonical page. Hash links are sections of that page.
export function discoveryFiles(content: Content) {
  const url = new URL('/', content.seo.url)
  return [
    { path: 'llms.txt', type: 'text/plain', body: renderAgentSummary(content) },
    { path: 'robots.txt', type: 'text/plain', body: `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', url)}\n` },
    { path: 'sitemap.xml', type: 'application/xml', body: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${escapeHtml(url.href)}</loc></url>
</urlset>
` },
  ]
}
