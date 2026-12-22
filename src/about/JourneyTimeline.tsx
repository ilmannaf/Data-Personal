import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { useRef } from 'react'
import { journey, photos } from '../data/about'
import EditorialImage from './EditorialImage'
import { EASE_OUT } from './motion'
import RevealLine from './RevealLine'
import { useAboutScroll } from './scrollContext'

export default function JourneyTimeline() {
  const sectionRef = useRef<HTMLElement>(null)
  const scrollRef = useAboutScroll()
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    container: scrollRef,
    offset: ['start 62%', 'end 88%'],
  })
  const lineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 })

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="ab-journey ab-section"
      aria-labelledby="ab-journey-title"
    >
      <div className="ab-wrap">
        <div className="ab-journey__layout">
          <div className="ab-journey__aside">
            <div className="ab-journey__sticky">
              <motion.p
                className="ab-kicker"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.7, ease: EASE_OUT }}
              >
                <span aria-hidden="true">✳</span>
                {journey.kicker}
              </motion.p>
              <h2 id="ab-journey-title" className="ab-display ab-display--md">
                <RevealLine>{journey.heading}</RevealLine>
                <RevealLine delay={0.1}>
                  <em>{journey.headingAccent}</em>
                </RevealLine>
              </h2>
              <p className="ab-body ab-journey__intro">{journey.intro}</p>
              <div className="ab-journey__media">
                <EditorialImage
                  photo={photos.journey}
                  ratio="4 / 5"
                  sizes="(max-width: 900px) 100vw, 330px"
                />
                <p className="ab-caption">
                  <span>03</span>
                  {photos.journey.caption}
                </p>
              </div>
            </div>
          </div>

          <div className="ab-journey__track">
            <div className="ab-journey__rail" aria-hidden="true">
              <motion.span
                style={{ scaleY: reduce ? 1 : lineScale }}
              />
            </div>
            <ol className="ab-journey__list">
              {journey.entries.map((entry, index) => (
                <motion.li
                  key={entry.id}
                  className="ab-journey__item"
                  initial={reduce ? false : { opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.8, ease: EASE_OUT, delay: index * 0.03 }}
                >
                  <span className="ab-journey__dot" aria-hidden="true" />
                  <div className="ab-journey__meta">
                    <span className="ab-journey__index">{entry.index}</span>
                    <span className="ab-journey__chapter">{entry.chapter}</span>
                    <span className="ab-journey__period">{entry.period}</span>
                  </div>
                  <h3>{entry.title}</h3>
                  <p className="ab-journey__place">{entry.place}</p>
                  <p className="ab-body">{entry.body}</p>
                  {entry.details && (
                    <p className="ab-journey__pending">
                      <span className="ab-journey__pending-tag">To be added</span>
                      {entry.details}
                    </p>
                  )}
                </motion.li>
              ))}
              <motion.li
                className="ab-journey__next"
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.8, ease: EASE_OUT }}
              >
                <span className="ab-journey__dot ab-journey__dot--open" aria-hidden="true" />
                <p>The next chapter is still being written.</p>
              </motion.li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
