import { motion, useReducedMotion, type HTMLMotionProps, type Variants } from 'framer-motion'
import { EASE_IN_OUT } from './motion'

export default function PageTransition({
  children,
  className,
  ...rest
}: HTMLMotionProps<'div'>) {
  const reduce = useReducedMotion()

  const variants: Variants = reduce
    ? {
        initial: { opacity: 0, clipPath: 'inset(0% 0% 0% 0%)' },
        animate: {
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          transition: { duration: 0.35, ease: 'easeOut' },
        },
        exit: {
          opacity: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          transition: { duration: 0.25, ease: 'easeIn' },
        },
      }
    : {
        initial: { clipPath: 'inset(0% 0% 0% 100%)', opacity: 0.35 },
        animate: {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          transition: {
            duration: 0.9,
            ease: EASE_IN_OUT,
            opacity: { duration: 0.3, ease: 'easeOut' },
          },
        },
        exit: {
          clipPath: 'inset(0% 0% 0% 100%)',
          opacity: 0.4,
          transition: {
            duration: 0.65,
            ease: EASE_IN_OUT,
            opacity: { duration: 0.3, ease: 'easeIn', delay: 0.32 },
          },
        },
      }

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      {...rest}
    >
      {children}
    </motion.div>
  )
}
