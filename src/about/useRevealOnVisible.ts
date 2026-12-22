import { useEffect, useRef, useState } from 'react'

export function useRevealOnVisible<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    let frame = 0
    let done = false
    const cleanups: Array<() => void> = []

    const finish = () => {
      if (done) return
      done = true
      setShown(true)
      cleanups.forEach((cleanup) => cleanup())
    }

    const check = () => {
      frame = 0
      if (done) return
      const rect = element.getBoundingClientRect()
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight
      if (rect.top < viewportHeight * 0.92 && rect.bottom > 0) finish()
    }

    const schedule = () => {
      if (!done && !frame) frame = window.requestAnimationFrame(check)
    }

    const scroller = element.closest('.about-scroll')
    scroller?.addEventListener('scroll', schedule, { passive: true })
    cleanups.push(() => scroller?.removeEventListener('scroll', schedule))

    window.addEventListener('resize', schedule, { passive: true })
    cleanups.push(() => window.removeEventListener('resize', schedule))

    let observer: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) finish()
        },
        { threshold: 0.15 },
      )
      observer.observe(element)
      cleanups.push(() => observer?.disconnect())
    }

    schedule()
    const timer = window.setTimeout(schedule, 300)
    cleanups.push(() => window.clearTimeout(timer))
    document.fonts?.ready.then(schedule).catch(() => {})

    return () => {
      done = true
      if (frame) window.cancelAnimationFrame(frame)
      cleanups.forEach((cleanup) => cleanup())
    }
  }, [])

  return [ref, shown] as const
}
