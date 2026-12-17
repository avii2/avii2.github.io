import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export default function Dialog({ label, children, onClose, className, onKeyDown }: {
  label: string; children: ReactNode; onClose: () => void; className: string; onKeyDown?: React.KeyboardEventHandler<HTMLDialogElement>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  return (
    <dialog ref={dialog} className={className} aria-label={label} onKeyDown={onKeyDown} onCancel={onClose}
      onClick={event => { if (event.target === dialog.current) onClose() }}>
      <div>
        <button type="button" className="close-button" aria-label="Close" onClick={onClose}><X size={20} /></button>
        {children}
      </div>
    </dialog>
  )
}
