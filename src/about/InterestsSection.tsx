import { motion, useReducedMotion } from 'framer-motion'
import { interests, interestsSection } from '../data/about'
import { EASE_OUT } from './motion'
import RevealLine from './RevealLine'

export default function InterestsSection() {
  const reduce = useReducedMotion()

  return (
    <section
      id="interests"
      className="ab-interests ab-section"
      aria-labelledby="ab-interests-title"
    >
      <div className="ab-wrap">
        <div className="ab-interests__head">
          <div>
            <motion.p
              className="ab-kicker ab-kicker--light"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.7, ease: EASE_OUT }}
            >
              <span aria-hidden="true">✳</span>
              {interestsSection.kicker}
            </motion.p>
            <h2 id="ab-interests-title" className="ab-display ab-display--light">
              <RevealLine>{interestsSection.headingLead}</RevealLine>
              <RevealLine delay={0.1}>
                <em>{interestsSection.headingAccent}</em>
              </RevealLine>
            </h2>
          </div>
          <motion.p
            className="ab-interests__intro"
            initial={reduce ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.16 }}
          >
            {interestsSection.intro}
          </motion.p>
        </div>

        <ul className="ab-interests__list">
          {interests.map((interest, index) => (
            <motion.li
              key={interest.id}
              className="ab-interest"
              tabIndex={0}
              initial={reduce ? false : { opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.75, ease: EASE_OUT, delay: index * 0.04 }}
            >
              <span className="ab-interest__index">{interest.index}</span>
              <h3 className="ab-interest__name">{interest.name}</h3>
              <p className="ab-interest__note">{interest.note}</p>
              <span className="ab-interest__star" aria-hidden="true">
                ✳
              </span>
              <span className="ab-interest__photo" aria-hidden="true">
                <img
                  src={interest.photo.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
