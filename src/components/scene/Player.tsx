import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { islandAudio } from '../../audio/ambient'
import { GROUND_Y, SPAWN, surfaceHeightAt } from '../../game/layout'
import {
  cameraRelativeDirection,
  findNearbyStation,
  movePlayer,
  type PlayerInput,
  type PlayerState,
  type StationId,
} from '../../game/world'
import { MAT } from './materials'

const SKIN = new THREE.MeshStandardMaterial({ color: '#ecb995', roughness: 0.84, flatShading: true })
const EYE = new THREE.MeshStandardMaterial({ color: '#233f3a', roughness: 0.5 })

type PlayerProps = {
  inputRef: RefObject<PlayerInput>
  playerStateRef: RefObject<PlayerState>
  paused: boolean
  onNearbyChange: (id: StationId | undefined) => void
}

function Leg({
  side,
  legRef,
}: {
  side: 'left' | 'right'
  legRef: RefObject<THREE.Group | null>
}) {
  return (
    <group ref={legRef} position={[side === 'left' ? -0.15 : 0.15, 0.5, 0]} rotation-z={side === 'left' ? -0.025 : 0.025}>
      <mesh position={[0, -0.44, 0.045]} material={MAT.woodDark} castShadow>
        <boxGeometry args={[0.16, 0.1, 0.27]} />
      </mesh>
      <mesh position={[0, -0.29, 0]} material={SKIN} castShadow>
        <capsuleGeometry args={[0.065, 0.16, 4, 8]} />
      </mesh>
      <mesh position={[0, -0.06, 0]} material={MAT.tealMid} castShadow>
        <boxGeometry args={[0.17, 0.2, 0.19]} />
      </mesh>
    </group>
  )
}

function Arm({
  side,
  armRef,
}: {
  side: 'left' | 'right'
  armRef: RefObject<THREE.Group | null>
}) {
  return (
    <group
      ref={armRef}
      position={[side === 'left' ? -0.32 : 0.32, 1.13, 0]}
      rotation-z={side === 'left' ? -0.12 : 0.12}
    >
      <mesh position={[0, -0.17, 0]} material={MAT.creamLight} castShadow>
        <capsuleGeometry args={[0.065, 0.22, 4, 8]} />
      </mesh>
      <mesh position={[0, -0.36, 0]} material={SKIN} castShadow>
        <sphereGeometry args={[0.075, 8, 6]} />
      </mesh>
    </group>
  )
}

export default function Player({ inputRef, playerStateRef, paused, onNearbyChange }: PlayerProps) {
  const groupRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Group>(null)
  const legLeftRef = useRef<THREE.Group>(null)
  const legRightRef = useRef<THREE.Group>(null)
  const armLeftRef = useRef<THREE.Group>(null)
  const armRightRef = useRef<THREE.Group>(null)
  const positionRef = useRef({ x: SPAWN.x, z: SPAWN.z })
  const yawRef = useRef(Math.PI / 4)
  const cycleRef = useRef(0)
  const moveBlendRef = useRef(0)
  const stepDistanceRef = useRef(0)
  const lastNearbyRef = useRef<StationId | undefined>(undefined)
  const forwardVec = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1)
    const position = positionRef.current
    let moving = false

    if (!paused) {
      const { keys, joystick } = inputRef.current
      const forwardInput =
        (keys.has('w') || keys.has('arrowup') ? 1 : 0) -
        (keys.has('s') || keys.has('arrowdown') ? 1 : 0) -
        joystick.z
      const rightInput =
        (keys.has('d') || keys.has('arrowright') ? 1 : 0) -
        (keys.has('a') || keys.has('arrowleft') ? 1 : 0) +
        joystick.x
      const magnitude = Math.hypot(forwardInput, rightInput)

      if (magnitude > 0.01) {
        const cameraDirection = state.camera.getWorldDirection(forwardVec)
        const direction = cameraRelativeDirection(
          { forward: forwardInput, right: rightInput },
          { x: cameraDirection.x, z: cameraDirection.z },
        )
        const analog = Math.min(1, magnitude)
        const next = movePlayer(position, direction, delta * analog)
        const movedDistance = Math.hypot(next.x - position.x, next.z - position.z)
        if (movedDistance > 1e-5) {
          moving = true
          position.x = next.x
          position.z = next.z
          const targetYaw = Math.atan2(direction.x, direction.z)
          const difference = Math.atan2(
            Math.sin(targetYaw - yawRef.current),
            Math.cos(targetYaw - yawRef.current),
          )
          yawRef.current += difference * (1 - Math.exp(-delta * 11))
          stepDistanceRef.current += movedDistance
          if (stepDistanceRef.current >= 1.35) {
            stepDistanceRef.current = 0
            islandAudio.footstep()
          }
        }
      }
    }

    moveBlendRef.current += ((moving ? 1 : 0) - moveBlendRef.current) * (1 - Math.exp(-delta * 9))
    const blend = moveBlendRef.current
    cycleRef.current += delta * (2.2 + blend * 8.4)
    const cycle = cycleRef.current

    if (groupRef.current) {
      groupRef.current.position.set(position.x, surfaceHeightAt(position.x, position.z), position.z)
      groupRef.current.rotation.y = yawRef.current
    }
    if (bodyRef.current) {
      bodyRef.current.position.y =
        blend * Math.abs(Math.sin(cycle)) * 0.055 + (1 - blend) * Math.sin(cycle * 0.6) * 0.01
      bodyRef.current.rotation.x = blend * 0.07
      bodyRef.current.rotation.z = Math.sin(cycle) * 0.024 * blend
    }
    if (legLeftRef.current) legLeftRef.current.rotation.x = Math.sin(cycle) * 0.62 * blend
    if (legRightRef.current) legRightRef.current.rotation.x = -Math.sin(cycle) * 0.62 * blend
    if (armLeftRef.current) armLeftRef.current.rotation.x = -Math.sin(cycle) * 0.48 * blend
    if (armRightRef.current) armRightRef.current.rotation.x = Math.sin(cycle) * 0.48 * blend

    playerStateRef.current.current = { x: position.x, z: position.z }
    playerStateRef.current.moving = moving

    const nearby = findNearbyStation(position)?.id
    if (nearby !== lastNearbyRef.current) {
      lastNearbyRef.current = nearby
      onNearbyChange(nearby)
    }
  })

  return (
    <group ref={groupRef} position={[SPAWN.x, GROUND_Y, SPAWN.z]} scale={0.76}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.025}>
        <ringGeometry args={[0.46, 0.54, 28]} />
        <meshBasicMaterial color="#fff7df" transparent opacity={0.62} depthWrite={false} />
      </mesh>
      <group ref={bodyRef}>
        <Leg side="left" legRef={legLeftRef} />
        <Leg side="right" legRef={legRightRef} />

        <mesh position={[0, 0.58, 0]} material={MAT.tealMid} castShadow>
          <cylinderGeometry args={[0.235, 0.25, 0.22, 10]} />
        </mesh>
        <mesh position={[0, 0.69, 0]} rotation-x={Math.PI / 2} material={MAT.woodDark}>
          <torusGeometry args={[0.24, 0.026, 5, 14]} />
        </mesh>
        <mesh position={[0, 0.95, 0]} material={MAT.creamLight} castShadow>
          <capsuleGeometry args={[0.24, 0.28, 4, 10]} />
        </mesh>

        <mesh position={[-0.14, 1.0, 0.225]} material={MAT.woodDark}>
          <boxGeometry args={[0.055, 0.34, 0.025]} />
        </mesh>
        <mesh position={[0.14, 1.0, 0.225]} material={MAT.woodDark}>
          <boxGeometry args={[0.055, 0.34, 0.025]} />
        </mesh>

        <mesh position={[0, 0.94, -0.29]} material={MAT.coral} castShadow>
          <boxGeometry args={[0.38, 0.42, 0.2]} />
        </mesh>
        <mesh position={[0, 1.19, -0.3]} rotation-z={Math.PI / 2} material={MAT.goldSoft} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.46, 8]} />
        </mesh>
        <mesh position={[0, 0.84, -0.4]} material={MAT.creamDeep}>
          <boxGeometry args={[0.26, 0.16, 0.06]} />
        </mesh>

        <Arm side="left" armRef={armLeftRef} />
        <Arm side="right" armRef={armRightRef} />

        <mesh position={[0, 1.33, 0]} rotation-x={Math.PI / 2} material={MAT.coral} castShadow>
          <torusGeometry args={[0.155, 0.06, 6, 16]} />
        </mesh>
        <mesh position={[0.13, 1.14, -0.18]} rotation-z={-0.16} material={MAT.coral} castShadow>
          <boxGeometry args={[0.11, 0.36, 0.055]} />
        </mesh>

        <group position={[0, 1.51, 0]}>
          <mesh material={SKIN} castShadow>
            <sphereGeometry args={[0.235, 14, 10]} />
          </mesh>
          <mesh position={[-0.232, -0.01, 0]} material={SKIN}>
            <sphereGeometry args={[0.055, 8, 6]} />
          </mesh>
          <mesh position={[0.232, -0.01, 0]} material={SKIN}>
            <sphereGeometry args={[0.055, 8, 6]} />
          </mesh>
          <mesh position={[0, -0.025, 0.235]} material={SKIN}>
            <sphereGeometry args={[0.036, 8, 6]} />
          </mesh>
          <mesh position={[-0.085, 0.05, 0.205]} material={EYE}>
            <sphereGeometry args={[0.028, 8, 6]} />
          </mesh>
          <mesh position={[0.085, 0.05, 0.205]} material={EYE}>
            <sphereGeometry args={[0.028, 8, 6]} />
          </mesh>

          <mesh position={[0, 0.2, 0]} material={MAT.creamLight} castShadow>
            <cylinderGeometry args={[0.37, 0.4, 0.055, 14]} />
          </mesh>
          <mesh position={[0, 0.3, 0]} material={MAT.creamLight} castShadow>
            <cylinderGeometry args={[0.24, 0.27, 0.2, 12]} />
          </mesh>
          <mesh position={[0, 0.235, 0]} material={MAT.coral}>
            <cylinderGeometry args={[0.265, 0.275, 0.065, 12]} />
          </mesh>
          <mesh position={[0, 0.4, 0]} scale={[1, 0.35, 1]} material={MAT.creamLight}>
            <sphereGeometry args={[0.24, 12, 6]} />
          </mesh>
          <mesh position={[0, 0.3, 0.264]} material={MAT.gold}>
            <sphereGeometry args={[0.036, 8, 6]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
