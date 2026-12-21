import { useMemo } from 'react'
import * as THREE from 'three'
import {
  BEACH_RADIUS,
  GRASS_RADIUS,
  GROUND_Y,
  paths,
  PLAZA_RADIUS,
  WATER_Y,
  type Point,
} from '../../game/layout'

const TURF_PALETTE = ['#8ccd77', '#84c772', '#94d27e', '#7fc26f', '#89ca75'].map(
  (color) => new THREE.Color(color),
)

function buildTurfGeometry() {
  const ring = new THREE.RingGeometry(0.001, GRASS_RADIUS, 64, 10)
  ring.rotateX(-Math.PI / 2)
  const geometry = ring.toNonIndexed()
  ring.dispose()
  const position = geometry.getAttribute('position')
  const colors = new Float32Array(position.count * 3)
  for (let index = 0; index < position.count; index += 3) {
    const centerX = (position.getX(index) + position.getX(index + 1) + position.getX(index + 2)) / 3
    const centerZ = (position.getZ(index) + position.getZ(index + 1) + position.getZ(index + 2)) / 3
    const noise =
      Math.sin(centerX * 0.62 + Math.sin(centerZ * 0.35) * 1.4) +
      Math.cos(centerZ * 0.58 - centerX * 0.27) +
      Math.sin((centerX - centerZ) * 0.22) * 0.6
    const color = TURF_PALETTE[Math.abs(Math.floor((noise + 2.6) * 1.15)) % TURF_PALETTE.length]
    for (let vertex = 0; vertex < 3; vertex += 1) {
      const offset = (index + vertex) * 3
      colors[offset] = color.r
      colors[offset + 1] = color.g
      colors[offset + 2] = color.b
    }
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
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
    vertices.push(point.x + perpendicularX * half, 0, point.z + perpendicularZ * half)
    vertices.push(point.x - perpendicularX * half, 0, point.z - perpendicularZ * half)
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

function MiniIslet({
  x,
  z,
  radius,
  flip = false,
}: {
  x: number
  z: number
  radius: number
  flip?: boolean
}) {
  return (
    <group position={[x, WATER_Y, z]}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.035}>
        <ringGeometry args={[radius + 0.06, radius + 0.46, 28]} />
        <meshBasicMaterial color="#f2fbf7" transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.03}>
        <ringGeometry args={[radius + 0.62, radius + 0.78, 28]} />
        <meshBasicMaterial color="#e9faf4" transparent opacity={0.34} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius - 0.32, radius - 0.12, 0.96, 12]} />
        <meshStandardMaterial color="#c08a5a" roughness={0.96} flatShading />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius - 0.28, radius - 0.22, 0.24, 12]} />
        <meshStandardMaterial color="#eedcb0" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 1.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius - 0.46, radius - 0.36, 0.18, 12]} />
        <meshStandardMaterial color="#88c877" roughness={1} flatShading />
      </mesh>
      <group position={[flip ? -0.3 : 0.3, 1.28, flip ? 0.2 : -0.15]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.19, 1.05, 5]} />
          <meshStandardMaterial color="#8f6545" roughness={1} flatShading />
        </mesh>
        <mesh position={[0, 1.34, 0]} castShadow>
          <icosahedronGeometry args={[0.76, 1]} />
          <meshStandardMaterial color="#559d71" roughness={0.94} flatShading />
        </mesh>
        <mesh position={[0.32, 1.82, 0.14]} castShadow>
          <icosahedronGeometry args={[0.46, 0]} />
          <meshStandardMaterial color="#69ae7e" roughness={0.94} flatShading />
        </mesh>
      </group>
      <group position={[flip ? 0.9 : -0.92, 1.28, flip ? -0.45 : 0.5]} scale={0.62}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.15, 0.84, 5]} />
          <meshStandardMaterial color="#8a6043" roughness={1} flatShading />
        </mesh>
        <mesh position={[0, 1.18, 0]} castShadow>
          <icosahedronGeometry args={[0.6, 0]} />
          <meshStandardMaterial color="#4d9469" roughness={0.94} flatShading />
        </mesh>
      </group>
      <mesh position={[flip ? -0.9 : 1.0, 1.46, flip ? 0.55 : 0.35]} rotation={[0.4, 0.3, 0.2]} castShadow>
        <dodecahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color="#c7b49b" roughness={0.96} flatShading />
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
        base: buildRibbonGeometry(path.points, 0.96),
        center: buildRibbonGeometry(path.points, 0.52),
      })),
    [],
  )

  return (
    <group>
      <mesh geometry={turfGeometry} position-y={GROUND_Y} receiveShadow>
        <meshStandardMaterial vertexColors roughness={1} />
      </mesh>
      <mesh position={[0, GROUND_Y - 0.21, 0]} receiveShadow>
        <cylinderGeometry args={[GRASS_RADIUS, GRASS_RADIUS - 0.18, 0.42, 64, 1, true]} />
        <meshStandardMaterial color="#76b96b" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y - 0.065} receiveShadow>
        <ringGeometry args={[GRASS_RADIUS - 0.06, BEACH_RADIUS, 64, 2]} />
        <meshStandardMaterial color="#eedcb0" roughness={1} />
      </mesh>
      <mesh position={[0, 0.155, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[BEACH_RADIUS + 0.03, BEACH_RADIUS - 0.48, 0.86, 64, 1, true]} />
        <meshStandardMaterial color="#c08a5a" roughness={0.97} flatShading />
      </mesh>
      <mesh position={[0, -0.66, 0]} receiveShadow>
        <cylinderGeometry args={[BEACH_RADIUS - 0.43, BEACH_RADIUS - 1.0, 0.78, 64, 1, true]} />
        <meshStandardMaterial color="#ae7550" roughness={0.98} flatShading />
      </mesh>
      <mesh position={[0, -1.6, 0]}>
        <cylinderGeometry args={[BEACH_RADIUS - 0.95, BEACH_RADIUS - 1.8, 1.1, 64, 1, true]} />
        <meshStandardMaterial color="#996445" roughness={1} flatShading />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y + 0.008} receiveShadow>
        <circleGeometry args={[PLAZA_RADIUS, 36]} />
        <meshStandardMaterial color="#f0dfb6" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y + 0.011} receiveShadow>
        <ringGeometry args={[2.45, PLAZA_RADIUS, 40]} />
        <meshStandardMaterial color="#e0c690" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={GROUND_Y + 0.013} receiveShadow>
        <ringGeometry args={[1.9, 2.02, 36]} />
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

      <MiniIslet x={-21.5} z={6.5} radius={2.6} />
      <MiniIslet x={15.5} z={-18} radius={2.2} flip />
    </group>
  )
}
