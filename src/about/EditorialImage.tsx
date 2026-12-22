import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef, useState, type CSSProperties } from 'react'
import type { AboutPhoto } from '../data/about'
import { EASE_OUT } from './motion'
import { useAboutScroll } from './scrollContext'

type EditorialImageProps = {
  photo: AboutPhoto
  className?: string
  ratio?: string
  eager?: boolean
  parallax?: boolean
  reveal?: boolean
  sizes?: string
  objectPosition?: string
}

export default function EditorialImage({
  photo,
  className = '',
  ratio,
  eager = false,
  parallax = true,
  reveal = true,
  sizes = '100vw',
  objectPosition,
}: EditorialImageProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const scrollRef = useAboutScroll()
  const reduce = useReducedMotion()
  const [failed, setFailed] = useState(false)

  const { scrollYProgress } = useScroll({
    target: frameRef,
    container: scrollRef,
    offset: ['start end', 'end start'],
  })
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['-4.5%', '4.5%'])

  const revealMotion =
    reveal && !reduce
      ? {
          initial: { clipPath: 'inset(9% 5% 9% 5%)', opacity: 0.55 },
          whileInView: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 },
          viewport: { once: true, amount: 0.16 },
          transition: { duration: 1.05, ease: EASE_OUT },
        }
      : {}

  const scaleMotion =
    reveal && !reduce
      ? {
          initial: { scale: parallax ? 1.16 : 1.1 },
          whileInView: { scale: parallax ? 1.04 : 1 },
          viewport: { once: true, amount: 0.16 },
          transition: { duration: 1.5, ease: EASE_OUT },
        }
      : {}

  return (
    <motion.div
      ref={frameRef}
      className={`ab-media ${className}`.trim()}
      style={ratio ? ({ aspectRatio: ratio } as CSSProperties) : undefined}
      {...revealMotion}
    >
      <motion.div
        className="ab-media__inner"
        style={parallax && !reduce ? { y: parallaxY } : undefined}
        {...scaleMotion}
      >
        {failed ? (
          <div className="ab-media__fallback">
            <strong>Image not found</strong>
            <small>{photo.label}</small>
          </div>
        ) : (
          <img
            src={photo.src}
            alt={photo.alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={eager ? 'high' : 'auto'}
            sizes={sizes}
            style={objectPosition ? { objectPosition } : undefined}
            onError={() => setFailed(true)}
            draggable={false}
          />
        )}
      </motion.div>
    </motion.div>
  )
}
