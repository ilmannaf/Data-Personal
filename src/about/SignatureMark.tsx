import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { signature } from '../data/about'
import { EASE_OUT } from './motion'

type SignatureMarkProps = {
  tone?: 'ink' | 'light'
  className?: string
  delay?: number
}

export default function SignatureMark({
  tone = 'ink',
  className = '',
  delay = 0,
}: SignatureMarkProps) {
  const reduce = useReducedMotion()
  const [failed, setFailed] = useState(false)
  const showImage = signature.available && !failed

  return (
    <motion.div
      className={`ab-signature ab-signature--${tone} ${className}`.trim()}
      initial={reduce ? false : { opacity: 0, clipPath: 'inset(0 100% 0 0)', y: 8 }}
      animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)', y: 0 }}
      transition={{ duration: 1.15, ease: EASE_OUT, delay: reduce ? 0 : delay }}
    >
      {showImage ? (
        <img
          src={signature.src}
          alt={signature.alt}
          onError={() => setFailed(true)}
          draggable={false}
        />
      ) : (
        <span
          className="ab-signature__slot"
          role="img"
          aria-label="Handwritten signature placeholder — the original signature image has not been added yet"
        >
          <span className="ab-signature__star" aria-hidden="true">
            ✳
          </span>
          <span className="ab-signature__copy">
            <strong>Handwritten signature</strong>
            <small>Original artwork to be placed here</small>
          </span>
        </span>
      )}
    </motion.div>
  )
}
