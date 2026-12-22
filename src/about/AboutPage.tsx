import { useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { gallery } from '../data/about'
import AboutHero from './AboutHero'
import AboutNavigation, { scrollToSection } from './AboutNavigation'
import ClosingSection from './ClosingSection'
import InterestsSection from './InterestsSection'
import JourneyTimeline from './JourneyTimeline'
import PageTransition from './PageTransition'
import PersonalStory from './PersonalStory'
import PhotoGallery from './PhotoGallery'
import PhotoLightbox from './PhotoLightbox'
import { AboutScrollContext } from './scrollContext'
import './about.css'

type AboutPageProps = {
  onBackToWorld: () => void
}

const MARQUEE_ITEMS = [
  'Informatics Student',
  'Creative Technology Enthusiast',
  'Curious by default',
  'Learning by building',
  'Still exploring',
]

function Marquee() {
  const reduce = useReducedMotion()
  return (
    <div className="ab-marquee" aria-hidden="true">
      <div className={`ab-marquee__track${reduce ? ' is-static' : ''}`}>
        {[0, 1].map((copy) => (
          <div className="ab-marquee__group" key={copy}>
            {MARQUEE_ITEMS.map((item) => (
              <span key={item}>
                {item}
                <i>✳</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AboutPage({ onBackToWorld }: AboutPageProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [indexOpen, setIndexOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const locked = indexOpen || lightboxIndex !== null

  const closeLightbox = useCallback(() => setLightboxIndex(null), [])
  const scrollToStory = useCallback(() => scrollToSection(scrollRef, 'story'), [])

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusTimer = window.setTimeout(() => {
      scrollRef.current?.focus({ preventScroll: true })
    }, 80)
    return () => {
      window.clearTimeout(focusTimer)
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    if (!locked) return
    const root = scrollRef.current
    if (!root) return
    const previous = root.style.overflowY
    root.style.overflowY = 'hidden'
    return () => {
      root.style.overflowY = previous
    }
  }, [locked])

  return (
    <PageTransition className="about-page">
      <AboutScrollContext.Provider value={scrollRef}>
        <div className="about-scroll" ref={scrollRef} tabIndex={-1}>
          <main className="ab-main">
            <AboutHero onScrollToStory={scrollToStory} />
            <Marquee />
            <PersonalStory />
            <InterestsSection />
            <JourneyTimeline />
            <PhotoGallery onOpen={setLightboxIndex} />
            <ClosingSection onBackToWorld={onBackToWorld} />
          </main>
        </div>

        <AboutNavigation
          scrollRef={scrollRef}
          onBackToWorld={onBackToWorld}
          indexOpen={indexOpen}
          onIndexOpenChange={setIndexOpen}
        />

        <PhotoLightbox
          photos={gallery.photos}
          index={lightboxIndex}
          onClose={closeLightbox}
          onIndexChange={setLightboxIndex}
        />
      </AboutScrollContext.Provider>
    </PageTransition>
  )
}
