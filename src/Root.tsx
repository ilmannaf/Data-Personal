import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import AboutPage from './about/AboutPage'
import WorldApp from './App'
import { navigate, returnToWorld, useRoute } from './lib/router'

const WORLD_TITLE = 'Ilman’s Digital World — an interactive portfolio'
const ABOUT_TITLE = 'About — Muhammad Ilman Nafia Nursetya'
const WORLD_DESCRIPTION =
  'Explore the interactive portfolio of Muhammad Ilman Nafia Nursetya, an Informatics student at Universitas Muhammadiyah Semarang.'
const ABOUT_DESCRIPTION =
  'About Muhammad Ilman Nafia Nursetya — Informatics student at Universitas Muhammadiyah Semarang, creative technology enthusiast, learner and builder.'

export default function Root() {
  const route = useRoute()
  const inAbout = route === 'about'
  const [worldMounted, setWorldMounted] = useState(!inAbout)

  useEffect(() => {
    if (route === 'world') setWorldMounted(true)
  }, [route])

  useEffect(() => {
    document.title = inAbout ? ABOUT_TITLE : WORLD_TITLE
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', inAbout ? '#ece7da' : '#b7e6dd')
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', inAbout ? ABOUT_DESCRIPTION : WORLD_DESCRIPTION)
  }, [inAbout])

  const openAbout = useCallback(() => navigate('/about'), [])
  const backToWorld = useCallback(() => returnToWorld(), [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        {worldMounted && (
          <motion.div
            className="world-layer"
            aria-hidden={inAbout}
            inert={inAbout}
            initial={false}
            animate={{ scale: inAbout ? 0.955 : 1 }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          >
            <WorldApp active={!inAbout} onOpenAbout={openAbout} />
          </motion.div>
        )}

        <motion.div
          className="world-scrim"
          aria-hidden="true"
          initial={false}
          animate={{ opacity: inAbout ? 0.55 : 0 }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        />

        <AnimatePresence>
          {inAbout && <AboutPage key="about" onBackToWorld={backToWorld} />}
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}
