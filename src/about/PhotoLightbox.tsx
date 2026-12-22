import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import type { AboutPhoto } from '../data/about'
import { EASE_OUT } from './motion'
import { useFocusTrap } from './useFocusTrap'

type PhotoLightboxProps = {
  photos: AboutPhoto[]
  index: number | null
  onClose: () => void
  onIndexChange: (index: number) => void
}

export default function PhotoLightbox({
  photos,
  index,
  onClose,
  onIndexChange,
}: PhotoLightboxProps) {
  const open = index !== null
  const reduce = useReducedMotion()
  const dialogRef = useRef<HTMLDivElement>(null)
  useFocusTrap(open, dialogRef, onClose)

  const safeIndex = index ?? 0
  const photo = photos[safeIndex]

  const go = useCallback(
    (direction: number) => {
      if (index === null) return
      onIndexChange((index + direction + photos.length) % photos.length)
    },
    [index, onIndexChange, photos.length],
  )

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        go(1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        go(-1)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, go])

  useEffect(() => {
    if (!open) return
    for (const offset of [1, -1]) {
      const neighbor = photos[(safeIndex + offset + photos.length) % photos.length]
      const preload = new Image()
      preload.src = neighbor.src
    }
  }, [open, safeIndex, photos])

  const handleBackdrop = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <AnimatePresence>
      {open && photo && (
        <motion.div
          ref={dialogRef}
          className="ab-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Photograph viewer: ${photo.label}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <div className="ab-lightbox__bar">
            <p className="ab-lightbox__counter" aria-live="polite">
              <span>{String(safeIndex + 1).padStart(2, '0')}</span> /{' '}
              {String(photos.length).padStart(2, '0')} <i aria-hidden="true">—</i> {photo.label}
            </p>
            <button
              type="button"
              className="ab-lightbox__close"
              onClick={onClose}
              data-autofocus
              aria-label="Close photograph viewer"
            >
              <span>Close</span>
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="ab-lightbox__stage" onClick={handleBackdrop}>
            <button
              type="button"
              className="ab-lightbox__nav ab-lightbox__nav--prev"
              onClick={(event) => {
                event.stopPropagation()
                go(-1)
              }}
              aria-label="Previous photograph"
            >
              <ArrowLeft size={19} aria-hidden="true" />
            </button>

            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={photo.id}
                className="ab-lightbox__figure"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.965, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.985, y: -10 }}
                transition={{ duration: 0.42, ease: EASE_OUT }}
              >
                <img src={photo.src} alt={photo.alt} draggable={false} />
              </motion.figure>
            </AnimatePresence>

            <button
              type="button"
              className="ab-lightbox__nav ab-lightbox__nav--next"
              onClick={(event) => {
                event.stopPropagation()
                go(1)
              }}
              aria-label="Next photograph"
            >
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>

          <div className="ab-lightbox__foot">
            <p className="ab-lightbox__caption">
              <strong>{photo.label}</strong>
              {photo.caption && <span>{photo.caption}</span>}
            </p>
            <p className="ab-lightbox__hint">← → to browse · Esc to close</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
