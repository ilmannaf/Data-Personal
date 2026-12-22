import { motion, useReducedMotion } from 'framer-motion'
import { gallery } from '../data/about'
import EditorialImage from './EditorialImage'
import { EASE_OUT } from './motion'
import RevealLine from './RevealLine'

type PhotoGalleryProps = {
  onOpen: (index: number) => void
}

const RATIOS = ['4 / 3', '3 / 4', '1 / 1', '16 / 10', '3 / 4', '4 / 3']
const SIZES = [
  '(max-width: 560px) 100vw, (max-width: 900px) 100vw, 58vw',
  '(max-width: 560px) 82vw, (max-width: 900px) 66vw, 32vw',
  '(max-width: 560px) 88vw, (max-width: 900px) 66vw, 34vw',
  '(max-width: 560px) 100vw, (max-width: 900px) 84vw, 58vw',
  '(max-width: 560px) 84vw, (max-width: 900px) 66vw, 34vw',
  '(max-width: 560px) 92vw, (max-width: 900px) 66vw, 50vw',
]

export default function PhotoGallery({ onOpen }: PhotoGalleryProps) {
  const reduce = useReducedMotion()

  return (
    <section id="gallery" className="ab-gallery ab-section" aria-labelledby="ab-gallery-title">
      <div className="ab-wrap">
        <div className="ab-gallery__head">
          <div>
            <motion.p
              className="ab-kicker"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.7, ease: EASE_OUT }}
            >
              <span aria-hidden="true">✳</span>
              {gallery.kicker}
            </motion.p>
            <h2 id="ab-gallery-title" className="ab-display">
              <RevealLine>{gallery.heading}</RevealLine>
              <RevealLine delay={0.1}>
                <em>{gallery.headingAccent}</em>
              </RevealLine>
            </h2>
          </div>
          <motion.p
            className="ab-gallery__intro"
            initial={reduce ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.16 }}
          >
            {gallery.intro}
          </motion.p>
        </div>

        <div className="ab-gallery__grid">
          {gallery.photos.map((photo, index) => (
            <motion.div
              key={photo.id}
              className={`ab-gallery__cell ab-gallery__cell--${index + 1}`}
              initial={reduce ? false : { opacity: 0, y: 48 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.14 }}
              transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.04 }}
            >
              <button
                type="button"
                className="ab-gallery__trigger"
                onClick={() => onOpen(index)}
                aria-label={`Open ${photo.label} in the photo viewer`}
              >
                <EditorialImage
                  photo={photo}
                  ratio={RATIOS[index]}
                  sizes={SIZES[index]}
                  reveal={false}
                  parallax
                />
                <span className="ab-gallery__veil" aria-hidden="true">
                  <span>View frame</span>
                </span>
              </button>
              <div className="ab-gallery__caption">
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{photo.label}</strong>
                {photo.caption && <em>{photo.caption}</em>}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
