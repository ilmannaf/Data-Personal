import { useMemo } from 'react'
import * as THREE from 'three'
import {
  BEACH_RADIUS,
  bridges,
  GRASS_RADIUS,
  GROUND_Y,
  islets,
  paths,
  PLAZA_RADIUS,
  terrainHeightAt,
  WATER_Y,
  type BridgeSpec,
  type IsletSpec,
  type Point,
} from '../../game/layout'
import { MAT } from './materials'

const TURF_PALETTE = ['#8ccd77', '#84c772', '#94d27e', '#7fc26f', '#89ca75'].map(
  (color) => new THREE.Color(color),
)

function buildTurfGeometry() {
  const ring = new THREE.RingGeometry(0.001, GRASS_RADIUS, 112, 40)
  ring.rotateX(-Math.PI / 2)
  const geometry = ring.toNonIndexed()
  ring.dispose()
  const position = geometry.getAttribute('position')
  for (let index = 0; index < position.count; index += 1) {
    position.setY(index, terrainHeightAt(position.getX(index), position.getZ(index)))
  }
  position.needsUpdate = true
  const colors = new Float32Array(position.count * 3)
  for (let index = 0; index < position.count; index += 3) {
    const centerX = (position.getX(index) + position.getX(index + 1) + position.getX(index + 2)) / 3
    const centerZ = (position.getZ(index) + position.getZ(index + 1) + position.getZ(index + 2)) / 3
    const noise =
      Math.sin(centerX * 0.42 + Math.sin(centerZ * 0.24) * 1.4) +
      Math.cos(centerZ * 0.38 - centerX * 0.19) +
      Math.sin((centerX - centerZ) * 0.15) * 0.6
    const color = TURF_PALETTE[Math.abs(Math.floor((noise + 2.6) * 1.15)) % TURF_PALETTE.length]
    for (let vertex = 0; vertex < 3; vertex += 1) {
      const offset = (index + vertex) * 3
      colors[offset] = color.r
      colors[offset + 1] = color.g
      colors[offset + 2] = color.b
    }
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

function buildRibbonGeometry(points: Point[], width: number) {
  const vertices: number[] = []
  const indices: number[] = []
  const half = width / 2
  points.forEach((point, index) => {
    const previous = points[Math.max(0, index - 1)]
    const next = points[Math.min(points.length - 1, index + 1)]
    const tangentX = next.x - previous.x
    const tangentZ = next.z - previous.z
    const length = Math.hypot(tangentX, tangentZ) || 1
    const perpendicularX = -tangentZ / length
    const perpendicularZ = tangentX / length
    const leftX = point.x + perpendicularX * half
    const leftZ = point.z + perpendicularZ * half
    const rightX = point.x - perpendicularX * half
    const rightZ = point.z - perpendicularZ * half
    vertices.push(leftX, terrainHeightAt(leftX, leftZ), leftZ)
    vertices.push(rightX, terrainHeightAt(rightX, rightZ), rightZ)
    if (index < points.length - 1) {
      const base = index * 2
      indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3)
    }
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

function IsletTree({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, GROUND_Y, z]} scale={scale}>
      <mesh position={[0, 0.5, 0]} material={MAT.woodDark} castShadow>
        <cylinderGeometry args={[0.13, 0.2, 1.0, 5]} />
      </mesh>
      <mesh position={[0, 1.36, 0]} material={MAT.leaf} castShadow>
        <icosahedronGeometry args={[0.78, 1]} />
      </mesh>
      <mesh position={[0.32, 1.9, 0.12]} material={MAT.leafDark} castShadow>
        <icosahedronGeometry args={[0.5, 0]} />
      </mesh>
    </group>
  )
}

function WalkableIslet({ islet }: { islet: IsletSpec }) {
  const outward = Math.atan2(islet.x, islet.z)
  const radius = islet.radius
  return (
    <group position={[islet.x, 0, islet.z]}>
      <mesh rotation-x={-Math.PI / 2} position-y={WATER_Y + 0.04}>
        <ringGeometry args={[radius + 1.15, radius + 1.6, 32]} />
        <meshBasicMaterial color="#f2fbf7" transparent opacity={0.52} depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={WATER_Y + 0.035}>
        <ringGeometry args={[radius + 1.8, radius + 2.05, 32]} />
        <meshBasicMaterial color="#e9faf4" transparent opacity={0.32} depthWrite={false} />
      </mesh>

      <mesh position={[0, -1.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius + 1.15, radius + 0.7, 2.5, 16]} />
        <meshStandardMaterial color="#996445" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius + 1.0, radius + 1.16, 1.0, 16]} />
        <meshStandardMaterial color="#c08a5a" roughness={0.97} flatShading />
      </mesh>
      <mesh position={[0, GROUND_Y - 0.075, 0]} receiveShadow>
        <cylinderGeometry args={[radius + 1.06, radius + 1.1, 0.13, 16]} />
        <meshStandardMaterial color="#eedcb0" roughness={1} />
      </mesh>
      <mesh position={[0, GROUND_Y - 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius + 0.1, 0.28, 16]} />
        <meshStandardMaterial color="#88c877" roughness={1} flatShading />
      </mesh>

      <group rotation-y={outward}>
        <group position={[0, 0, radius * 0.32]}>
          <mesh position={[0, GROUND_Y + 0.05, 0]} material={MAT.woodLight} castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.12, 1.9]} />
          </mesh>
          {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => (
            <mesh key={x} position={[x, GROUND_Y + 0.36, 0.82]} material={MAT.woodDark} castShadow>
              <boxGeometry args={[0.07, 0.6, 0.07]} />
            </mesh>
          ))}
          <mesh position={[0, GROUND_Y + 0.64, 0.82]} material={MAT.woodDark} castShadow>
            <boxGeometry args={[2.62, 0.07, 0.08]} />
          </mesh>

          <group position={[-0.78, GROUND_Y + 0.12, -0.2]}>
            <mesh position={[0, 0.32, 0]} rotation-z={0.12} material={MAT.antenna} castShadow>
              <cylinderGeometry args={[0.035, 0.05, 0.72, 6]} />
            </mesh>
            <mesh position={[0, 0.72, 0]} rotation-x={-0.7} rotation-z={0.2} material={MAT.tealDark} castShadow>
              <cylinderGeometry args={[0.075, 0.11, 0.62, 8]} />
            </mesh>
          </group>

          <group position={[0.85, GROUND_Y + 0.1, -0.3]}>
            <mesh position={[0, 0.3, 0]} material={MAT.woodDark} castShadow>
              <boxGeometry args={[1.0, 0.08, 0.36]} />
            </mesh>
            <mesh position={[-0.4, 0.14, 0]} material={MAT.woodDark}>
              <boxGeometry args={[0.08, 0.3, 0.3]} />
            </mesh>
            <mesh position={[0.4, 0.14, 0]} material={MAT.woodDark}>
              <boxGeometry args={[0.08, 0.3, 0.3]} />
            </mesh>
            <mesh position={[0, 0.5, -0.16]} material={MAT.woodDark} castShadow>
              <boxGeometry args={[1.0, 0.34, 0.06]} />
            </mesh>
          </group>

          <group position={[-1.28, GROUND_Y + 0.1, -0.55]}>
            <mesh position={[0, 1.1, 0]} material={MAT.creamLight} castShadow>
              <cylinderGeometry args={[0.035, 0.05, 2.2, 6]} />
            </mesh>
            <mesh position={[0.3, 1.95, 0]} material={MAT.coral} castShadow>
              <boxGeometry args={[0.55, 0.32, 0.03]} />
            </mesh>
          </group>
        </group>

        <IsletTree x={radius - 0.75} z={0.2} scale={1.05} />
        <IsletTree x={-(radius - 0.85)} z={0.6} scale={0.86} />
      </group>
    </group>
  )
}

function Bridge({ bridge }: { bridge: BridgeSpec }) {
  const islet = islets.find((item) => item.id === bridge.isletId)!
  const distance = Math.hypot(islet.x, islet.z)
  const dirX = islet.x / distance
  const dirZ = islet.z / distance
  const startRadius = GRASS_RADIUS - 1
  const endRadius = distance - islet.radius + 0.5
  const length = endRadius - startRadius
  const middleRadius = (startRadius + endRadius) / 2
  const supportHeight = GROUND_Y - WATER_Y + 0.4
  const railPosts = Math.max(2, Math.round(length / 1.7))
  const plankLines = Math.max(4, Math.round(length / 1.05))
  return (
    <group
      position={[dirX * middleRadius, GROUND_Y, dirZ * middleRadius]}
      rotation-y={bridge.angle}
    >
      <mesh position={[0, 0, 0]} material={MAT.woodLight} castShadow receiveShadow>
        <boxGeometry args={[2.15, 0.12, length]} />
      </mesh>
      {Array.from({ length: plankLines }, (_, index) => (
        <mesh
          key={`plank-${index}`}
          position={[0, 0.062, -length / 2 + ((index + 0.5) * length) / plankLines]}
          material={MAT.woodDark}
        >
          <boxGeometry args={[2.08, 0.012, 0.045]} />
        </mesh>
      ))}
      {[-0.92, 0.92].map((x) =>
        Array.from({ length: railPosts + 1 }, (_, index) => (
          <mesh
            key={`post-${x}-${index}`}
            position={[x, 0.34, -length / 2 + (index * length) / railPosts]}
            material={MAT.woodDark}
            castShadow
          >
            <boxGeometry args={[0.075, 0.62, 0.075]} />
          </mesh>
        )),
      )}
      {[-0.92, 0.92].map((x) => (
        <mesh key={`rail-${x}`} position={[x, 0.64, 0]} material={MAT.woodDark} castShadow>
          <boxGeometry args={[0.06, 0.075, length]} />
        </mesh>
      ))}
      {[-0.78, 0.78].map((x) =>
        [-length / 2 + 1, length / 2 - 1].map((z) => (
          <mesh
            key={`support-${x}-${z}`}
            position={[x, -supportHeight / 2 + 0.02, z]}
            material={MAT.woodDark}
            castShadow
          >
            <cylinderGeometry args={[0.09, 0.12, supportHeight, 6]} />
          </mesh>
        )),
      )}
    </group>
  )
}

function HillLookout() {
  const x = 24
  const z = 18
  const baseY = GROUND_Y + terrainHeightAt(x, z)
  return (
    <group position={[x, baseY, z]} rotation-y={-0.7}>
      <mesh position={[0, 0.07, 0]} material={MAT.stone} castShadow receiveShadow>
        <cylinderGeometry args={[1.75, 1.9, 0.16, 12]} />
      </mesh>
      <mesh position={[0, 0.44, 0.3]} material={MAT.woodDark} castShadow>
        <boxGeometry args={[1.15, 0.08, 0.38]} />
      </mesh>
      <mesh position={[-0.42, 0.28, 0.3]} material={MAT.woodDark}>
        <boxGeometry args={[0.08, 0.28, 0.32]} />
      </mesh>
      <mesh position={[0.42, 0.28, 0.3]} material={MAT.woodDark}>
        <boxGeometry args={[0.08, 0.28, 0.32]} />
      </mesh>
      <mesh position={[-0.98, 1.12, -0.4]} material={MAT.creamLight} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 2.2, 6]} />
      </mesh>
      <mesh position={[-0.66, 1.94, -0.4]} material={MAT.mint} castShadow>
        <boxGeometry args={[0.58, 0.34, 0.03]} />
      </mesh>
      <mesh position={[1.05, 0.6, -0.5]} rotation-x={-0.4} rotation-z={-0.2} material={MAT.antenna} castShadow>
        <cylinderGeometry args={[0.045, 0.06, 0.7, 6]} />
      </mesh>
    </group>
  )
}

export default function Island() {
  const turfGeometry = useMemo(buildTurfGeometry, [])
  const ribbons = useMemo(
    () =>
      paths.map((path) => ({
        id: path.id,
        base: buildRibbonGeometry(path.points, path.width * 0.72),
        center: buildRibbonGeometry(path.points, path.width * 0.4),
      })),
    [],
  )

  return (
    <group>
      <mesh geometry={turfGeometry} position-y={GROUND_Y} receiveShadow>
        <meshStandardMaterial vertexColors roughness={1} />
      </mesh>
      <mesh position={[0, GROUND_Y - 0.21, 0]} receiveShadow>
        <cylinderGeometry args={[GRASS_RADIUS, GRASS_RADIUS - 0.18, 0.42, 96, 1, true]} />
        <meshStandardMaterial color="#76b96b" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y - 0.065} receiveShadow>
        <ringGeometry args={[GRASS_RADIUS - 0.06, BEACH_RADIUS, 96, 2]} />
        <meshStandardMaterial color="#eedcb0" roughness={1} />
      </mesh>
      <mesh position={[0, 0.155, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[BEACH_RADIUS + 0.03, BEACH_RADIUS - 0.48, 0.86, 96, 1, true]} />
        <meshStandardMaterial color="#c08a5a" roughness={0.97} flatShading />
      </mesh>
      <mesh position={[0, -0.66, 0]} receiveShadow>
        <cylinderGeometry args={[BEACH_RADIUS - 0.43, BEACH_RADIUS - 1.0, 0.78, 96, 1, true]} />
        <meshStandardMaterial color="#ae7550" roughness={0.98} flatShading />
      </mesh>
      <mesh position={[0, -1.6, 0]}>
        <cylinderGeometry args={[BEACH_RADIUS - 0.95, BEACH_RADIUS - 1.8, 1.1, 96, 1, true]} />
        <meshStandardMaterial color="#996445" roughness={1} flatShading />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y + 0.008} receiveShadow>
        <circleGeometry args={[PLAZA_RADIUS, 44]} />
        <meshStandardMaterial color="#f0dfb6" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y + 0.011} receiveShadow>
        <ringGeometry args={[PLAZA_RADIUS - 0.45, PLAZA_RADIUS, 48]} />
        <meshStandardMaterial color="#e0c690" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y + 0.013} receiveShadow>
        <ringGeometry args={[2.1, 2.24, 40]} />
        <meshStandardMaterial color="#dcc08b" roughness={1} />
      </mesh>

      {ribbons.map((ribbon) => (
        <group key={ribbon.id}>
          <mesh geometry={ribbon.base} position-y={GROUND_Y + 0.014} receiveShadow>
            <meshStandardMaterial color="#ecd5a4" roughness={1} />
          </mesh>
          <mesh geometry={ribbon.center} position-y={GROUND_Y + 0.018} receiveShadow>
            <meshStandardMaterial color="#f5e6be" roughness={1} />
          </mesh>
        </group>
      ))}

      {bridges.map((bridge) => (
        <Bridge key={bridge.id} bridge={bridge} />
      ))}
      {islets.map((islet) => (
        <WalkableIslet key={islet.id} islet={islet} />
      ))}
      <HillLookout />
    </group>
  )
}
