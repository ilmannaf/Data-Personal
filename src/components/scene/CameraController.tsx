import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { GROUND_Y, SPAWN, surfaceHeightAt, treeColliders } from '../../game/layout'
import { stations, type PlayerState, type StationId } from '../../game/world'

type CameraControllerProps = {
  playerStateRef: RefObject<PlayerState>
  focusId: StationId | null
}

const MIN_PITCH = 0.46
const MAX_PITCH = 0.72
const START_PITCH = 0.58
const MIN_DISTANCE = 6.4
const MAX_DISTANCE = 13.6
const START_DISTANCE = 9.6
const TARGET_SMOOTHING = 5.4
const CAMERA_SMOOTHING = 6.4
const COLLISION_SMOOTHING = 20

function cameraClear(position: THREE.Vector3) {
  const ground = surfaceHeightAt(position.x, position.z)
  if (position.y < ground + 0.6) return false
  if (position.y > GROUND_Y + 7) return true
  if (position.y < GROUND_Y + 5.8) {
    for (const station of stations) {
      if (
        Math.hypot(position.x - station.position.x, position.z - station.position.z) <
        station.collisionRadius + 0.9
      ) {
        return false
      }
    }
  }
  for (const tree of treeColliders) {
    if (Math.hypot(position.x - tree.x, position.z - tree.z) < tree.radius + 0.55) return false
  }
  return true
}

export default function CameraController({ playerStateRef, focusId }: CameraControllerProps) {
  const { camera, gl, size } = useThree()
  const rigRef = useRef({
    yaw: Math.PI / 4,
    pitch: START_PITCH,
    distance: START_DISTANCE,
    targetDistance: START_DISTANCE,
    target: new THREE.Vector3(
      SPAWN.x,
      surfaceHeightAt(SPAWN.x, SPAWN.z) + 1.45,
      SPAWN.z,
    ),
    velocity: { x: 0, z: 0 },
    lastPlayer: { x: SPAWN.x, z: SPAWN.z },
  })

  const temps = useMemo(
    () => ({
      desiredTarget: new THREE.Vector3(),
      desiredCamera: new THREE.Vector3(),
      resolved: new THREE.Vector3(),
      fallback: new THREE.Vector3(),
    }),
    [],
  )

  useEffect(() => {
    const rig = rigRef.current
    const horizontal = Math.cos(rig.pitch) * rig.distance
    camera.position.set(
      rig.target.x + Math.sin(rig.yaw) * horizontal,
      rig.target.y + Math.sin(rig.pitch) * rig.distance,
      rig.target.z + Math.cos(rig.yaw) * horizontal,
    )
    camera.lookAt(rig.target)
  }, [camera])

  useEffect(() => {
    const element = gl.domElement
    const pointers = new Map<number, { x: number; y: number }>()
    let pinchDistance = 0

    const handlePointerDown = (event: PointerEvent) => {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (pointers.size === 2) {
        const [first, second] = [...pointers.values()]
        pinchDistance = Math.hypot(first.x - second.x, first.y - second.y)
      }
      element.setPointerCapture?.(event.pointerId)
    }

    const handlePointerMove = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId)
      if (!previous) return
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      const rig = rigRef.current
      if (pointers.size === 1) {
        const dx = event.clientX - previous.x
        const dy = event.clientY - previous.y
        rig.yaw -= dx * 0.0045
        rig.pitch = THREE.MathUtils.clamp(rig.pitch + dy * 0.0034, MIN_PITCH, MAX_PITCH)
        return
      }
      if (pointers.size === 2) {
        const [first, second] = [...pointers.values()]
        const distance = Math.hypot(first.x - second.x, first.y - second.y)
        if (pinchDistance > 0 && distance > 0) {
          rig.targetDistance = THREE.MathUtils.clamp(
            rig.targetDistance * (pinchDistance / distance),
            MIN_DISTANCE,
            MAX_DISTANCE,
          )
        }
        pinchDistance = distance
      }
    }

    const handlePointerUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId)
      if (pointers.size < 2) pinchDistance = 0
    }

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      rigRef.current.targetDistance = THREE.MathUtils.clamp(
        rigRef.current.targetDistance * Math.exp(event.deltaY * 0.0011),
        MIN_DISTANCE,
        MAX_DISTANCE,
      )
    }

    element.addEventListener('pointerdown', handlePointerDown)
    element.addEventListener('pointermove', handlePointerMove)
    element.addEventListener('pointerup', handlePointerUp)
    element.addEventListener('pointercancel', handlePointerUp)
    element.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      element.removeEventListener('pointerdown', handlePointerDown)
      element.removeEventListener('pointermove', handlePointerMove)
      element.removeEventListener('pointerup', handlePointerUp)
      element.removeEventListener('pointercancel', handlePointerUp)
      element.removeEventListener('wheel', handleWheel)
    }
  }, [gl])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1)
    const rig = rigRef.current
    const player = playerStateRef.current.current
    const safeDelta = Math.max(delta, 1e-4)

    const velocityX = (player.x - rig.lastPlayer.x) / safeDelta
    const velocityZ = (player.z - rig.lastPlayer.z) / safeDelta
    const velocityBlend = 1 - Math.exp(-delta * 5)
    rig.velocity.x += (velocityX - rig.velocity.x) * velocityBlend
    rig.velocity.z += (velocityZ - rig.velocity.z) * velocityBlend
    rig.lastPlayer.x = player.x
    rig.lastPlayer.z = player.z

    const focus = focusId ? stations.find((station) => station.id === focusId) : undefined
    const desiredTarget = temps.desiredTarget
    if (focus) {
      const ground = surfaceHeightAt(focus.position.x, focus.position.z)
      desiredTarget.set(focus.position.x, ground + 1.7, focus.position.z)
      if (size.width <= 900) {
        desiredTarget.y = ground + 0.85
      } else {
        desiredTarget.x += Math.cos(rig.yaw) * 2.1
        desiredTarget.z -= Math.sin(rig.yaw) * 2.1
      }
    } else {
      const ground = surfaceHeightAt(player.x, player.z)
      const leadX = THREE.MathUtils.clamp(rig.velocity.x * 0.32, -1.4, 1.4)
      const leadZ = THREE.MathUtils.clamp(rig.velocity.z * 0.32, -1.4, 1.4)
      desiredTarget.set(player.x + leadX, ground + 1.45, player.z + leadZ)
    }

    rig.target.lerp(desiredTarget, 1 - Math.exp(-delta * TARGET_SMOOTHING))
    rig.distance += (rig.targetDistance - rig.distance) * (1 - Math.exp(-delta * 6))

    const horizontal = Math.cos(rig.pitch) * rig.distance
    temps.desiredCamera.set(
      rig.target.x + Math.sin(rig.yaw) * horizontal,
      rig.target.y + Math.sin(rig.pitch) * rig.distance,
      rig.target.z + Math.cos(rig.yaw) * horizontal,
    )

    let resolved = temps.desiredCamera
    if (!cameraClear(temps.desiredCamera)) {
      resolved = temps.fallback
      let found = false
      for (let step = 1; step <= 16; step += 1) {
        const t = 1 - step / 16
        if (t < 0.12) break
        temps.resolved.copy(rig.target).lerp(temps.desiredCamera, t)
        if (cameraClear(temps.resolved)) {
          resolved.copy(temps.resolved)
          found = true
          break
        }
      }
      if (!found) {
        resolved.copy(rig.target)
        resolved.y += 1.7
      }
    }

    const closeness = resolved.distanceTo(rig.target) / Math.max(rig.distance, 0.001)
    const smoothing = closeness < 0.9 ? COLLISION_SMOOTHING : CAMERA_SMOOTHING
    camera.position.lerp(resolved, 1 - Math.exp(-delta * smoothing))
    camera.lookAt(rig.target)
  })

  return null
}
