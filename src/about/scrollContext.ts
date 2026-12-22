import { createContext, useContext, type RefObject } from 'react'

export const AboutScrollContext = createContext<RefObject<HTMLDivElement | null> | null>(null)

export function useAboutScroll() {
  const ref = useContext(AboutScrollContext)
  if (!ref) throw new Error('useAboutScroll must be used inside AboutPage')
  return ref
}
