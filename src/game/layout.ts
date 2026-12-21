import { stations, type StationId } from './stations'

export const TAU = Math.PI * 2
export const GROUND_Y = 0.65
export const WATER_Y = -1.95
export const GRASS_RADIUS = 40
export const BEACH_RADIUS = 43.6
export const WALK_RADIUS = 37.4
export const PLAZA_RADIUS = 3.1
export const SPAWN = { x: 2.35, z: 2.35 }

export type Point = { x: number; z: number }
export type Obstacle = { x: number; z: number; radius: number }

export type PathSpec = {
  id: string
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

function closestPointOnSegment(x: number, z: number, start: Point, end: Point): Point {
  const dx = end.x - start.x
  const dz = end.z - start.z
  const lengthSquared = dx * dx + dz * dz
  if (!lengthSquared) return start
  const t = Math.max(0, Math.min(1, ((x - start.x) * dx + (z - start.z) * dz) / lengthSquared))
  return { x: start.x + dx * t, z: start.z + dz * t }
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

const pathBends = [1.15, -1.2, 1.0, -1.3, 1.2, -1.05]

const spokes: PathSpec[] = stations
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
    const bend = pathBends[index % pathBends.length] * (0.9 + distance * 0.05)
    const control = {
      x: middle.x + perpendicular.x * bend,
      z: middle.z + perpendicular.z * bend,
    }
    const points: Point[] = []
    const steps = 22
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps
      const inverse = 1 - t
      points.push({
        x: inverse * inverse * start.x + 2 * inverse * t * control.x + t * t * end.x,
        z: inverse * inverse * start.z + 2 * inverse * t * control.z + t * t * end.z,
      })
    }
    return { id: station.id, points, width: 1.3 }
  })

const ringOrder: StationId[] = ['projects', 'experience', 'achievements', 'skills', 'about', 'contact']

const connectors: PathSpec[] = ringOrder.map((id, index) => {
  const from = stations.find((station) => station.id === id)!
  const to = stations.find((station) => station.id === ringOrder[(index + 1) % ringOrder.length])!
  const middle = {
    x: (from.position.x + to.position.x) / 2,
    z: (from.position.z + to.position.z) / 2,
  }
  const middleDistance = Math.hypot(middle.x, middle.z) || 1
  const chord = Math.hypot(to.position.x - from.position.x, to.position.z - from.position.z)
  const bulge = middleDistance + 4.5 + chord * 0.12
  const control = {
    x: (middle.x / middleDistance) * bulge,
    z: (middle.z / middleDistance) * bulge,
  }
  const points: Point[] = []
  const steps = 20
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps
    const inverse = 1 - t
    points.push({
      x: inverse * inverse * from.position.x + 2 * inverse * t * control.x + t * t * to.position.x,
      z: inverse * inverse * from.position.z + 2 * inverse * t * control.z + t * t * to.position.z,
    })
  }
  return { id: `ring-${from.id}-${to.id}`, points, width: 1.2 }
})

export const paths: PathSpec[] = [...spokes, ...connectors]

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

const HILLS = [
  { x: -10, z: 20, amp: 1.8, radius: 7 },
  { x: 24, z: 18, amp: 1.55, radius: 6.5 },
  { x: -26, z: 2, amp: 1.6, radius: 7 },
  { x: 10, z: -20, amp: 1.45, radius: 6 },
  { x: 30, z: -10, amp: 1.3, radius: 5.5 },
  { x: -30, z: -14, amp: 1.55, radius: 6.5 },
  { x: 2, z: 32, amp: 1.5, radius: 7 },
  { x: -20, z: 28, amp: 1.2, radius: 5.5 },
]

function rawTerrainHeight(x: number, z: number) {
  let height = 0
  for (const hill of HILLS) {
    const dx = x - hill.x
    const dz = z - hill.z
    height += hill.amp * Math.exp(-(dx * dx + dz * dz) / (2 * hill.radius * hill.radius))
  }
  height += 0.22 * Math.sin(x * 0.16 + Math.cos(z * 0.11) * 1.3) * Math.cos(z * 0.13 - x * 0.05)
  height += 0.12 * Math.sin((x + z) * 0.07 + 1.7)
  return Math.max(0, height)
}

export function terrainHeightAt(x: number, z: number) {
  const distance = Math.hypot(x, z)
  const plazaMask = smoothstep(PLAZA_RADIUS + 1.3, PLAZA_RADIUS + 5.6, distance)
  let stationMask = 1
  for (const station of stations) {
    const mask = smoothstep(
      station.collisionRadius + 1.2,
      station.collisionRadius + 4.2,
      Math.hypot(x - station.position.x, z - station.position.z),
    )
    if (mask < stationMask) stationMask = mask
  }
  const pathMask = smoothstep(1.15, 3.9, distanceToPaths(x, z))
  const rimMask = 1 - smoothstep(GRASS_RADIUS - 8, GRASS_RADIUS - 1.2, distance)
  return rawTerrainHeight(x, z) * plazaMask * stationMask * pathMask * rimMask
}

const random = mulberry32(20261221)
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
  const inner: TreeSpec[] = []

  const beltCount = 118
  for (let index = 0; index < beltCount; index += 1) {
    const angle = (index / beltCount) * TAU + between(-0.028, 0.028)
    const radius = between(GRASS_RADIUS - 2.6, GRASS_RADIUS - 0.35)
    all.push({
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      scale: between(0.9, 1.4),
      kind: random() < 0.32 ? 'pine' : 'round',
      tone: Math.floor(random() * 4),
      lean: between(-0.06, 0.06),
    })
  }

  const tryPlace = (
    x: number,
    z: number,
    stationMargin: number,
    pathMargin: number,
    scaleMin: number,
    scaleMax: number,
    pineChance: number,
  ) => {
    if (nearStation(x, z, stationMargin)) return
    if (distanceToPaths(x, z) < pathMargin) return
    if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 3.1) return
    if (all.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 2.0)) return
    const scale = between(scaleMin, scaleMax)
    const tree: TreeSpec = {
      x,
      z,
      scale,
      kind: random() < pineChance ? 'pine' : 'round',
      tone: Math.floor(random() * 4),
      lean: between(-0.05, 0.05),
    }
    all.push(tree)
    inner.push(tree)
    colliders.push({ x, z, radius: 0.5 + scale * 0.14 })
  }

  for (let attempt = 0; attempt < 7000 && inner.length < 54; attempt += 1) {
    const angle = random() * TAU
    const radius = 5.2 + Math.sqrt(random()) * (GRASS_RADIUS - 11)
    tryPlace(Math.cos(angle) * radius, Math.sin(angle) * radius, 4.2, 1.7, 0.9, 1.35, 0.24)
  }

  const groves = [
    { x: 17, z: 10.5, count: 9, inner: 3.3, outer: 6.4 },
    { x: -17.5, z: 10.5, count: 8, inner: 3.3, outer: 6.2 },
    { x: 2.5, z: 22.5, count: 8, inner: 3.3, outer: 6.0 },
    { x: -16, z: -8.5, count: 7, inner: 3.3, outer: 5.8 },
    { x: 16, z: -9, count: 7, inner: 3.3, outer: 5.8 },
  ]
  for (const grove of groves) {
    for (let index = 0; index < grove.count; index += 1) {
      const angle = (index / grove.count) * TAU + between(-0.22, 0.22)
      const radius = between(grove.inner, grove.outer)
      tryPlace(
        grove.x + Math.cos(angle) * radius,
        grove.z + Math.sin(angle) * radius,
        3.05,
        1.5,
        0.95,
        1.3,
        0.34,
      )
    }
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
for (let attempt = 0; attempt < 4000 && bushes.length < 68; attempt += 1) {
  const angle = random() * TAU
  const radius = 5 + Math.sqrt(random()) * (GRASS_RADIUS - 9)
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius
  if (nearStation(x, z, 3.0)) continue
  if (distanceToPaths(x, z) < 1.3) continue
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
for (let attempt = 0; attempt < 3200 && flowerClusters.length < 26; attempt += 1) {
  const angle = random() * TAU
  const radius = 4.2 + Math.sqrt(random()) * (GRASS_RADIUS - 8)
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius
  if (nearStation(x, z, 2.6)) continue
  if (distanceToPaths(x, z) < 1.0) continue
  if (trees.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 1.2)) continue
  if (flowerClusters.some((cluster) => Math.hypot(cluster.x - x, cluster.z - z) < 3.0)) continue
  if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 1.6) continue
  flowerClusters.push({ x, z })
  const blooms = 4 + Math.floor(random() * 4)
  for (let bloom = 0; bloom < blooms; bloom += 1) {
    const bloomAngle = random() * TAU
    const bloomRadius = Math.sqrt(random()) * 0.72
    flowers.push({
      x: x + Math.cos(bloomAngle) * bloomRadius,
      z: z + Math.sin(bloomAngle) * bloomRadius,
      scale: between(0.75, 1.2),
      tone: Math.floor(random() * 4),
    })
  }
}

export const grassTufts: GrassSpec[] = []
for (let attempt = 0; attempt < 6000 && grassTufts.length < 320; attempt += 1) {
  const angle = random() * TAU
  const radius = 4 + Math.sqrt(random()) * (GRASS_RADIUS - 6)
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius
  if (nearStation(x, z, 2.3)) continue
  if (distanceToPaths(x, z) < 0.78) continue
  if (Math.hypot(x - SPAWN.x, z - SPAWN.z) < 1.0) continue
  grassTufts.push({ x, z, scale: between(0.7, 1.25), tone: Math.floor(random() * 3) })
}

export const rocks: RockSpec[] = []
for (let index = 0; index < 34; index += 1) {
  if (index % 5 === 4) continue
  const angle = (index / 34) * TAU + between(-0.06, 0.06)
  const radius = between(BEACH_RADIUS + 0.5, BEACH_RADIUS + 2.9)
  const scale = between(0.6, 1.3)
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
for (let index = 0; index < 26; index += 1) {
  if (index % 4 === 3) continue
  const angle = (index / 26) * TAU + between(-0.08, 0.08) + 0.3
  const radius = between(GRASS_RADIUS - 0.3, BEACH_RADIUS - 0.5)
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius
  const scale = between(0.35, 0.8)
  rocks.push({
    x,
    z,
    y: GROUND_Y + terrainHeightAt(x, z) + scale * 0.16,
    scale,
    tone: Math.floor(random() * 4),
    rotation: random() * TAU,
    tilt: between(-0.25, 0.25),
  })
}
for (let attempt = 0; attempt < 600 && rocks.length < 58; attempt += 1) {
  const angle = random() * TAU
  const radius = between(30, GRASS_RADIUS - 2.5)
  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius
  if (nearStation(x, z, 3.2)) continue
  if (distanceToPaths(x, z) < 1.4) continue
  const scale = between(0.3, 0.65)
  rocks.push({
    x,
    z,
    y: GROUND_Y + terrainHeightAt(x, z) + scale * 0.18,
    scale,
    tone: Math.floor(random() * 4),
    rotation: random() * TAU,
    tilt: between(-0.2, 0.2),
  })
}

export type IsletSpec = {
  id: string
  name: string
  x: number
  z: number
  radius: number
}

export const islets: IsletSpec[] = [
  { id: 'sunset', name: 'Sunset Point', x: -48.2, z: 19.4, radius: 4.6 },
  { id: 'whisper', name: 'Whisper Cove', x: 41.3, z: -30, radius: 4 },
]

export type BridgeSpec = {
  id: string
  isletId: string
  from: Point
  to: Point
  halfWidth: number
  angle: number
}

const ISLET_WALK_MARGIN = 0.9
export const BRIDGE_HALF_WIDTH = 1.05

export const bridges: BridgeSpec[] = islets.map((islet) => {
  const distance = Math.hypot(islet.x, islet.z)
  const dirX = islet.x / distance
  const dirZ = islet.z / distance
  return {
    id: `bridge-${islet.id}`,
    isletId: islet.id,
    from: { x: dirX * (WALK_RADIUS - 0.8), z: dirZ * (WALK_RADIUS - 0.8) },
    to: { x: islet.x, z: islet.z },
    halfWidth: BRIDGE_HALF_WIDTH,
    angle: Math.atan2(dirX, dirZ),
  }
})

export function isWalkable(x: number, z: number) {
  const epsilon = 1e-6
  if (Math.hypot(x, z) <= WALK_RADIUS + epsilon) return true
  for (const islet of islets) {
    if (Math.hypot(x - islet.x, z - islet.z) <= islet.radius - ISLET_WALK_MARGIN + epsilon) {
      return true
    }
  }
  for (const bridge of bridges) {
    if (pointToSegmentDistance(x, z, bridge.from, bridge.to) <= bridge.halfWidth + epsilon) {
      return true
    }
  }
  return false
}

export function constrainToWalkable(position: Point): Point {
  if (isWalkable(position.x, position.z)) return position

  let best: Point | null = null
  let bestDistance = Infinity
  const consider = (candidate: Point) => {
    const distance = Math.hypot(candidate.x - position.x, candidate.z - position.z)
    if (distance < bestDistance) {
      best = candidate
      bestDistance = distance
    }
  }

  const mainDistance = Math.hypot(position.x, position.z)
  if (mainDistance > 0) {
    consider({
      x: (position.x / mainDistance) * WALK_RADIUS,
      z: (position.z / mainDistance) * WALK_RADIUS,
    })
  }

  for (const islet of islets) {
    const dx = position.x - islet.x
    const dz = position.z - islet.z
    const distance = Math.hypot(dx, dz)
    if (distance > 0) {
      const radius = islet.radius - ISLET_WALK_MARGIN
      consider({ x: islet.x + (dx / distance) * radius, z: islet.z + (dz / distance) * radius })
    }
  }

  for (const bridge of bridges) {
    const closest = closestPointOnSegment(position.x, position.z, bridge.from, bridge.to)
    const dx = position.x - closest.x
    const dz = position.z - closest.z
    const distance = Math.hypot(dx, dz)
    if (distance > 0) {
      consider({
        x: closest.x + (dx / distance) * bridge.halfWidth,
        z: closest.z + (dz / distance) * bridge.halfWidth,
      })
    }
  }

  return best ?? { x: SPAWN.x, z: SPAWN.z }
}

export function surfaceHeightAt(x: number, z: number) {
  return GROUND_Y + terrainHeightAt(x, z)
}
