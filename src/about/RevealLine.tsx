import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import { EASE_OUT } from './motion'
import { useRevealOnVisible } from './useRevealOnVisible'

type RevealLineProps = {
  children: ReactNode
  delay?: number
  className?: string
}

export default function RevealLine({ children, delay = 0, className = '' }: RevealLineProps) {
  const reduce = useReducedMotion()
  const [lineRef, shown] = useRevealOnVisible<HTMLSpanElement>()

  if (reduce) {
    return (
      <span className={`ab-line ${className}`.trim()}>
        <span className="ab-line__inner">{children}</span>
      </span>
    )
  }

  return (
    <span className={`ab-line ${className}`.trim()} ref={lineRef}>
      <motion.span
        className="ab-line__inner"
        initial={false}
        animate={{ y: shown ? '0%' : '112%' }}
        transition={{ duration: 1, ease: EASE_OUT, delay }}
      >
        {children}
      </motion.span>
    </span>
  )
}
