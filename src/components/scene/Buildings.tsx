import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { GROUND_Y } from '../../game/layout'
import { stations, type Station, type StationId } from '../../game/stations'
import { MAT, padMaterial } from './materials'

type BuildingsProps = {
  hoveredId: StationId | null
  selectedId: StationId | null
  onHover: (id: StationId | null) => void
  onSelect: (id: StationId) => void
}

function LanternPost({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0.27, z]}>
      <mesh position={[0, 0.52, 0]} material={MAT.woodDark} castShadow>
        <cylinderGeometry args={[0.055, 0.08, 1.04, 6]} />
      </mesh>
      <mesh position={[0, 1.08, 0.06]} material={MAT.woodDark} castShadow>
        <boxGeometry args={[0.28, 0.05, 0.08]} />
      </mesh>
      <mesh position={[0, 0.98, 0.1]} material={MAT.lantern}>
        <sphereGeometry args={[0.1, 8, 6]} />
      </mesh>
      <mesh position={[0, 1.1, 0.1]} material={MAT.woodDark}>
        <coneGeometry args={[0.13, 0.08, 6]} />
      </mesh>
    </group>
  )
}

function HomeModel({ color }: { color: string }) {
  const smokeRefs = useRef<(THREE.Mesh | null)[]>([])
  const flagRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    smokeRefs.current.forEach((puff, index) => {
      if (!puff) return
      const phase = (time * 0.28 + index / 3) % 1
      puff.position.set(
        0.74 + phase * 0.3 + Math.sin(time * 0.9 + index * 2.1) * 0.07,
        3.64 + phase * 0.72,
        -0.34 + phase * 0.16,
      )
      puff.scale.setScalar(0.15 + phase * 0.36)
      const material = puff.material as THREE.MeshBasicMaterial
      material.opacity = Math.sin(Math.min(1, phase * 1.1) * Math.PI) * 0.5
    })
    if (flagRef.current) flagRef.current.rotation.y = -0.25 + Math.sin(time * 1.7) * 0.22
  })

  return (
    <group>
      <mesh position={[0, 0.44, 0]} material={MAT.stone} castShadow receiveShadow>
        <cylinderGeometry args={[1.3, 1.44, 0.34, 10]} />
      </mesh>
      <mesh position={[0, 1.34, 0]} material={MAT.creamLight} castShadow receiveShadow>
        <cylinderGeometry args={[1.14, 1.24, 1.46, 10]} />
      </mesh>
      <mesh position={[0, 2.1, 0]} material={MAT.creamDeep} castShadow>
        <cylinderGeometry args={[1.6, 1.66, 0.12, 10]} />
      </mesh>
      <mesh position={[0, 2.72, 0]} castShadow>
        <coneGeometry args={[1.62, 1.32, 10]} />
        <meshStandardMaterial color={color} roughness={0.88} flatShading />
      </mesh>

      <mesh position={[0, 1.09, 1.19]} material={MAT.wood} castShadow>
        <boxGeometry args={[0.52, 0.96, 0.12]} />
      </mesh>
      <mesh position={[-0.31, 1.12, 1.18]} material={MAT.coral} castShadow>
        <boxGeometry args={[0.1, 1.06, 0.16]} />
      </mesh>
      <mesh position={[0.31, 1.12, 1.18]} material={MAT.coral} castShadow>
        <boxGeometry args={[0.1, 1.06, 0.16]} />
      </mesh>
      <mesh position={[0, 1.64, 1.18]} material={MAT.coral} castShadow>
        <boxGeometry args={[0.74, 0.1, 0.17]} />
      </mesh>
      <mesh position={[0.16, 1.06, 1.27]} material={MAT.gold}>
        <sphereGeometry args={[0.045, 8, 6]} />
      </mesh>
      <mesh position={[0, 0.33, 1.56]} material={MAT.stone} receiveShadow>
        <boxGeometry args={[1.0, 0.12, 0.42]} />
      </mesh>

      {[-0.66, 0.66].map((x) => (
        <group key={x} position={[x, 1.55, 1.08]}>
          <mesh rotation-x={Math.PI / 2} material={MAT.glowWarm}>
            <cylinderGeometry args={[0.2, 0.2, 0.08, 12]} />
          </mesh>
          <mesh position={[0, 0, 0.05]} material={MAT.creamDeep}>
            <torusGeometry args={[0.22, 0.045, 6, 16]} />
          </mesh>
          <mesh position={[0, 0, 0.065]} material={MAT.woodDark}>
            <boxGeometry args={[0.04, 0.36, 0.035]} />
          </mesh>
          <mesh position={[0, 0, 0.065]} material={MAT.woodDark}>
            <boxGeometry args={[0.36, 0.04, 0.035]} />
          </mesh>
        </group>
      ))}

      <mesh position={[0.74, 2.95, -0.34]} material={MAT.stone} castShadow>
        <boxGeometry args={[0.32, 1.05, 0.32]} />
      </mesh>
      <mesh position={[0.74, 3.51, -0.34]} material={MAT.stoneDark} castShadow>
        <boxGeometry args={[0.42, 0.1, 0.42]} />
      </mesh>
      {[0, 1, 2].map((index) => (
        <mesh
          key={index}
          ref={(node) => {
            smokeRefs.current[index] = node
          }}
          material={MAT.smoke[index]}
          position={[0.74, 3.64, -0.34]}
        >
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}

      <LanternPost x={-1.46} z={0.82} />
      <LanternPost x={1.46} z={0.82} />

      <mesh position={[-1.28, 2.15, -0.35]} material={MAT.creamLight} castShadow>
        <cylinderGeometry args={[0.04, 0.055, 3.76, 6]} />
      </mesh>
      <group ref={flagRef} position={[-1.28, 3.6, -0.35]}>
        <mesh position={[0.33, 0, 0]} material={MAT.coral} castShadow>
          <boxGeometry args={[0.62, 0.36, 0.035]} />
        </mesh>
      </group>

      <mesh position={[-1.22, 0.47, 1.08]} material={MAT.leaf} castShadow scale={[1.1, 0.78, 1.0]}>
        <icosahedronGeometry args={[0.34, 1]} />
      </mesh>
      <mesh position={[1.26, 0.46, 1.02]} material={MAT.leafDark} castShadow scale={[1.05, 0.74, 1.0]}>
        <icosahedronGeometry args={[0.31, 1]} />
      </mesh>
    </group>
  )
}

function AboutModel({ color }: { color: string }) {
  const gableGeometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.98, 0)
    shape.lineTo(0.98, 0)
    shape.lineTo(0, 1.86)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, { depth: 1.46, bevelEnabled: false })
  }, [])

  return (
    <group>
      <mesh position={[0, 0.4, 0]} material={MAT.stone} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.28, 2.0]} />
      </mesh>
      <mesh geometry={gableGeometry} position={[0, 0.54, -0.73]} castShadow receiveShadow>
        <meshStandardMaterial color="#f7edd7" roughness={0.94} flatShading />
      </mesh>
      <mesh position={[0.55, 1.5, 0]} rotation-z={0.517} castShadow>
        <boxGeometry args={[0.16, 2.46, 2.02]} />
        <meshStandardMaterial color={color} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[-0.55, 1.5, 0]} rotation-z={-0.517} castShadow>
        <boxGeometry args={[0.16, 2.46, 2.02]} />
        <meshStandardMaterial color={color} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 2.58, 0]} material={MAT.creamLight} castShadow>
        <boxGeometry args={[0.22, 0.15, 2.12]} />
      </mesh>

      <mesh position={[0, 1.0, 0.77]} material={MAT.wood} castShadow>
        <boxGeometry args={[0.48, 0.92, 0.12]} />
      </mesh>
      <mesh position={[-0.28, 1.02, 0.77]} material={MAT.creamDeep} castShadow>
        <boxGeometry args={[0.09, 1.0, 0.15]} />
      </mesh>
      <mesh position={[0.28, 1.02, 0.77]} material={MAT.creamDeep} castShadow>
        <boxGeometry args={[0.09, 1.0, 0.15]} />
      </mesh>
      <mesh position={[0, 1.55, 0.77]} material={MAT.creamDeep} castShadow>
        <boxGeometry args={[0.66, 0.1, 0.16]} />
      </mesh>
      <mesh position={[0.15, 1.0, 0.85]} material={MAT.gold}>
        <sphereGeometry args={[0.04, 8, 6]} />
      </mesh>
      <mesh position={[0, 0.34, 1.08]} material={MAT.stone} receiveShadow>
        <boxGeometry args={[0.84, 0.12, 0.4]} />
      </mesh>

      <group position={[0, 1.76, 0.78]}>
        <mesh rotation-x={Math.PI / 2} material={MAT.glowWarm}>
          <cylinderGeometry args={[0.2, 0.2, 0.08, 12]} />
        </mesh>
        <mesh position={[0, 0, 0.03]} material={MAT.woodDark}>
          <torusGeometry args={[0.23, 0.042, 6, 16]} />
        </mesh>
        <mesh position={[0, 0, 0.06]} material={MAT.woodDark}>
          <boxGeometry args={[0.04, 0.38, 0.035]} />
        </mesh>
        <mesh position={[0, 0, 0.06]} material={MAT.woodDark}>
          <boxGeometry args={[0.38, 0.04, 0.035]} />
        </mesh>
      </group>

      <mesh position={[-0.52, 2.12, -0.32]} material={MAT.stone} castShadow>
        <boxGeometry args={[0.28, 1.05, 0.28]} />
      </mesh>
      <mesh position={[-0.52, 2.68, -0.32]} material={MAT.stoneDark} castShadow>
        <boxGeometry args={[0.36, 0.09, 0.36]} />
      </mesh>

      <LanternPost x={1.3} z={1.06} />

      <mesh position={[-1.18, 0.44, 1.04]} material={MAT.leaf} castShadow scale={[1.1, 0.78, 1.0]}>
        <icosahedronGeometry args={[0.34, 1]} />
      </mesh>
      <mesh position={[1.1, 0.43, 1.02]} material={MAT.leafDark} castShadow scale={[1.0, 0.72, 0.95]}>
        <icosahedronGeometry args={[0.3, 1]} />
      </mesh>
    </group>
  )
}

function SkillsModel() {
  const meridianRef = useRef<THREE.Group>(null)
  const beaconRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    if (meridianRef.current) meridianRef.current.rotation.y = time * 0.18
    if (beaconRef.current) beaconRef.current.scale.setScalar(1 + Math.sin(time * 3.1) * 0.16)
  })

  return (
    <group>
      <mesh position={[0, 0.93, 0]} material={MAT.creamLight} castShadow receiveShadow>
        <cylinderGeometry args={[1.14, 1.28, 1.32, 10]} />
      </mesh>
      <mesh position={[0, 0.62, 0]} material={MAT.mintDark} castShadow>
        <cylinderGeometry args={[1.26, 1.31, 0.14, 10]} />
      </mesh>
      <mesh position={[0, 1.6, 0]} material={MAT.creamDeep} castShadow>
        <cylinderGeometry args={[1.18, 1.2, 0.1, 10]} />
      </mesh>
      <mesh position={[0, 1.65, 0]} material={MAT.dome} castShadow receiveShadow>
        <sphereGeometry args={[1.08, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>

      <group ref={meridianRef} position={[0, 1.65, 0]}>
        <mesh material={MAT.goldSoft}>
          <torusGeometry args={[1.095, 0.038, 6, 26, Math.PI]} />
        </mesh>
        <mesh material={MAT.goldSoft} rotation-y={Math.PI / 2}>
          <torusGeometry args={[1.095, 0.038, 6, 26, Math.PI]} />
        </mesh>
      </group>

      <group position={[0.42, 2.62, 0.12]} rotation-z={-0.95}>
        <mesh material={MAT.antenna} castShadow>
          <sphereGeometry args={[0.17, 8, 6]} />
        </mesh>
        <mesh position={[0, 0.5, 0]} material={MAT.gold} castShadow>
          <cylinderGeometry args={[0.1, 0.14, 1.45, 8]} />
        </mesh>
        <mesh position={[0, 1.22, 0]} material={MAT.goldDark}>
          <cylinderGeometry args={[0.16, 0.16, 0.14, 8]} />
        </mesh>
        <mesh position={[0, 1.3, 0]} material={MAT.glowWarm}>
          <cylinderGeometry args={[0.11, 0.11, 0.03, 8]} />
        </mesh>
      </group>

      <mesh position={[-0.62, 3.0, -0.35]} material={MAT.antenna} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 1.25, 6]} />
      </mesh>
      <mesh ref={beaconRef} position={[-0.62, 3.68, -0.35]} material={MAT.glowCoral}>
        <sphereGeometry args={[0.1, 8, 6]} />
      </mesh>

      <mesh position={[0, 1.28, 1.1]} material={MAT.tealDark} castShadow>
        <boxGeometry args={[0.86, 0.44, 0.12]} />
      </mesh>
      <mesh position={[0, 1.28, 1.17]} material={MAT.screenCyan}>
        <boxGeometry args={[0.7, 0.3, 0.04]} />
      </mesh>
      {[
        [1.34, 0.42, -0.1],
        [1.28, 0.28, -0.16],
        [1.22, 0.34, -0.12],
      ].map(([y, width, x], index) => (
        <mesh key={index} position={[x, y, 1.195]} material={MAT.tealDark}>
          <boxGeometry args={[width, 0.032, 0.02]} />
        </mesh>
      ))}
      <mesh position={[0, 0.62, 1.19]} material={MAT.tealDark} castShadow>
        <boxGeometry args={[0.42, 0.68, 0.12]} />
      </mesh>
      <mesh position={[0.14, 0.64, 1.26]} material={MAT.gold}>
        <sphereGeometry args={[0.03, 8, 6]} />
      </mesh>
      <mesh position={[0, 0.33, 1.4]} material={MAT.stone} receiveShadow>
        <boxGeometry args={[0.74, 0.12, 0.36]} />
      </mesh>
    </group>
  )
}

function ProjectsModel() {
  const beaconRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (beaconRef.current) beaconRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3.4) * 0.15)
  })

  return (
    <group>
      <mesh position={[0, 0.36, 0]} material={MAT.stone} castShadow receiveShadow>
        <boxGeometry args={[2.24, 0.2, 1.86]} />
      </mesh>
      <mesh position={[0, 0.52, 0]} material={MAT.creamDeep} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.12, 1.64]} />
      </mesh>
      <mesh position={[0, 1.29, -0.06]} material={MAT.creamLight} castShadow receiveShadow>
        <boxGeometry args={[1.74, 1.42, 1.38]} />
      </mesh>
      <mesh position={[-0.24, 2.41, -0.14]} material={MAT.creamLight} castShadow receiveShadow>
        <boxGeometry args={[1.16, 0.82, 1.24]} />
      </mesh>
      <mesh position={[0, 2.07, -0.06]} material={MAT.stone} castShadow>
        <boxGeometry args={[1.88, 0.14, 1.52]} />
      </mesh>
      <mesh position={[-0.24, 2.88, -0.14]} material={MAT.cobalt} castShadow>
        <boxGeometry args={[1.32, 0.12, 1.36]} />
      </mesh>

      <mesh position={[-0.3, 1.34, 0.64]} material={MAT.cobaltDark} castShadow>
        <boxGeometry args={[1.06, 0.94, 0.08]} />
      </mesh>
      <mesh position={[-0.3, 1.34, 0.69]} material={MAT.paleBlue}>
        <boxGeometry args={[0.9, 0.78, 0.06]} />
      </mesh>
      <mesh position={[-0.3, 1.34, 0.725]} material={MAT.cobaltDark}>
        <boxGeometry args={[0.045, 0.8, 0.03]} />
      </mesh>
      <mesh position={[-0.3, 1.34, 0.725]} material={MAT.cobaltDark}>
        <boxGeometry args={[0.92, 0.045, 0.03]} />
      </mesh>

      <mesh position={[-0.24, 2.43, 0.49]} material={MAT.cobaltDark} castShadow>
        <boxGeometry args={[0.62, 0.42, 0.08]} />
      </mesh>
      <mesh position={[-0.24, 2.43, 0.535]} material={MAT.paleBlue}>
        <boxGeometry args={[0.5, 0.3, 0.06]} />
      </mesh>
      <mesh position={[-0.24, 2.43, 0.57]} material={MAT.cobaltDark}>
        <boxGeometry args={[0.035, 0.32, 0.025]} />
      </mesh>

      <mesh position={[0.56, 1.02, 0.63]} material={MAT.creamDeep} castShadow>
        <boxGeometry args={[0.54, 0.92, 0.1]} />
      </mesh>
      <mesh position={[0.56, 1.0, 0.68]} material={MAT.tealDark} castShadow>
        <boxGeometry args={[0.42, 0.82, 0.12]} />
      </mesh>
      <mesh position={[0.56, 1.16, 0.745]} material={MAT.paleBlue}>
        <boxGeometry args={[0.1, 0.34, 0.03]} />
      </mesh>
      <mesh position={[0.7, 1.0, 0.75]} material={MAT.gold}>
        <sphereGeometry args={[0.03, 8, 6]} />
      </mesh>
      <mesh position={[0, 0.34, 1.12]} material={MAT.stone} receiveShadow>
        <boxGeometry args={[0.82, 0.14, 0.44]} />
      </mesh>

      <mesh position={[-0.65, 3.22, -0.2]} material={MAT.antenna} castShadow>
        <cylinderGeometry args={[0.03, 0.045, 0.6, 6]} />
      </mesh>
      <mesh ref={beaconRef} position={[-0.65, 3.58, -0.2]} material={MAT.glowCoral}>
        <sphereGeometry args={[0.085, 8, 6]} />
      </mesh>

      <group position={[-1.12, 0.27, 1.06]} rotation={[-0.1, 0.32, 0]}>
        <mesh position={[-0.24, 0.57, 0.1]} material={MAT.woodDark} castShadow>
          <boxGeometry args={[0.055, 1.18, 0.055]} />
        </mesh>
        <mesh position={[0.24, 0.57, 0.1]} material={MAT.woodDark} castShadow>
          <boxGeometry args={[0.055, 1.18, 0.055]} />
        </mesh>
        <mesh position={[0, 1.16, 0.04]} material={MAT.woodDark} castShadow>
          <boxGeometry args={[0.62, 0.7, 0.07]} />
        </mesh>
        <mesh position={[0, 1.16, 0.085]} material={MAT.creamLight}>
          <boxGeometry args={[0.52, 0.6, 0.03]} />
        </mesh>
        <mesh position={[0, 1.35, 0.11]} material={MAT.coral}>
          <boxGeometry args={[0.4, 0.12, 0.025]} />
        </mesh>
        <mesh position={[0, 1.19, 0.11]} material={MAT.gold}>
          <boxGeometry args={[0.4, 0.12, 0.025]} />
        </mesh>
        <mesh position={[0, 1.03, 0.11]} material={MAT.mint}>
          <boxGeometry args={[0.4, 0.12, 0.025]} />
        </mesh>
        <mesh position={[0, 0.84, 0.08]} material={MAT.woodLight} castShadow>
          <boxGeometry args={[0.62, 0.06, 0.14]} />
        </mesh>
      </group>
    </group>
  )
}

function ExperienceModel({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0.32, 0]} material={MAT.woodDark} castShadow receiveShadow>
        <cylinderGeometry args={[1.7, 1.76, 0.1, 8]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} material={MAT.woodLight} castShadow receiveShadow>
        <cylinderGeometry args={[1.6, 1.68, 0.12, 8]} />
      </mesh>
      {[
        [-1.02, -0.88],
        [1.02, -0.88],
        [-1.02, 0.88],
        [1.02, 0.88],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 1.28, z]} material={MAT.creamLight} castShadow>
          <cylinderGeometry args={[0.08, 0.105, 1.62, 6]} />
        </mesh>
      ))}
      <mesh position={[0, 2.13, -0.88]} material={MAT.woodDark} castShadow>
        <boxGeometry args={[2.35, 0.11, 0.13]} />
      </mesh>
      <mesh position={[0, 2.13, 0.88]} material={MAT.woodDark} castShadow>
        <boxGeometry args={[2.35, 0.11, 0.13]} />
      </mesh>
      <mesh position={[-1.02, 2.13, 0]} material={MAT.woodDark} castShadow>
        <boxGeometry args={[0.13, 0.11, 2.12]} />
      </mesh>
      <mesh position={[1.02, 2.13, 0]} material={MAT.woodDark} castShadow>
        <boxGeometry args={[0.13, 0.11, 2.12]} />
      </mesh>
      <mesh position={[-1.02, 0.84, 0]} material={MAT.woodLight} castShadow>
        <boxGeometry args={[0.06, 0.07, 1.52]} />
      </mesh>
      <mesh position={[1.02, 0.84, 0]} material={MAT.woodLight} castShadow>
        <boxGeometry args={[0.06, 0.07, 1.52]} />
      </mesh>
      <group scale={[1, 1, 0.82]}>
        <mesh position={[0, 2.59, 0]} rotation-y={Math.PI / 4} castShadow>
          <coneGeometry args={[1.75, 0.92, 4]} />
          <meshStandardMaterial color={color} roughness={0.9} flatShading />
        </mesh>
      </group>
      <mesh position={[0, 3.07, 0]} material={MAT.gold}>
        <sphereGeometry args={[0.09, 8, 6]} />
      </mesh>

      <mesh position={[0, 2.0, 0]} material={MAT.woodDark}>
        <cylinderGeometry args={[0.018, 0.018, 0.3, 5]} />
      </mesh>
      <mesh position={[0, 1.74, 0]} material={MAT.lantern}>
        <sphereGeometry args={[0.15, 10, 8]} />
      </mesh>
      <mesh position={[0, 1.9, 0]} material={MAT.woodDark}>
        <coneGeometry args={[0.17, 0.12, 6]} />
      </mesh>

      <group position={[0.28, 0.47, -0.18]}>
        <mesh position={[0, 0.39, 0]} material={MAT.woodDark} castShadow>
          <cylinderGeometry args={[0.08, 0.13, 0.78, 6]} />
        </mesh>
        <mesh position={[0, 0.82, 0]} material={MAT.woodLight} castShadow>
          <cylinderGeometry args={[0.68, 0.62, 0.09, 8]} />
        </mesh>
        <mesh position={[0, 0.885, 0]} material={MAT.creamLight}>
          <cylinderGeometry args={[0.36, 0.36, 0.03, 12]} />
        </mesh>
        <mesh position={[0.18, 0.96, 0.06]} material={MAT.coral}>
          <coneGeometry args={[0.05, 0.13, 5]} />
        </mesh>
        <mesh position={[-0.12, 0.96, 0.15]} material={MAT.mint}>
          <coneGeometry args={[0.05, 0.13, 5]} />
        </mesh>
        <mesh position={[-0.02, 0.96, -0.16]} material={MAT.cobalt}>
          <coneGeometry args={[0.05, 0.13, 5]} />
        </mesh>
      </group>

      <group position={[-1.02, 0.27, 1.08]}>
        <mesh position={[0, 0.61, 0]} material={MAT.woodDark} castShadow>
          <cylinderGeometry args={[0.055, 0.075, 1.22, 6]} />
        </mesh>
        <mesh position={[0.12, 1.12, 0]} rotation-y={0.15} material={MAT.coral} castShadow>
          <boxGeometry args={[0.55, 0.15, 0.055]} />
        </mesh>
        <mesh position={[-0.1, 0.92, 0.04]} rotation-y={-0.35} material={MAT.mint} castShadow>
          <boxGeometry args={[0.5, 0.15, 0.055]} />
        </mesh>
        <mesh position={[0.06, 0.72, -0.02]} rotation-y={0.55} material={MAT.cobalt} castShadow>
          <boxGeometry args={[0.45, 0.15, 0.055]} />
        </mesh>
      </group>
    </group>
  )
}

function AchievementsModel() {
  const starRef = useRef<THREE.Mesh>(null)
  const pedimentGeometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-1.1, 0)
    shape.lineTo(1.1, 0)
    shape.lineTo(0, 0.62)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, { depth: 1.6, bevelEnabled: false })
  }, [])

  useFrame(({ clock }, delta) => {
    if (!starRef.current) return
    starRef.current.rotation.y += delta * 1.15
    starRef.current.position.y = 1.92 + Math.sin(clock.elapsedTime * 1.8) * 0.045
  })

  return (
    <group>
      <mesh position={[0, 0.34, 0]} material={MAT.stone} castShadow receiveShadow>
        <boxGeometry args={[2.32, 0.14, 1.66]} />
      </mesh>
      <mesh position={[0, 0.48, 0]} material={MAT.creamDeep} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.14, 1.48]} />
      </mesh>
      <mesh position={[0, 0.59, -0.02]} material={MAT.creamLight} receiveShadow>
        <boxGeometry args={[1.86, 0.08, 1.24]} />
      </mesh>
      <mesh position={[0, 1.32, -0.64]} material={MAT.cream} castShadow receiveShadow>
        <boxGeometry args={[2.0, 1.5, 0.18]} />
      </mesh>
      <mesh position={[-0.91, 1.32, -0.02]} material={MAT.cream} castShadow receiveShadow>
        <boxGeometry args={[0.18, 1.5, 1.25]} />
      </mesh>
      <mesh position={[0.91, 1.32, -0.02]} material={MAT.cream} castShadow receiveShadow>
        <boxGeometry args={[0.18, 1.5, 1.25]} />
      </mesh>
      <mesh position={[0, 1.31, -0.53]} material={MAT.niche} receiveShadow>
        <boxGeometry args={[1.7, 1.38, 0.08]} />
      </mesh>

      {[-0.84, -0.31, 0.31, 0.84].map((x) => (
        <group key={x} position={[x, 0, 0.68]}>
          <mesh position={[0, 0.6, 0]} material={MAT.creamLight} castShadow>
            <boxGeometry args={[0.26, 0.09, 0.26]} />
          </mesh>
          <mesh position={[0, 1.32, 0]} material={MAT.creamLight} castShadow>
            <cylinderGeometry args={[0.105, 0.13, 1.36, 8]} />
          </mesh>
          <mesh position={[0, 2.04, 0]} material={MAT.creamLight} castShadow>
            <boxGeometry args={[0.28, 0.1, 0.28]} />
          </mesh>
        </group>
      ))}

      {[-0.55, 0, 0.55].map((x) => (
        <group key={x} position={[x, 1.42, -0.47]}>
          <mesh material={MAT.gold} castShadow>
            <boxGeometry args={[0.36, 0.46, 0.06]} />
          </mesh>
          <mesh position={[0, 0, 0.04]} material={MAT.creamDeep}>
            <boxGeometry args={[0.28, 0.38, 0.05]} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 0.8, 0.08]} material={MAT.stone} castShadow>
        <cylinderGeometry args={[0.2, 0.25, 0.34, 8]} />
      </mesh>
      <group position={[0, 0.99, 0.08]}>
        <mesh position={[0, 0.04, 0]} material={MAT.goldDark}>
          <cylinderGeometry args={[0.14, 0.17, 0.08, 8]} />
        </mesh>
        <mesh position={[0, 0.17, 0]} material={MAT.gold}>
          <cylinderGeometry args={[0.035, 0.05, 0.18, 6]} />
        </mesh>
        <mesh position={[0, 0.36, 0]} material={MAT.gold}>
          <cylinderGeometry args={[0.13, 0.06, 0.26, 8]} />
        </mesh>
        <mesh position={[0, 0.49, 0]} rotation-x={Math.PI / 2} material={MAT.gold}>
          <torusGeometry args={[0.135, 0.025, 5, 14]} />
        </mesh>
      </group>
      <mesh ref={starRef} position={[0, 1.92, 0.12]} material={MAT.gold} castShadow>
        <octahedronGeometry args={[0.2, 0]} />
      </mesh>

      <mesh position={[0, 2.2, 0]} material={MAT.creamLight} castShadow>
        <boxGeometry args={[2.2, 0.22, 1.56]} />
      </mesh>
      <mesh position={[0, 2.33, 0]} material={MAT.gold}>
        <boxGeometry args={[2.24, 0.06, 1.6]} />
      </mesh>
      <mesh geometry={pedimentGeometry} position={[0, 2.36, -0.8]} castShadow>
        <meshStandardMaterial color="#f8f0de" roughness={0.92} flatShading />
      </mesh>
      <mesh position={[0, 2.59, 0.81]} rotation-x={Math.PI / 2} material={MAT.gold}>
        <cylinderGeometry args={[0.17, 0.17, 0.1, 12]} />
      </mesh>
      <mesh position={[0, 2.59, 0.87]} rotation-x={Math.PI / 2} material={MAT.goldDark}>
        <cylinderGeometry args={[0.1, 0.1, 0.04, 12]} />
      </mesh>
      <mesh position={[0, 3.03, 0]} material={MAT.gold}>
        <sphereGeometry args={[0.1, 8, 6]} />
      </mesh>
      <mesh position={[0, 0.34, 1.02]} material={MAT.stone} receiveShadow>
        <boxGeometry args={[0.86, 0.12, 0.34]} />
      </mesh>
    </group>
  )
}

function ContactModel({ color }: { color: string }) {
  const beaconRef = useRef<THREE.Group>(null)
  const beamGeometry = useMemo(() => {
    const geometry = new THREE.ConeGeometry(0.34, 1.8, 10, 1, true)
    geometry.translate(0, -0.9, 0)
    return geometry
  }, [])
  const radiiBottom = [0.94, 0.84, 0.74, 0.64]
  const radiiTop = [0.86, 0.76, 0.66, 0.56]

  useFrame((_, delta) => {
    if (beaconRef.current) beaconRef.current.rotation.y += Math.min(delta, 0.1) * 0.45
  })

  return (
    <group>
      <mesh position={[0, 0.45, 0]} material={MAT.stone} castShadow receiveShadow>
        <cylinderGeometry args={[1.08, 1.24, 0.36, 8]} />
      </mesh>
      <mesh position={[0, 0.68, 0]} material={MAT.creamDeep} castShadow>
        <cylinderGeometry args={[1.1, 1.12, 0.12, 8]} />
      </mesh>

      {radiiTop.map((top, index) => (
        <mesh
          key={index}
          position={[0, 0.66 + 0.44 * index + 0.22, 0]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[top, radiiBottom[index], 0.44, 8]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? '#f6ecd7' : color}
            roughness={0.9}
            flatShading
          />
        </mesh>
      ))}
      <mesh position={[0, 2.46, 0]} material={MAT.gold} castShadow>
        <cylinderGeometry args={[0.6, 0.63, 0.08, 8]} />
      </mesh>

      <mesh position={[0, 2.5, 0]} material={MAT.tealMid} castShadow>
        <cylinderGeometry args={[1.02, 0.6, 0.2, 8]} />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2 + Math.PI / 8
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.88, 2.75, Math.sin(angle) * 0.88]}
            material={MAT.tealDark}
            castShadow
          >
            <cylinderGeometry args={[0.035, 0.04, 0.3, 5]} />
          </mesh>
        )
      })}
      <mesh position={[0, 2.92, 0]} rotation-x={Math.PI / 2} material={MAT.tealDark}>
        <torusGeometry args={[0.88, 0.04, 5, 24]} />
      </mesh>

      <mesh position={[0, 2.93, 0]} material={MAT.glowWarm}>
        <cylinderGeometry args={[0.58, 0.64, 0.66, 8]} />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 0.61, 2.94, Math.sin(angle) * 0.61]}
            material={MAT.tealDark}
          >
            <cylinderGeometry args={[0.032, 0.032, 0.68, 5]} />
          </mesh>
        )
      })}
      <mesh position={[0, 3.3, 0]} material={MAT.tealDark} castShadow>
        <cylinderGeometry args={[0.7, 0.66, 0.09, 8]} />
      </mesh>

      <group ref={beaconRef} position={[0, 2.93, 0]}>
        <mesh geometry={beamGeometry} material={MAT.beam} rotation-z={Math.PI / 2} />
        <mesh geometry={beamGeometry} material={MAT.beam} rotation-y={Math.PI} rotation-z={Math.PI / 2} />
      </group>

      <mesh position={[0, 3.72, 0]} castShadow>
        <coneGeometry args={[0.84, 0.76, 8]} />
        <meshStandardMaterial color={color} roughness={0.88} flatShading />
      </mesh>
      <mesh position={[0, 4.22, 0]} material={MAT.gold}>
        <cylinderGeometry args={[0.035, 0.035, 0.3, 6]} />
      </mesh>
      <mesh position={[0, 4.42, 0]} material={MAT.gold}>
        <sphereGeometry args={[0.09, 8, 6]} />
      </mesh>

      {[
        [0.1, 1.3, 0.8, 0.085],
        [0.08, 1.86, 0.69, 0.075],
        [-0.06, 2.2, 0.6, 0.065],
      ].map(([x, y, z, radius], index) => (
        <group key={index} position={[x, y, z]}>
          <mesh rotation-x={Math.PI / 2} material={MAT.glowWarm}>
            <cylinderGeometry args={[radius, radius, 0.06, 8]} />
          </mesh>
          <mesh position={[0, 0, 0.01]} material={MAT.creamDeep}>
            <torusGeometry args={[radius + 0.03, 0.025, 5, 12]} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 1.03, 0.82]} material={MAT.tealDark} castShadow>
        <boxGeometry args={[0.42, 0.78, 0.12]} />
      </mesh>
      <mesh position={[-0.25, 1.03, 0.83]} material={MAT.creamLight} castShadow>
        <boxGeometry args={[0.08, 0.88, 0.1]} />
      </mesh>
      <mesh position={[0.25, 1.03, 0.83]} material={MAT.creamLight} castShadow>
        <boxGeometry args={[0.08, 0.88, 0.1]} />
      </mesh>
      <mesh position={[0, 1.45, 0.83]} material={MAT.creamLight} castShadow>
        <boxGeometry args={[0.58, 0.08, 0.12]} />
      </mesh>
      <mesh position={[0.14, 1.02, 0.9]} material={MAT.gold}>
        <sphereGeometry args={[0.03, 8, 6]} />
      </mesh>
      <mesh position={[0, 0.33, 1.15]} material={MAT.stone} receiveShadow>
        <boxGeometry args={[0.72, 0.12, 0.38]} />
      </mesh>

      <group position={[1.18, 0.27, 1.02]} rotation-y={-0.35}>
        <mesh position={[0, 0.41, 0]} material={MAT.woodDark} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 0.82, 6]} />
        </mesh>
        <mesh position={[0, 1.0, 0]} material={MAT.cobalt} castShadow>
          <boxGeometry args={[0.36, 0.24, 0.5]} />
        </mesh>
        <mesh position={[0, 1.14, 0]} material={MAT.cobaltDark} castShadow>
          <boxGeometry args={[0.42, 0.05, 0.56]} />
        </mesh>
        <mesh position={[0, 1.02, 0.255]} material={MAT.creamLight}>
          <boxGeometry args={[0.24, 0.035, 0.02]} />
        </mesh>
        <mesh position={[0.2, 1.12, 0.08]} material={MAT.coral}>
          <boxGeometry args={[0.035, 0.2, 0.035]} />
        </mesh>
        <mesh position={[0.29, 1.19, 0.08]} material={MAT.coral}>
          <boxGeometry args={[0.16, 0.1, 0.03]} />
        </mesh>
      </group>
    </group>
  )
}

function StationModel({ station }: { station: Station }) {
  switch (station.kind) {
    case 'home':
      return <HomeModel color={station.color} />
    case 'house':
      return <AboutModel color={station.color} />
    case 'lab':
      return <SkillsModel />
    case 'studio':
      return <ProjectsModel />
    case 'grove':
      return <ExperienceModel color={station.color} />
    case 'museum':
      return <AchievementsModel />
    case 'tower':
      return <ContactModel color={station.color} />
  }
}

function StationBuilding({
  station,
  hovered,
  active,
  onHover,
  onSelect,
}: {
  station: Station
  hovered: boolean
  active: boolean
  onHover: (id: StationId | null) => void
  onSelect: (id: StationId) => void
}) {
  const groupRef = useRef<THREE.Group>(null)
  const pad = useMemo(() => padMaterial(station.color, active || hovered), [station.color, active, hovered])
  const targetScale = hovered ? 1.045 : active ? 1.028 : 1

  useEffect(() => () => pad.dispose(), [pad])

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return
    const next = THREE.MathUtils.lerp(group.scale.x, targetScale, 1 - Math.exp(-delta * 8))
    group.scale.setScalar(next)
  })

  const yaw =
    station.id === 'home' ? Math.PI / 4 : Math.atan2(-station.position.x, -station.position.z)

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    document.body.style.cursor = ''
    onSelect(station.id)
  }
  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    document.body.style.cursor = 'pointer'
    onHover(station.id)
  }
  const handleOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    document.body.style.cursor = ''
    onHover(null)
  }

  return (
    <group
      ref={groupRef}
      position={[station.position.x, GROUND_Y, station.position.z]}
      rotation-y={yaw}
    >
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.05, 2.14, 0.2, 8]} />
        <primitive object={pad} attach="material" />
      </mesh>
      <mesh position={[0, 0.225, 0]} receiveShadow>
        <cylinderGeometry args={[1.74, 1.8, 0.06, 8]} />
        <primitive object={pad} attach="material" />
      </mesh>
      <StationModel station={station} />
      <mesh
        position={[0, 2.1, 0]}
        onClick={handleClick}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
      >
        <cylinderGeometry args={[2.02, 2.02, 4.2, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

export default function Buildings({ hoveredId, selectedId, onHover, onSelect }: BuildingsProps) {
  return (
    <group>
      {stations.map((station) => (
        <StationBuilding
          key={station.id}
          station={station}
          hovered={hoveredId === station.id}
          active={selectedId === station.id}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}
