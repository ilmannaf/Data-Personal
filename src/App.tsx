import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Compass,
  Expand,
  Gamepad2,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Minimize2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  type LucideIcon,
} from 'lucide-react'
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ErrorInfo,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { islandAudio } from './audio/ambient'
import LoadingScreen from './components/LoadingScreen'
import LogoMark from './components/LogoMark'
import { projectCards } from './data/projects'
import { SPAWN } from './game/layout'
import {
  findNearbyStation,
  stations,
  type PlayerInput,
  type PlayerState,
  type Station,
  type StationId,
} from './game/world'
import './styles.css'

const World = lazy(() => import('./components/World'))

const INITIAL_NEARBY = findNearbyStation(SPAWN)?.id
const MOVEMENT_KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'])
const KEY_BY_CODE: Record<string, string> = {
  KeyW: 'w',
  KeyA: 'a',
  KeyS: 's',
  KeyD: 'd',
  KeyE: 'e',
  ArrowUp: 'arrowup',
  ArrowDown: 'arrowdown',
  ArrowLeft: 'arrowleft',
  ArrowRight: 'arrowright',
}

function keyFromEvent(event: KeyboardEvent) {
  return KEY_BY_CODE[event.code] ?? event.key.toLowerCase()
}
const CHANNEL_ICONS: Record<string, LucideIcon> = {
  Email: Mail,
  GitHub: Github,
  LinkedIn: Linkedin,
  Instagram: Instagram,
}

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function WebGLFallback() {
  return (
    <div className="fallback-world" role="status">
      <div className="fallback-sun" />
      <div className="fallback-island fallback-island--back" />
      <div className="fallback-island fallback-island--front">
        <span className="fallback-house">
          <i />
          <b />
        </span>
        <span className="fallback-tree fallback-tree--one" />
        <span className="fallback-tree fallback-tree--two" />
      </div>
      <div className="fallback-copy">
        <span>WORLD VIEW</span>
        <strong>Your browser can’t render the 3D island.</strong>
        <small>Use the Explore map menu to open every section without WebGL.</small>
      </div>
    </div>
  )
}

class WorldErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D world could not be rendered', error, info)
    this.props.onError()
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

function Joystick({ inputRef, disabled }: { inputRef: RefObject<PlayerInput>; disabled: boolean }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const pointerId = useRef<number | null>(null)

  useEffect(() => {
    if (!disabled) return
    pointerId.current = null
    inputRef.current.joystick = { x: 0, z: 0 }
    setKnob({ x: 0, y: 0 })
  }, [disabled, inputRef])

  useEffect(
    () => () => {
      inputRef.current.joystick = { x: 0, z: 0 }
    },
    [inputRef],
  )

  const update = (event: ReactPointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const dx = event.clientX - (bounds.left + bounds.width / 2)
    const dy = event.clientY - (bounds.top + bounds.height / 2)
    const radius = bounds.width * 0.34
    const length = Math.hypot(dx, dy)
    const scale = length > radius ? radius / length : 1
    const x = dx * scale
    const y = dy * scale
    setKnob({ x, y })
    inputRef.current.joystick = { x: x / radius, z: y / radius }
  }

  const release = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return
    pointerId.current = null
    inputRef.current.joystick = { x: 0, z: 0 }
    setKnob({ x: 0, y: 0 })
  }

  return (
    <div
      className="joystick"
      role="group"
      aria-label="Touch movement joystick"
      onPointerDown={(event) => {
        if (disabled) return
        pointerId.current = event.pointerId
        event.currentTarget.setPointerCapture(event.pointerId)
        update(event)
      }}
      onPointerMove={(event) => {
        if (pointerId.current === event.pointerId) update(event)
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <span className="joystick-ring">
        <i style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      </span>
      <span className="joystick-caption">MOVE</span>
    </div>
  )
}

function DetailPanel({ station, onClose }: { station: Station; onClose: () => void }) {
  const [projectIndex, setProjectIndex] = useState<number | null>(null)
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true })
  }, [])

  const isProjects = station.id === 'projects'
  const isContact = station.id === 'contact'
  const activeProject = projectIndex === null ? null : projectCards[projectIndex]
  const titleId = `panel-title-${station.id}`

  return (
    <motion.aside
      ref={panelRef}
      className="info-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      tabIndex={-1}
      initial={{ opacity: 0, y: 20, scale: 0.975, filter: 'blur(5px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: 12, scale: 0.98, filter: 'blur(3px)' }}
      transition={{ duration: 0.34, ease: [0.19, 1, 0.22, 1] }}
    >
      <div className="panel-grain" aria-hidden="true" />
      <header className="panel-head">
        <div className="panel-heading-wrap">
          <span
            className="panel-icon"
            style={{ '--station-color': station.color } as CSSProperties}
          >
            <MapPin size={18} strokeWidth={2.2} />
          </span>
          <div>
            <p className="panel-kicker">
              {activeProject ? 'PROJECT DETAIL' : `${station.shortName.toUpperCase()} · FIELD NOTES`}
            </p>
            <h2 id={titleId}>{activeProject ? activeProject.name : station.name}</h2>
          </div>
        </div>
        <button
          className="icon-button panel-close"
          type="button"
          onClick={onClose}
          aria-label="Close information panel"
        >
          <X size={18} />
        </button>
      </header>

      <div className="panel-body" key={activeProject ? `project-${projectIndex}` : station.id}>
        {activeProject ? (
          <>
            <button
              className="text-back"
              type="button"
              onClick={() => {
                islandAudio.play('back')
                setProjectIndex(null)
              }}
            >
              <ArrowLeft size={15} /> Back to all projects
            </button>
            <span className="placeholder-chip">
              <Sparkles size={13} /> {activeProject.label}
            </span>
            <p className="panel-lead">{activeProject.description}</p>
            <p className="panel-copy">{activeProject.details}</p>
            <div className="project-tools">
              <span>TOOLS / STACK</span>
              <p>{activeProject.tools}</p>
            </div>
            <p className="editable-note">
              Replace this card’s copy in <code>src/data/projects.ts</code> before publishing.
            </p>
          </>
        ) : (
          <>
            <p className="panel-lead">{station.tagline}</p>
            <p className="panel-copy">{station.description}</p>
            {station.editable && !isProjects && (
              <div className="editable-note">
                <span>EDITABLE CONTENT</span>
                <p>
                  Placeholders below are examples. Replace them in{' '}
                  <code>src/game/stations.ts</code> with details you can verify before publishing.
                </p>
              </div>
            )}
            {isProjects ? (
              <div className="project-list" aria-label="Project showcases">
                {projectCards.map((project, index) => (
                  <button
                    className="project-row"
                    type="button"
                    key={project.name}
                    onClick={() => setProjectIndex(index)}
                  >
                    <span className="project-row__index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="project-row__copy">
                      <strong>{project.name}</strong>
                      <small>{project.label}</small>
                    </span>
                    <ArrowUpRight size={17} />
                  </button>
                ))}
                <p className="editable-note">
                  Replace these sample entries in <code>src/data/projects.ts</code> with real
                  projects; no project claims have been supplied.
                </p>
              </div>
            ) : (
              <div className="fact-list">
                {station.facts.map((fact, index) => {
                  const ChannelIcon = CHANNEL_ICONS[fact.heading]
                  const isChannel = isContact && Boolean(ChannelIcon)
                  return (
                    <div className="fact-row" key={fact.heading}>
                      {isChannel ? (
                        <span className="fact-channel" aria-hidden="true">
                          <ChannelIcon size={15} />
                        </span>
                      ) : (
                        <span className="fact-marker" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      )}
                      <div className="fact-content">
                        <div className="fact-heading-row">
                          <strong>{fact.heading}</strong>
                          {isChannel && <span className="channel-chip">Not linked yet</span>}
                        </div>
                        <p>{fact.note}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            {isContact && (
              <p className="contact-hint">
                No contact links are active yet. Replace the placeholders in{' '}
                <code>src/game/stations.ts</code> before publishing, and only add public profiles
                you want visitors to open.
              </p>
            )}
            {station.id === 'home' && (
              <div className="home-signoff">
                <span className="signoff-dot" /> Take a look around — there’s no wrong way.
              </div>
            )}
          </>
        )}
      </div>
      <footer className="panel-foot">
        <span>{station.shortName} / ILMAN’S WORLD</span>
        <span className="panel-foot__spark" aria-hidden="true">
          ✳
        </span>
      </footer>
    </motion.aside>
  )
}

function SoundControl() {
  const [enabled, setEnabled] = useState(islandAudio.isEnabled)

  useEffect(
    () => () => {
      void islandAudio.dispose()
    },
    [],
  )

  const toggle = () => {
    const next = !enabled
    setEnabled(next)
    void islandAudio.setEnabled(next)
  }

  return (
    <button
      className={`icon-button${enabled ? ' is-active' : ''}`}
      type="button"
      onClick={toggle}
      aria-label={enabled ? 'Turn ambient sound off' : 'Turn ambient sound on'}
      aria-pressed={enabled}
      title={enabled ? 'Ambient sound on' : 'Ambient sound off'}
    >
      {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
    </button>
  )
}

function Navigation({
  open,
  onToggle,
  onClose,
  onSelect,
}: {
  open: boolean
  onToggle: () => void
  onClose: () => void
  onSelect: (id: StationId) => void
}) {
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: globalThis.PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) onClose()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open, onClose])

  return (
    <div className="nav-wrap" ref={wrapRef}>
      <button
        className={`nav-trigger${open ? ' is-open' : ''}`}
        type="button"
        aria-expanded={open}
        aria-controls="world-navigation"
        aria-label={open ? 'Close explore menu' : 'Open explore menu'}
        onClick={onToggle}
      >
        <Compass size={17} />
        <span>Explore</span>
        <Menu size={16} className="nav-trigger__menu" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="world-navigation"
            className="world-nav"
            aria-label="World destinations"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
          >
            <div className="world-nav__head">
              <span>CHOOSE A STOP</span>
              <button
                type="button"
                className="nav-close"
                onClick={onClose}
                aria-label="Close explore menu"
              >
                <X size={16} />
              </button>
            </div>
            {stations.map((station, index) => (
              <button
                type="button"
                className="world-nav__item"
                key={station.id}
                onClick={() => onSelect(station.id)}
              >
                <span className="world-nav__index">{String(index).padStart(2, '0')}</span>
                <span>{station.name}</span>
                <ArrowDownRight size={14} />
              </button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  )
}

type AppProps = {
  active?: boolean
  onOpenAbout?: () => void
}

export default function App({ active = true, onOpenAbout }: AppProps) {
  const inputRef = useRef<PlayerInput>({ keys: new Set(), joystick: { x: 0, z: 0 } })
  const playerStateRef = useRef<PlayerState>({
    current: { x: SPAWN.x, z: SPAWN.z },
    moving: false,
  })
  const lastNearbyRef = useRef<StationId | undefined>(INITIAL_NEARBY)
  const [nearbyId, setNearbyId] = useState<StationId | undefined>(INITIAL_NEARBY)
  const [selectedId, setSelectedId] = useState<StationId | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null)
  const [worldReady, setWorldReady] = useState(false)
  const [loading, setLoading] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  const [fullscreenSupported, setFullscreenSupported] = useState(false)

  const selectedStation = useMemo(
    () => stations.find((station) => station.id === selectedId) ?? null,
    [selectedId],
  )
  const nearbyStation = useMemo(
    () => stations.find((station) => station.id === nearbyId) ?? null,
    [nearbyId],
  )

  useEffect(() => {
    const supported = detectWebGL()
    setWebglAvailable(supported)
    if (!supported) setWorldReady(true)
  }, [])

  useEffect(() => {
    setFullscreenSupported(Boolean(document.fullscreenEnabled))
    const update = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  useEffect(() => {
    if (!loading) return
    const id = window.setTimeout(() => setWorldReady(true), 9000)
    return () => window.clearTimeout(id)
  }, [loading])

  useEffect(() => {
    const clearMovement = () => {
      inputRef.current.keys.clear()
      inputRef.current.joystick = { x: 0, z: 0 }
    }
    const handleVisibility = () => {
      if (document.hidden) clearMovement()
    }
    window.addEventListener('blur', clearMovement)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.removeEventListener('blur', clearMovement)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  const finishLoading = useCallback(() => setLoading(false), [])
  const handleWorldReady = useCallback(() => setWorldReady(true), [])
  const handleWorldError = useCallback(() => {
    setWebglAvailable(false)
    setWorldReady(true)
  }, [])

  const updateNearby = useCallback((id: StationId | undefined) => {
    const previous = lastNearbyRef.current
    lastNearbyRef.current = id
    setNearbyId(id)
    if (id && id !== previous) islandAudio.play('near')
  }, [])

  const selectStation = useCallback(
    (id: StationId) => {
      if (id === 'about' && onOpenAbout) {
        islandAudio.play('open')
        inputRef.current.keys.clear()
        inputRef.current.joystick = { x: 0, z: 0 }
        setSelectedId(null)
        setMenuOpen(false)
        onOpenAbout()
        return
      }
      islandAudio.play('open')
      inputRef.current.keys.clear()
      inputRef.current.joystick = { x: 0, z: 0 }
      setSelectedId(id)
      setMenuOpen(false)
    },
    [onOpenAbout],
  )

  useEffect(() => {
    if (active) return
    inputRef.current.keys.clear()
    inputRef.current.joystick = { x: 0, z: 0 }
    setSelectedId(null)
    setMenuOpen(false)
  }, [active])

  useEffect(() => {
    islandAudio.setBackground(!active)
  }, [active])

  const closePanel = useCallback(() => {
    islandAudio.play('close')
    setSelectedId(null)
  }, [])

  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  const exploreNearby = useCallback(() => {
    if (nearbyId) selectStation(nearbyId)
  }, [nearbyId, selectStation])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch (error) {
      console.warn('Fullscreen is not available in this browser', error)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!active) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
      ) {
        return
      }
      const key = keyFromEvent(event)
      if (MOVEMENT_KEYS.has(key)) {
        event.preventDefault()
        if (selectedId) closePanel()
        if (menuOpen) setMenuOpen(false)
        inputRef.current.keys.add(key)
        return
      }
      if (key === 'e') {
        if (event.repeat) return
        if (!selectedId && nearbyId) {
          event.preventDefault()
          selectStation(nearbyId)
        }
        return
      }
      if (key === 'escape') {
        if (selectedId) closePanel()
        setMenuOpen(false)
      }
    }
    const handleKeyUp = (event: KeyboardEvent) => {
      inputRef.current.keys.delete(keyFromEvent(event))
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [active, selectedId, nearbyId, menuOpen, selectStation, closePanel])

  const fallback = <WebGLFallback />
  const loadingReady = worldReady || webglAvailable === false

  return (
    <MotionConfig reducedMotion="user">
      <main
        className={`portfolio-world${selectedId ? ' has-panel' : ''}${menuOpen ? ' has-menu' : ''}`}
      >
        <div className="scene-wrap" role="region" aria-label="Ilman’s interactive miniature island world">
          {webglAvailable === true ? (
            <WorldErrorBoundary fallback={fallback} onError={handleWorldError}>
              <Suspense fallback={fallback}>
                <World
                  active={active}
                  inputRef={inputRef}
                  playerStateRef={playerStateRef}
                  focusId={selectedId}
                  nearbyId={nearbyId}
                  onSelect={selectStation}
                  onNearbyChange={updateNearby}
                  onReady={handleWorldReady}
                />
              </Suspense>
            </WorldErrorBoundary>
          ) : webglAvailable === false ? (
            fallback
          ) : null}
        </div>
        <div className="scene-atmosphere" aria-hidden="true" />

        <header className="topbar">
          <button
            className="brand-lockup"
            type="button"
            onClick={() => selectStation('home')}
            aria-label="Open Ilman’s home introduction"
          >
            <LogoMark />
            <span className="brand-copy">
              <strong>ILMAN</strong>
              <small>INFORMATICS · CREATIVE TECH</small>
            </span>
          </button>
          <div className="top-actions">
            <Navigation
              open={menuOpen}
              onToggle={toggleMenu}
              onClose={closeMenu}
              onSelect={selectStation}
            />
            <span className="action-divider" aria-hidden="true" />
            <SoundControl />
            {fullscreenSupported && (
              <button
                className="icon-button fullscreen-button"
                type="button"
                onClick={() => void toggleFullscreen()}
                aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                title={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              >
                {fullscreen ? <Minimize2 size={18} /> : <Expand size={18} />}
              </button>
            )}
          </div>
        </header>

        <div className="world-status" aria-hidden="true">
          <span className="status-pulse" /> ISLAND 01 <span className="status-slash">/</span> A
          PORTFOLIO IN MOTION
        </div>
        <div className="island-stamp" aria-hidden="true">
          <span>JOURNEY</span>
          <strong>
            OF
            <br />
            IDEAS
          </strong>
          <i>ILMAN’S PERSONAL WORLD</i>
        </div>

        <section className="control-guide" aria-label="Movement controls">
          <div className="guide-heading">
            <Gamepad2 size={16} />
            <span>TAKE A WALK</span>
          </div>
          <div className="key-guide">
            <span className="key-cluster" aria-hidden="true">
              <kbd>W</kbd>
              <kbd>A</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd>
            </span>
            <span>WASD or arrow keys to move</span>
          </div>
          <div className="guide-divider" />
          <div className="guide-row">
            <span className="mouse-glyph" aria-hidden="true">
              <i />
            </span>
            <span>Drag to look, scroll to zoom</span>
          </div>
          <div className="guide-row">
            <kbd className="key-e">E</kbd>
            <span>Explore a nearby place</span>
          </div>
        </section>

        <AnimatePresence>
          {!selectedId && nearbyStation && (
            <motion.button
              className="interaction-prompt"
              type="button"
              onClick={exploreNearby}
              initial={{ opacity: 0, y: 9 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              aria-label={`Explore ${nearbyStation.name}`}
            >
              <span className="prompt-key" aria-hidden="true">
                E
              </span>
              <span className="prompt-copy">
                <small>YOU’RE NEAR</small>
                <strong>Explore {nearbyStation.shortName}</strong>
              </span>
              <ArrowUpRight size={17} />
            </motion.button>
          )}
        </AnimatePresence>

        <div className={`mobile-controls${selectedId ? ' is-hidden' : ''}`}>
          <Joystick inputRef={inputRef} disabled={Boolean(selectedId)} />
          <button
            className="mobile-explore"
            type="button"
            onClick={exploreNearby}
            disabled={!nearbyStation || Boolean(selectedId)}
            aria-label={nearbyStation ? `Explore ${nearbyStation.name}` : 'Move closer to a landmark'}
          >
            <MapPin size={17} />
            <span>{nearbyStation ? 'Explore' : 'Move closer'}</span>
          </button>
        </div>

        <AnimatePresence>
          {selectedStation && (
            <DetailPanel key={selectedStation.id} station={selectedStation} onClose={closePanel} />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {loading && <LoadingScreen ready={loadingReady} onComplete={finishLoading} />}
        </AnimatePresence>

        <footer className="world-footer">
          <span>MUHAMMAD ILMAN NAFIA NURSETYA</span>
          <span>
            MADE TO BE EXPLORED <i>✳</i>
          </span>
        </footer>
      </main>
    </MotionConfig>
  )
}
