import { motion, useReducedMotion } from 'framer-motion'
import { photos, story } from '../data/about'
import EditorialImage from './EditorialImage'
import { EASE_OUT } from './motion'
import RevealLine from './RevealLine'

export default function PersonalStory() {
  const reduce = useReducedMotion()

  const fadeUp = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 26 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.85, ease: EASE_OUT, delay },
        }

  return (
    <section id="story" className="ab-story ab-section" aria-labelledby="ab-story-title">
      <div className="ab-wrap">
        <div className="ab-story__grid">
          <div className="ab-story__head">
            <motion.p className="ab-kicker" {...fadeUp()}>
              <span aria-hidden="true">✳</span>
              {story.kicker}
            </motion.p>
            <h2 id="ab-story-title" className="ab-display">
              <RevealLine>{story.headingLead}</RevealLine>
              <RevealLine delay={0.1}>
                <em>{story.headingAccent}</em>
              </RevealLine>
            </h2>
          </div>

          <div className="ab-story__copy">
            <motion.p className="ab-lead" {...fadeUp(0.08)}>
              {story.lead}
            </motion.p>
            {story.paragraphs.map((paragraph, index) => (
              <motion.p
                key={paragraph.slice(0, 24)}
                className="ab-body"
                {...fadeUp(0.14 + index * 0.07)}
              >
                {paragraph}
              </motion.p>
            ))}
            <motion.blockquote className="ab-quote" {...fadeUp(0.28)}>
              <p>“{story.quote}”</p>
              <cite>— {story.quoteBy}</cite>
            </motion.blockquote>
          </div>

          <div className="ab-story__media ab-story__media--a">
            <EditorialImage
              photo={photos.storyWide}
              ratio="14 / 9"
              sizes="(max-width: 900px) 100vw, 58vw"
            />
            <p className="ab-caption">
              <span>01</span>
              {photos.storyWide.caption}
            </p>
          </div>

          <div className="ab-story__media ab-story__media--b">
            <EditorialImage
              photo={photos.storyDetail}
              ratio="4 / 5"
              sizes="(max-width: 900px) 100vw, 34vw"
            />
            <p className="ab-caption">
              <span>02</span>
              {photos.storyDetail.caption}
            </p>
          </div>

          <span className="ab-story__vertical" aria-hidden="true">
            Still learning — still building
          </span>
        </div>
      </div>
    </section>
  )
}
