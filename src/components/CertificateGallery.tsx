import { useState, type MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2 } from 'lucide-react'
import { additionalCertificates, content } from '../content.ts'
import Dialog from './Dialog.tsx'

const { featured, certificateHeading } = content.proof
const archive = additionalCertificates.map(({ label, href }) => ({ title: label, href }))

export default function CertificateGallery() {
  const [selected, setSelected] = useState<{ list: 'featured' | 'archive'; index: number } | null>(null)
  const documents = selected?.list === 'archive' ? archive : featured
  const record = selected && documents[selected.index]
  function preview(event: MouseEvent, list: 'featured' | 'archive', index: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setSelected({ list, index })
  }
  function move(step: number) {
    setSelected(current => current && {
      ...current, index: (current.index + step + documents.length) % documents.length,
    })
  }

  return <>
    <div className="gallery">
      {featured.map(({ title, issuer, kind, href }, index) =>
        <a key={href} href={href} aria-haspopup="dialog" onClick={event => preview(event, 'featured', index)}>
          <div className="certificate-print">
            <img src={href} alt="" loading="lazy" decoding="async" />
            <Maximize2 size={17} aria-hidden="true" />
          </div>
          <div className="certificate-meta"><span>{kind}</span><ArrowUpRight size={18} /></div>
          <h3>{title}</h3><p>{issuer}</p>
        </a>)}
    </div>
    <section id="evidence" aria-labelledby="evidence-title" tabIndex={-1}>
      <h3 id="evidence-title">{certificateHeading}</h3>
      <ul className="certificate-list">
        {archive.map(({ title, href }, index) => <li key={href}>
          <a href={href} aria-haspopup="dialog" onClick={event => preview(event, 'archive', index)}>
            {title}<Maximize2 size={15} aria-hidden />
          </a>
        </li>)}
      </ul>
    </section>
    {selected && record && <Dialog label="Certificate viewer" className="viewer" onClose={() => setSelected(null)} onKeyDown={event => {
        if (event.key === 'ArrowLeft') move(-1)
        if (event.key === 'ArrowRight') move(1)
      }}>
      <div className="document-view">
        <p className="section-label">{selected.list === 'featured' ? 'Featured' : 'Archive'} · {selected.index+1} / {documents.length}</p>
        <h3 aria-live="polite">{record.title}</h3>
        <img src={record.href} key={record.href} alt={'issuer' in record ? record.issuer + ' · ' + record.kind : record.title} />
        <div>
          <button aria-label="Previous certificate" onClick={() => move(-1)}><ArrowLeft size={18} /></button>
          <a href={record.href} target="_blank" rel="noreferrer">Open full size <ArrowUpRight size={15} /></a>
          <button aria-label="Next certificate" onClick={() => move(1)}><ArrowRight size={18} /></button>
        </div>
      </div>
    </Dialog>}
  </>
}
