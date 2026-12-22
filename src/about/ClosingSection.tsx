import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { closing, profile } from '../data/about'
import { EASE_OUT } from './motion'
import RevealLine from './RevealLine'
import { useAboutScroll } from './scrollContext'
import SignatureMark from './SignatureMark'
import { scrollToSection } from './AboutNavigation'

type ClosingSectionProps = {
  onBackToWorld: () => void
}

export default function ClosingSection({ onBackToWorld }: ClosingSectionProps) {
  const reduce = useReducedMotion()
  const scrollRef = useAboutScroll()

  const fade = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.35 },
          transition: { duration: 0.85, ease: EASE_OUT, delay },
        }

  return (
    <footer id="closing" className="ab-closing ab-section" aria-labelledby="ab-closing-title">
      <span className="ab-closing__star" aria-hidden="true">
        ✳
      </span>
      <div className="ab-wrap">
        <motion.p className="ab-kicker ab-kicker--light" {...fade()}>
          <span aria-hidden="true">✳</span>
          {closing.kicker}
        </motion.p>

        <h2 id="ab-closing-title" className="ab-closing__title">
          <RevealLine>{closing.headingLead}</RevealLine>
          <RevealLine delay={0.1}>
            <em>{closing.headingAccent}</em>
          </RevealLine>
        </h2>

        <div className="ab-closing__row">
          <motion.div className="ab-closing__note" {...fade(0.1)}>
            <p>{closing.body}</p>
            <p className="ab-closing__signoff">{closing.signOff}</p>
            <div className="ab-closing__actions">
              <button type="button" className="ab-btn ab-btn--solid" onClick={onBackToWorld}>
                <span>{closing.backLabel}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ab-closing__top"
                onClick={() => scrollToSection(scrollRef, 'top')}
              >
                Back to top
                <ArrowUp size={13} aria-hidden="true" />
              </button>
            </div>
          </motion.div>

          <motion.div className="ab-closing__sign" {...fade(0.2)}>
            <SignatureMark tone="light" delay={0.28} />
            <div className="ab-closing__sign-meta">
              <strong>{profile.displayName}</strong>
              <span>
                {profile.subtitle} · {profile.location}
              </span>
            </div>
          </motion.div>
        </div>

        <div className="ab-closing__footer">
          <span>
            © {new Date().getFullYear()} {profile.displayName}
          </span>
          <span>Part of Ilman’s Digital World</span>
        </div>
      </div>
    </footer>
  )
}
