import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import LogoMark from './LogoMark'

type LoadingScreenProps = {
  ready: boolean
  onComplete: () => void
}

export default function LoadingScreen({ ready, onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(6)
  const startRef = useRef(0)
  const completedRef = useRef(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    startRef.current = performance.now()
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => {
      setProgress((previous) => {
        const cap = ready ? 100 : 86
        const step = Math.max(0.8, (cap - previous) * 0.085)
        return Math.min(cap, previous + step)
      })
    }, 60)
    return () => window.clearInterval(id)
  }, [ready])

  useEffect(() => {
    if (progress < 100 || completedRef.current) return
    const elapsed = performance.now() - startRef.current
    const wait = Math.max(0, 950 - elapsed) + 150
    const id = window.setTimeout(() => {
      if (completedRef.current) return
      completedRef.current = true
      onCompleteRef.current()
    }, wait)
    return () => window.clearTimeout(id)
  }, [progress])

  const display = Math.round(progress)
  const status =
    display < 35
      ? 'Gathering the islands'
      : display < 70
        ? 'Setting out the signposts'
        : display < 100
          ? 'Waking the little explorer'
          : 'Ready to explore'

  return (
    <motion.div
      className="loading-screen"
      role="status"
      aria-live="polite"
      aria-busy={progress < 100}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeOut' } }}
    >
      <motion.div
        className="loading-island"
        animate={{ y: [0, -7, 0], rotate: [0, 2, -1, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <LogoMark />
      </motion.div>
      <p className="loading-kicker">ILMAN’S DIGITAL WORLD</p>
      <h1>A little world is taking shape.</h1>
      <div
        className="loading-meter"
        role="progressbar"
        aria-label="Loading the island"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={display}
      >
        <span style={{ width: `${progress}%` }} />
      </div>
      <p className="loading-status">
        <span>{status}</span>
        <span>{display}%</span>
      </p>
    </motion.div>
  )
}
