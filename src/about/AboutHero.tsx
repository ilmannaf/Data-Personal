import { motion, useReducedMotion } from 'framer-motion'
import { photos, profile } from '../data/about'
import EditorialImage from './EditorialImage'
import { EASE_OUT } from './motion'
import SignatureMark from './SignatureMark'

type AboutHeroProps = {
  onScrollToStory: () => void
}

const NAME_LINES = ['MUHAMMAD', 'ILMAN', 'NAFIA NURSETYA']

export default function AboutHero({ onScrollToStory }: AboutHeroProps) {
  const reduce = useReducedMotion()

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { y: '112%' },
          animate: { y: '0%' },
          transition: { duration: 1.05, ease: EASE_OUT, delay },
        }

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.85, ease: EASE_OUT, delay },
        }

  return (
    <section className="ab-hero" id="top" aria-labelledby="ab-hero-name">
      <div className="ab-hero__meta">
        <span className="ab-hero__meta-item">
          <i className="ab-dot" aria-hidden="true" />
          {profile.edition}
        </span>
        <span className="ab-hero__meta-item">{profile.location}</span>
      </div>

      <div className="ab-hero__copy">
        <motion.p className="ab-hero__eyebrow" {...fade(0.34)}>
          HELLO — I AM
        </motion.p>

        <h1 className="ab-hero__name" id="ab-hero-name" aria-label={profile.displayName}>
          {NAME_LINES.map((line, index) => (
            <span
              key={line}
              className={`ab-hero__line${index === 1 ? ' ab-hero__line--indent' : ''}`}
              aria-hidden="true"
            >
              <motion.span className="ab-hero__line-inner" {...rise(0.42 + index * 0.1)}>
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div className="ab-hero__sub" {...fade(0.82)}>
          <span className="ab-rule" aria-hidden="true" />
          <p>
            <span>Informatics Student</span>
            <i aria-hidden="true">·</i>
            <span>Creative Technology Enthusiast</span>
          </p>
        </motion.div>

        <motion.button
          type="button"
          className="ab-hero__scroll"
          onClick={onScrollToStory}
          {...fade(1)}
        >
          <span className="ab-hero__scroll-label">Scroll to read</span>
          <span className="ab-hero__scroll-line" aria-hidden="true">
            <i />
          </span>
        </motion.button>
      </div>

      <div className="ab-hero__portrait">
        <EditorialImage
          photo={photos.hero}
          className="ab-hero__media"
          eager
          parallax={false}
          objectPosition="50% 32%"
          sizes="(max-width: 760px) 100vw, 34vw"
        />
        <span className="ab-hero__frame-tag" aria-hidden="true">
          Portrait — 01
        </span>
        <motion.div
          className="ab-hero__sig-card"
          initial={reduce ? false : { opacity: 0, y: 16, rotate: -5 }}
          animate={{ opacity: 1, y: 0, rotate: -3 }}
          transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.9 }}
        >
          <SignatureMark tone="ink" delay={1.05} />
        </motion.div>
      </div>
    </section>
  )
}
