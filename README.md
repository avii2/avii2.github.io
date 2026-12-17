# Anil Kumar’s portfolio

A static portfolio built with Vite, React, TypeScript, Tailwind CSS, and Motion. The production build renders the page to HTML and adds client-side interactions. On desktop, scrolling moves through four WebGL particle scenes. Use the chapter controls on any screen, including when reduced motion is enabled. Drag horizontally or use the arrow keys to rotate. The ComplyNinjaz chapter opens the product website in a new tab. All three project chapters offer access to the portfolio agent. The animation pauses when offscreen and respects reduced motion.

New visits start in dark mode. The theme switch saves the choice for the current tab, including reloads.

Each case study links to its interactive example. Technical skills follows Work and includes the role matcher. Certifications has three featured documents and a separate archive. Use the arrow keys to browse either group or Escape to return. With JavaScript disabled, the links open the files directly. Records and Events have their own navigation links.

The agent console runs in the browser. Five example questions replay scripted traces. Typed questions search local records. **Match a role** compares job description keywords against the portfolio and links to supporting work. It does not call an LLM, submit the description or store it.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

## Build and preview

```sh
npm run build
npm run preview
```

The build writes the complete site to `dist/`, including the prerendered page, resume, Open Graph image, and `llms.txt`. The generated page metadata and agent-readable summary use the same content as the site.

## Test

```sh
npm test
npx playwright install chromium
npm run build
npm run test:e2e
```

Set `PORTFOLIO_CHROME` to the path of an installed Chrome binary to use it with the browser tests. The suite covers scene generation, portrait geometry, workflow selection, shield logo and browser icons, certificate navigation, portfolio search, role matching, replay sequencing, filtering, keyboard navigation, clipboard feedback, reduced motion, theme persistence, accessibility scans, and required static files.

## Deployment

The canonical origin is `https://avii2.github.io`, deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`. The build and development server generate `robots.txt`, `sitemap.xml` and `llms.txt` from the same content. Set `seo.url` in [src/content.ts](src/content.ts) before building if the origin changes. After deployment, verify the domain in Google Search Console and submit `https://avii2.github.io/sitemap.xml`.

The case studies describe Anil’s work and project measurements. The AURIS waveform is illustrative.

## Edit content

Update [src/content.ts](src/content.ts) to change the copy, links, project diagrams, experience, or console scripts. Replace `public/Anil-Kumar-AI-ML-Engineer.pdf` and `public/media/og-anil.jpg` when you refresh the resume or share image.

Edit [src/scene/stories.ts](src/scene/stories.ts) to update the featured case studies and [src/search.ts](src/search.ts) to tune local matching. The WebP scene stills in `public/media` provide fallbacks for devices without WebGL 2.

The portrait uses the [MediaPipe canonical face mesh](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/modules/face_geometry/data/canonical_face_model.obj) from Google under [Apache 2.0](public/mediapipe-license.txt). The mesh was converted to indexed triangles, extended and sampled in [sculptures.ts](src/scene/sculptures.ts). It is an abstract illustration. The Experience section contains Anil’s actual photograph.

The console consumes the `AgentProvider` interface in `src/replay.ts`. To connect it to a serverless endpoint later, pass a provider that returns the replay response for a question and forwards the supplied abort signal to its request.

## Add metrics and screenshots

- Graph RAG and the chatbot platform would benefit from retrieval quality on a named evaluation set and measured response latency.
- The federated IDS can show a per-dataset macro F1 or false-positive rate, plus the number of clients and rounds used.
- Add held-out, time-ordered forecast error for stock prediction and evaluation results for interview coaching and the security guide.
- Add a Graph RAG retrieval trace, a MasterPlay sample report that shows its fallback decision, and an approved dashboard screenshot for the on-prem deployment.
- Add the direct MasterPlay repository and LeetCode profile URLs when available. MasterPlay currently links to the GitHub profile.
- Interview Coaching Bot, Personal Security Guide, and First portfolio link to archived images. Update their `link` entries in `src/content.ts` if you have public repositories or live demos.
