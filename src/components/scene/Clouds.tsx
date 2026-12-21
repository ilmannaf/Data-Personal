import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

type CloudSpec = {
  x: number
  y: number
  z: number
  speed: number
  phase: number
  blobs: [number, number, number, number, number, number][]
}

const CLOUDS: CloudSpec[] = [
  {
    x: -46,
    y: 11.5,
    z: 14,
    speed: 0.28,
    phase: 0.2,
    blobs: [
      [0, 0, 0, 1.9, 0.95, 1.35],
      [1.65, 0.22, 0.1, 1.4, 0.82, 1.1],
      [-1.55, 0.1, -0.1, 1.32, 0.76, 1.05],
      [0.7, 0.55, -0.08, 1.15, 0.78, 0.95],
      [-0.62, 0.44, 0.12, 1.05, 0.7, 0.9],
    ],
  },
  {
    x: 38,
    y: 12.5,
    z: -26,
    speed: 0.36,
    phase: 1.4,
    blobs: [
      [0, 0, 0, 1.7, 0.9, 1.25],
      [1.45, 0.2, 0.12, 1.28, 0.78, 1.02],
      [-1.4, 0.08, -0.1, 1.2, 0.72, 0.96],
      [0.46, 0.52, 0, 1.02, 0.72, 0.9],
    ],
  },
  {
    x: 34,
    y: 13.5,
    z: 32,
    speed: 0.26,
    phase: 2.6,
    blobs: [
      [0, 0, 0, 2.05, 1, 1.45],
      [1.8, 0.26, 0.1, 1.5, 0.86, 1.16],
      [-1.68, 0.12, -0.12, 1.4, 0.8, 1.08],
      [0.82, 0.6, -0.06, 1.2, 0.8, 0.98],
      [-0.7, 0.46, 0.14, 1.1, 0.72, 0.92],
    ],
  },
  {
    x: 2,
    y: 12.5,
    z: 48,
    speed: 0.46,
    phase: 3.7,
    blobs: [
      [0, 0, 0, 1.55, 0.82, 1.15],
      [1.32, 0.2, 0.08, 1.18, 0.72, 0.95],
      [-1.26, 0.08, -0.08, 1.1, 0.68, 0.9],
      [0.42, 0.46, 0, 0.94, 0.66, 0.82],
    ],
  },
]

export default function Clouds() {
  const groupRefs = useRef<(THREE.Group | null)[]>([])

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime
    CLOUDS.forEach((cloud, index) => {
      const group = groupRefs.current[index]
      if (!group) return
      group.position.x += cloud.speed * Math.min(delta, 0.1)
      if (group.position.x > 72) group.position.x = -72
      group.position.y = cloud.y + Math.sin(elapsed * 0.22 + cloud.phase) * 0.34
    })
  })

  return (
    <group>
      {CLOUDS.map((cloud, index) => (
        <group
          key={index}
          ref={(node) => {
            groupRefs.current[index] = node
          }}
          position={[cloud.x, cloud.y, cloud.z]}
        >
          {cloud.blobs.map(([x, y, z, sx, sy, sz], blobIndex) => (
            <mesh
              key={blobIndex}
              position={[x, y, z]}
              scale={[sx, sy, sz]}
              rotation={[0, blobIndex * 0.8, 0]}
            >
              <icosahedronGeometry args={[1, 1]} />
              <meshStandardMaterial color="#fffdf8" emissive="#fff8ea" emissiveIntensity={0.18} roughness={1} flatShading />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
