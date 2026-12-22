import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion'
import { ArrowLeft, ArrowUpRight, Menu, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { navLinks, profile } from '../data/about'
import { EASE_IN_OUT, EASE_OUT } from './motion'
import { useFocusTrap } from './useFocusTrap'

type AboutNavigationProps = {
  scrollRef: RefObject<HTMLDivElement | null>
  onBackToWorld: () => void
  indexOpen: boolean
  onIndexOpenChange: (open: boolean) => void
}

const OBSERVED_SECTIONS = ['story', 'interests', 'journey', 'gallery', 'closing']

let cancelActiveScroll: (() => void) | null = null

export function scrollToSection(scrollRef: RefObject<HTMLDivElement | null>, id: string) {
  const root = scrollRef.current
  if (!root) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let targetTop = 0
  if (id !== 'top') {
    const target = root.querySelector<HTMLElement>(`#${id}`)
    if (!target) return
    const navHeight =
      Number.parseFloat(
        getComputedStyle(root.closest('.about-page') ?? document.documentElement).getPropertyValue(
          '--ab-nav-h',
        ),
      ) || 76
    targetTop = target.offsetTop - navHeight - 8
  }
  const maxScroll = Math.max(0, root.scrollHeight - root.clientHeight)
  const end = Math.max(0, Math.min(targetTop, maxScroll))
  const start = root.scrollTop

  cancelActiveScroll?.()
  cancelActiveScroll = null

  if (reduce || Math.abs(end - start) < 2) {
    root.scrollTo({ top: end, behavior: 'auto' })
    return
  }

  let frame = 0
  const startTime = performance.now()
  const distance = end - start
  const duration = Math.min(950, Math.max(420, Math.abs(distance) * 0.3))

  const stop = () => {
    window.cancelAnimationFrame(frame)
    root.removeEventListener('wheel', stop)
    root.removeEventListener('touchstart', stop)
    cancelActiveScroll = null
  }

  const step = (now: number) => {
    if (!root.isConnected) {
      stop()
      return
    }
    const t = Math.min(1, (now - startTime) / duration)
    const eased = 1 - Math.pow(1 - t, 3)
    root.scrollTop = start + distance * eased
    if (t < 1) frame = window.requestAnimationFrame(step)
    else stop()
  }

  cancelActiveScroll = stop
  root.addEventListener('wheel', stop, { passive: true })
  root.addEventListener('touchstart', stop, { passive: true })
  frame = window.requestAnimationFrame(step)
}

export default function AboutNavigation({
  scrollRef,
  onBackToWorld,
  indexOpen,
  onIndexOpenChange,
}: AboutNavigationProps) {
  const reduce = useReducedMotion()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({ container: scrollRef })
  const progress = useSpring(scrollYProgress, { stiffness: 170, damping: 30, mass: 0.35 })

  const closeIndex = useCallback(() => onIndexOpenChange(false), [onIndexOpenChange])
  useFocusTrap(indexOpen, overlayRef, closeIndex)

  useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    let lastY = root.scrollTop
    let frame = 0

    const update = () => {
      frame = 0
      const y = root.scrollTop
      setScrolled(y > 18)
      if (reduce) {
        setHidden(false)
      } else if (y > 360 && y > lastY + 6) {
        setHidden(true)
      } else if (lastY > y + 6 || y < 160) {
        setHidden(false)
      }
      lastY = y
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    root.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      root.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [scrollRef, reduce])

  useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    const sections = OBSERVED_SECTIONS.map((id) => root.querySelector<HTMLElement>(`#${id}`)).filter(
      (element): element is HTMLElement => Boolean(element),
    )
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActive(visible.target.id)
        else if (root.scrollTop < 200) setActive(null)
      },
      { root, rootMargin: '-32% 0px -58% 0px', threshold: 0 },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [scrollRef])

  const openIndex = () => {
    setHidden(false)
    onIndexOpenChange(true)
  }

  const navigateFromIndex = (id: string) => {
    onIndexOpenChange(false)
    window.setTimeout(() => scrollToSection(scrollRef, id), 140)
  }

  const handleBackToWorld = () => {
    onIndexOpenChange(false)
    onBackToWorld()
  }

  return (
    <>
      <motion.header
        className={`ab-nav${scrolled ? ' is-scrolled' : ''}`}
        initial={false}
        animate={{ y: hidden && !indexOpen ? '-105%' : '0%' }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
      >
        <div className="ab-nav__inner">
          <button
            type="button"
            className="ab-nav__brand"
            onClick={() => scrollToSection(scrollRef, 'top')}
            aria-label="Back to the top of the About page"
          >
            <span className="ab-nav__star" aria-hidden="true">
              ✳
            </span>
            <span className="ab-nav__brand-copy">
              <strong>ILMAN</strong>
              <small>About / Personal profile</small>
            </span>
          </button>

          <nav className="ab-nav__links" aria-label="About page sections">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                className={`ab-nav__link${active === link.id ? ' is-active' : ''}`}
                onClick={() => scrollToSection(scrollRef, link.id)}
                aria-current={active === link.id ? 'true' : undefined}
              >
                {link.label}
                {active === link.id && (
                  <motion.span
                    layoutId="ab-nav-indicator"
                    className="ab-nav__indicator"
                    transition={{ duration: 0.35, ease: EASE_OUT }}
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="ab-nav__actions">
            <button
              type="button"
              className="ab-btn ab-btn--ghost ab-nav__back"
              onClick={onBackToWorld}
              aria-label="Back to the 3D world"
            >
              <ArrowLeft size={15} strokeWidth={2.2} aria-hidden="true" />
              <span>
                <span className="ab-nav__back-long">Back to </span>World
              </span>
            </button>
            <button
              type="button"
              className="ab-nav__index-trigger"
              onClick={openIndex}
              aria-expanded={indexOpen}
              aria-controls="ab-index"
              aria-label="Open page index"
            >
              <Menu size={17} aria-hidden="true" />
              <span>Index</span>
            </button>
          </div>
        </div>
        <motion.span
          className="ab-nav__progress"
          style={{ scaleX: progress }}
          aria-hidden="true"
        />
      </motion.header>

      <AnimatePresence>
        {indexOpen && (
          <motion.div
            ref={overlayRef}
            id="ab-index"
            className="ab-index"
            role="dialog"
            aria-modal="true"
            aria-label="About page index"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: reduce ? 0.2 : 0.55, ease: EASE_IN_OUT }}
          >
            <div className="ab-index__head">
              <button
                type="button"
                className="ab-index__brand"
                onClick={() => navigateFromIndex('top')}
              >
                <span className="ab-nav__star" aria-hidden="true">
                  ✳
                </span>
                <span>ILMAN — ABOUT</span>
              </button>
              <button
                type="button"
                className="ab-index__close"
                onClick={closeIndex}
                data-autofocus
                aria-label="Close page index"
              >
                <span>Close</span>
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <nav className="ab-index__nav" aria-label="Jump to section">
              {navLinks.map((link, index) => (
                <motion.button
                  key={link.id}
                  type="button"
                  className="ab-index__link"
                  onClick={() => navigateFromIndex(link.id)}
                  initial={reduce ? false : { y: 34, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.16 + index * 0.055, duration: 0.6, ease: EASE_OUT }}
                >
                  <span className="ab-index__num">{String(index + 1).padStart(2, '0')}</span>
                  <span className="ab-index__label">{link.label}</span>
                  <ArrowUpRight size={24} strokeWidth={1.5} aria-hidden="true" />
                </motion.button>
              ))}
            </nav>

            <div className="ab-index__foot">
              <button
                type="button"
                className="ab-index__world"
                onClick={handleBackToWorld}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Back to the World</span>
              </button>
              <p>
                {profile.edition}
                <br />
                {profile.location}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
