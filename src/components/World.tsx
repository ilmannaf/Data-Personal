import { Canvas, useFrame } from '@react-three/fiber'
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import type { PlayerInput, PlayerState, StationId } from '../game/world'
import Buildings from './scene/Buildings'
import CameraController from './scene/CameraController'
import Clouds from './scene/Clouds'
import Foliage from './scene/Foliage'
import Island from './scene/Island'
import { LabelProjector, StationLabels, type LabelRefs } from './scene/StationLabels'
import Player from './scene/Player'
import Water from './scene/Water'

export type WorldProps = {
  active?: boolean
  inputRef: RefObject<PlayerInput>
  playerStateRef: RefObject<PlayerState>
  focusId: StationId | null
  nearbyId: StationId | undefined
  onSelect: (id: StationId) => void
  onNearbyChange: (id: StationId | undefined) => void
  onReady: () => void
}

function useCompactWorld() {
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches,
  )

  useEffect(() => {
    const query = window.matchMedia('(max-width: 900px)')
    const update = () => setCompact(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return compact
}

function Lighting({ compact }: { compact: boolean }) {
  const shadowSize = compact ? 1024 : 2048
  return (
    <>
      <hemisphereLight args={['#f2fbf3', '#b08a63', 0.85]} />
      <ambientLight intensity={0.28} color="#fff3dd" />
      <directionalLight
        position={[-34, 54, 28]}
        intensity={2.35}
        color="#fff1d4"
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-64}
        shadow-camera-right={64}
        shadow-camera-top={64}
        shadow-camera-bottom={-64}
        shadow-camera-near={8}
        shadow-camera-far={180}
        shadow-bias={-0.0005}
        shadow-normalBias={0.035}
      />
    </>
  )
}

function SceneReady({ onReady }: { onReady: () => void }) {
  const framesRef = useRef(0)
  const doneRef = useRef(false)

  useFrame(() => {
    if (doneRef.current) return
    framesRef.current += 1
    if (framesRef.current >= 2) {
      doneRef.current = true
      onReady()
    }
  })

  return null
}

function WorldScene({
  inputRef,
  playerStateRef,
  focusId,
  onSelect,
  onNearbyChange,
  onReady,
  labelRefs,
  hoveredId,
  onHover,
  compact,
}: Pick<
  WorldProps,
  'inputRef' | 'playerStateRef' | 'focusId' | 'onSelect' | 'onNearbyChange' | 'onReady'
> & {
  labelRefs: LabelRefs
  hoveredId: StationId | null
  onHover: (id: StationId | null) => void
  compact: boolean
}) {
  return (
    <>
      <color attach="background" args={['#b7e6dd']} />
      <fog attach="fog" args={['#b7e6dd', 74, 172]} />
      <Lighting compact={compact} />
      <Island />
      <Water />
      <Foliage />
      <Clouds />
      <Buildings
        hoveredId={hoveredId}
        selectedId={focusId}
        onHover={onHover}
        onSelect={onSelect}
      />
      <Player
        inputRef={inputRef}
        playerStateRef={playerStateRef}
        paused={focusId !== null}
        onNearbyChange={onNearbyChange}
      />
      <CameraController playerStateRef={playerStateRef} focusId={focusId} />
      <LabelProjector labelRefs={labelRefs} />
      <SceneReady onReady={onReady} />
    </>
  )
}

export default function World(props: WorldProps) {
  const compact = useCompactWorld()
  const labelRefs: LabelRefs = useRef(new Map<StationId, HTMLButtonElement>())
  const [hoveredId, setHoveredId] = useState<StationId | null>(null)

  const handleHover = useCallback((id: StationId | null) => setHoveredId(id), [])

  useEffect(() => {
    if (props.focusId) {
      setHoveredId(null)
      document.body.style.cursor = ''
    }
  }, [props.focusId])

  useEffect(
    () => () => {
      document.body.style.cursor = ''
    },
    [],
  )

  return (
    <div className="world-stage">
      <Canvas
        shadows
        frameloop={props.active === false ? 'never' : 'always'}
        dpr={compact ? [1, 1.25] : [1, 1.6]}
        camera={{ position: [8, 7.4, 8], fov: 46, near: 0.4, far: 420 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NeutralToneMapping
          gl.toneMappingExposure = 1.02
          gl.shadowMap.type = THREE.PCFSoftShadowMap
        }}
        style={{ position: 'absolute', inset: 0, touchAction: 'none' }}
      >
        <WorldScene
          inputRef={props.inputRef}
          playerStateRef={props.playerStateRef}
          focusId={props.focusId}
          onSelect={props.onSelect}
          onNearbyChange={props.onNearbyChange}
          onReady={props.onReady}
          labelRefs={labelRefs}
          hoveredId={hoveredId}
          onHover={handleHover}
          compact={compact}
        />
      </Canvas>
      <StationLabels
        labelRefs={labelRefs}
        selectedId={props.focusId}
        nearbyId={props.nearbyId}
        hoveredId={hoveredId}
        onSelect={props.onSelect}
      />
    </div>
  )
}
