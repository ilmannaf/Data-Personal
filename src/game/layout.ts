import { stations, type StationId } from './stations'

export const TAU = Math.PI * 2
export const GROUND_Y = 0.65
export const WATER_Y = -1.95
export const GRASS_RADIUS = 13.2
export const BEACH_RADIUS = 14.35
export const WALK_RADIUS = 11.7
export const PLAZA_RADIUS = 2.75
export const SPAWN = { x: 2.35, z: 2.35 }

export type Point = { x: number; z: number }
export type Obstacle = { x: number; z: number; radius: number }

export type PathSpec = {
  id: StationId
  points: Point[]
  width: number
}

function mulberry32(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (value + 0x6d2b79f5) >>> 0
    let next = Math.imul(value ^ (value >>> 15), 1 | value)
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}

function pointToSegmentDistance(x: number, z: number, start: Point, end: Point) {
  const dx = end.x - start.x
  const dz = end.z - start.z
  const lengthSquared = dx * dx + dz * dz
  if (!lengthSquared) return Math.hypot(x - start.x, z - start.z)
  const t = Math.max(0, Math.min(1, ((x - start.x) * dx + (z - start.z) * dz) / lengthSquared))
  return Math.hypot(x - (start.x + dx * t), z - (start.z + dz * t))
}

const pathBends = [1.15, -1.2, 1.0, -1.3, 1.2, -1.05]

export const paths: PathSpec[] = stations
  .filter((station) => station.id !== 'home')
  .map((station, index) => {
    const distance = Math.hypot(station.position.x, station.position.z)
    const direction = { x: station.position.x / distance, z: station.position.z / distance }
    const perpendicular = { x: -direction.z, z: direction.x }
    const start = {
      x: direction.x * (PLAZA_RADIUS - 0.25),
      z: direction.z * (PLAZA_RADIUS - 0.25),
    }
    const end = { x: station.position.x, z: station.position.z }
    const middle = { x: (start.x + end.x) / 2, z: (start.z + end.z) / 2 }
    const bend = pathBends[index % pathBends.length] * (0.8 + distance * 0.04)
    const control = {
      x: middle.x + perpendicular.x * bend,
      z: middle.z + perpendicular.z * bend,
    }
    const points: Point[] = []
    const steps = 18
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps
      const inverse = 1 - t
      points.push({
        x: inverse * inverse * start.x + 2 * inverse * t * control.x + t * t * end.x,
        z: inverse * inverse * start.z + 2 * inverse * t * control.z + t * t * end.z,
      })
    }
    return { id: station.id, points, width: 0.92 }
  })

export function distanceToPaths(x: number, z: number) {
  let nearest = Infinity
  for (const path of paths) {
    for (let index = 0; index < path.points.length - 1; index += 1) {
      const distance = pointToSegmentDistance(x, z, path.points[index], path.points[index + 1])
      if (distance < nearest) nearest = distance
    }
  }
  return nearest
}

const random = mulberry32(20261220)
const between = (min: number, max: number) => min + random() * (max - min)
const nearStation = (x: number, z: number, margin: number) =>
  stations.some((station) => Math.hypot(x - station.position.x, z - station.position.z) < margin)

export type TreeSpec = {
  x: number
  z: number
  scale: number
  kind: 'round' | 'pine'
  tone: number
  lean: number
}

export type BushSpec = { x: number; z: number; scale: number; tone: number; rotation: number }
export type FlowerSpec = { x: number; z: number; scale: number; tone: number }
export type GrassSpec = { x: number; z: number; scale: number; tone: number }
export type RockSpec = { x: number; z: number; y: number; scale: number; tone: number; rotation: number; tilt: number }

function buildTrees() {
  const all: TreeSpec[] = []
  const colliders: Obstacle[] = []

  const beltCount = 42
  for (let index = 0; index < beltCount; index += 1) {
    const angle = (index / beltCount) * TAU + between(-0.043, 0.043)
    const radius = between(12.1, 13.25)
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius
    all.push({
      x,
      z,
      scale: between(0.72, 1.02),
      kind: random() < 0.34 ? 'pine' : 'round',
      tone: Math.floor(random() * 4),
      lean: between(-0.06, 0.06),
    })
  }

  const inner: TreeSpec[] = []
  for (let attempt = 0; attempt < 1400 && inner.length < 14; attempt += 1) {
    const angle = random() * TAU
    const radius = 4.5 + Math.sqrt(random()) * 6.6
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius
    if (nearStation(x, z, 3.15)) continue
    if (distanceToPaths(x, z) < 1.3) continue
    if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 2.8) continue
    if (inner.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 2.65)) continue
    const scale = between(0.95, 1.25)
    const tree: TreeSpec = {
      x,
      z,
      scale,
      kind: random() < 0.18 ? 'pine' : 'round',
      tone: Math.floor(random() * 4),
      lean: between(-0.05, 0.05),
    }
    inner.push(tree)
    all.push(tree)
    colliders.push({ x, z, radius: 0.5 + scale * 0.14 })
  }

  return { all, colliders }
}

const treeLayout = buildTrees()
export const trees = treeLayout.all
export const treeColliders = treeLayout.colliders

export const obstacles: Obstacle[] = [
  ...stations.map((station) => ({
    x: station.position.x,
    z: station.position.z,
    radius: station.collisionRadius,
  })),
  ...treeColliders,
]

export const bushes: BushSpec[] = []
for (let attempt = 0; attempt < 1000 && bushes.length < 30; attempt += 1) {
  const angle = random() * TAU
  const radius = 4.2 + Math.sqrt(random()) * 8.7
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius
  if (nearStation(x, z, 2.6)) continue
  if (distanceToPaths(x, z) < 1.0) continue
  if (trees.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 1.15)) continue
  if (bushes.some((bush) => Math.hypot(bush.x - x, bush.z - z) < 1.15)) continue
  if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 1.7) continue
  bushes.push({
    x,
    z,
    scale: between(0.72, 1.22),
    tone: Math.floor(random() * 3),
    rotation: random() * TAU,
  })
}

export const flowers: FlowerSpec[] = []
const flowerClusters: Point[] = []
for (let attempt = 0; attempt < 900 && flowerClusters.length < 12; attempt += 1) {
  const angle = random() * TAU
  const radius = 3.6 + Math.sqrt(random()) * 8.9
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius
  if (nearStation(x, z, 2.45)) continue
  if (distanceToPaths(x, z) < 0.95) continue
  if (trees.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 1.2)) continue
  if (flowerClusters.some((cluster) => Math.hypot(cluster.x - x, cluster.z - z) < 2.4)) continue
  if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 1.6) continue
  flowerClusters.push({ x, z })
  const blooms = 4 + Math.floor(random() * 4)
  for (let bloom = 0; bloom < blooms; bloom += 1) {
    const bloomAngle = random() * TAU
    const bloomRadius = Math.sqrt(random()) * 0.62
    flowers.push({
      x: x + Math.cos(bloomAngle) * bloomRadius,
      z: z + Math.sin(bloomAngle) * bloomRadius,
      scale: between(0.75, 1.2),
      tone: Math.floor(random() * 4),
    })
  }
}

export const grassTufts: GrassSpec[] = []
for (let attempt = 0; attempt < 1600 && grassTufts.length < 120; attempt += 1) {
  const angle = random() * TAU
  const radius = 3.2 + Math.sqrt(random()) * 9.8
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius
  if (nearStation(x, z, 2.25)) continue
  if (distanceToPaths(x, z) < 0.78) continue
  if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 1.0) continue
  grassTufts.push({ x, z, scale: between(0.7, 1.25), tone: Math.floor(random() * 3) })
}

export const rocks: RockSpec[] = []
for (let index = 0; index < 24; index += 1) {
  if (index % 4 === 3) continue
  const angle = (index / 24) * TAU + between(-0.07, 0.07)
  const radius = between(14.8, 15.65)
  const scale = between(0.5, 1.1)
  rocks.push({
    x: Math.cos(angle) * radius,
    z: Math.sin(angle) * radius,
    y: WATER_Y + scale * 0.2,
    scale,
    tone: Math.floor(random() * 4),
    rotation: random() * TAU,
    tilt: between(-0.35, 0.35),
  })
}
for (let index = 0; index < 18; index += 1) {
  if (index % 3 === 2) continue
  const angle = (index / 18) * TAU + between(-0.09, 0.09) + 0.3
  const radius = between(13.55, 14.12)
  const scale = between(0.32, 0.62)
  rocks.push({
    x: Math.cos(angle) * radius,
    z: Math.sin(angle) * radius,
    y: 0.56 + scale * 0.16,
    scale,
    tone: Math.floor(random() * 4),
    rotation: random() * TAU,
    tilt: between(-0.25, 0.25),
  })
}
for (let index = 0; index < 12; index += 1) {
  const angle = (index / 12) * TAU + between(-0.1, 0.1)
  const radius = between(11.95, 12.85)
  const scale = between(0.28, 0.5)
  rocks.push({
    x: Math.cos(angle) * radius,
    z: Math.sin(angle) * radius,
    y: GROUND_Y + scale * 0.2,
    scale,
    tone: Math.floor(random() * 4),
    rotation: random() * TAU,
    tilt: between(-0.2, 0.2),
  })
}
