import { OrbitControls } from '@react-three/drei/core/OrbitControls.js'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { SPAWN } from '../../game/layout'
import { stations, type PlayerState, type StationId } from '../../game/world'

type CameraControllerProps = {
  playerStateRef: RefObject<PlayerState>
  focusId: StationId | null
}

function computeZoom(width: number, height: number) {
  if (width < 640) return THREE.MathUtils.clamp(width / 35, 9.2, 13)
  return THREE.MathUtils.clamp(Math.min(width / 46, height / 35), 14, 27)
}

export default function CameraController({ playerStateRef, focusId }: CameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const { camera, size } = useThree()
  const forwardVec = useMemo(() => new THREE.Vector3(), [])
  const handheld = size.width <= 900

  useEffect(() => {
    const orthographic = camera as THREE.OrthographicCamera
    orthographic.zoom = computeZoom(size.width, size.height)
    orthographic.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current
    if (!controls) return
    const delta = Math.min(rawDelta, 0.1)
    const focus = focusId ? stations.find((station) => station.id === focusId) : undefined

    let targetX = focus ? focus.position.x : playerStateRef.current.current.x
    let targetZ = focus ? focus.position.z : playerStateRef.current.current.z

    if (focus) {
      camera.getWorldDirection(forwardVec)
      const horizontal = Math.hypot(forwardVec.x, forwardVec.z)
      if (horizontal > 1e-4) {
        const forwardX = forwardVec.x / horizontal
        const forwardZ = forwardVec.z / horizontal
        const rightX = -forwardZ
        const rightZ = forwardX
        const zoom = (camera as THREE.OrthographicCamera).zoom

        if (size.width <= 900) {
          const offset = (size.height * 0.27) / zoom
          targetX -= forwardX * offset
          targetZ -= forwardZ * offset
        } else {
          const margin = Math.min(72, Math.max(18, size.width * 0.05))
          const panelWidth = Math.min(430, size.width - 36)
          const offset = (panelWidth + margin) / 2 / zoom
          targetX += rightX * offset
          targetZ += rightZ * offset
        }
      }
    }

    const alpha = 1 - Math.exp(-delta * 4.5)
    const shiftX = (targetX - controls.target.x) * alpha
    const shiftZ = (targetZ - controls.target.z) * alpha
    controls.target.x += shiftX
    controls.target.z += shiftZ
    camera.position.x += shiftX
    camera.position.z += shiftZ
    controls.update()
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[SPAWN.x, 0, SPAWN.z]}
      enablePan={false}
      enableDamping
      dampingFactor={0.075}
      rotateSpeed={0.55}
      minPolarAngle={0.4}
      maxPolarAngle={1.22}
      minZoom={handheld ? 7.5 : 13}
      maxZoom={handheld ? 22 : 36}
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
    />
  )
}
