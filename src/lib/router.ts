import { useSyncExternalStore } from 'react'

export type AppRoute = 'world' | 'about'

function parseRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/'
  return normalized === '/about' ? 'about' : 'world'
}

const listeners = new Set<() => void>()
let currentRoute: AppRoute =
  typeof window === 'undefined' ? 'world' : parseRoute(window.location.pathname)

function emit() {
  for (const listener of listeners) listener()
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    const next = parseRoute(window.location.pathname)
    if (next === currentRoute) return
    currentRoute = next
    emit()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return currentRoute
}

export function useRoute(): AppRoute {
  return useSyncExternalStore(subscribe, getSnapshot, () => 'world' as const)
}

export function navigate(to: '/' | '/about') {
  if (typeof window === 'undefined') return
  const next = parseRoute(to)
  if (next === currentRoute) return
  window.history.pushState({ from: currentRoute }, '', to)
  currentRoute = next
  emit()
}

export function returnToWorld() {
  if (typeof window === 'undefined') return
  if (window.history.state?.from === 'world') {
    window.history.back()
    return
  }
  navigate('/')
}
