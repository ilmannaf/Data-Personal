import { describe, expect, it } from 'vitest'
import {
  BEACH_RADIUS,
  bridges,
  constrainToWalkable,
  distanceToPaths,
  GRASS_RADIUS,
  GROUND_Y,
  isWalkable,
  obstacles,
  paths,
  rocks,
  SPAWN,
  surfaceHeightAt,
  treeColliders,
  trees,
  WALK_RADIUS,
} from './layout'
import { stations } from './stations'
import { cameraRelativeDirection, findNearbyStation, movePlayer, PLAYER_RADIUS, PLAYER_SPEED } from './world'

function distanceToStations(x: number, z: number) {
  return Math.min(...stations.map((station) => Math.hypot(x - station.position.x, z - station.position.z)))
}

describe('portfolio stations', () => {
  it('keeps seven unique stops and healthy interaction ranges', () => {
    expect(stations).toHaveLength(7)
    expect(new Set(stations.map((station) => station.id)).size).toBe(7)
    for (const station of stations) {
      expect(station.range).toBeGreaterThan(station.collisionRadius)
      if (station.id !== 'projects') expect(station.facts.length).toBeGreaterThan(0)
    }
  })

  it('lists the four requested contact channels as editable placeholders', () => {
    const contact = stations.find((station) => station.id === 'contact')!
    const headings = contact.facts.map((fact) => fact.heading)
    expect(headings).toEqual(expect.arrayContaining(['Email', 'GitHub', 'LinkedIn', 'Instagram']))
    for (const fact of contact.facts) expect(fact.note.toLowerCase()).toContain('editable placeholder')
  })

  it('finds the closest station only while the player is in interaction range', () => {
    const closest = stations.find((station) => station.id === 'about')!
    const inside = { x: closest.position.x + 1, z: closest.position.z }
    expect(findNearbyStation(inside)?.id).toBe('about')
    expect(findNearbyStation({ x: 33.2, z: 33.2 })).toBeUndefined()
  })

  it('spreads the landmarks across the expanded island', () => {
    const outermost = Math.max(...stations.map((station) => Math.hypot(station.position.x, station.position.z)))
    expect(outermost).toBeGreaterThan(18)
    expect(outermost).toBeLessThan(WALK_RADIUS)
  })
})

describe('island layout', () => {
  it('connects every non-home station to a path from the plaza', () => {
    expect(paths.filter((path) => !path.id.startsWith('ring-'))).toHaveLength(6)
    expect(paths.length).toBeGreaterThan(6)
    for (const station of stations.filter((item) => item.id !== 'home')) {
      const path = paths.find((item) => item.id === station.id)!
      const end = path.points[path.points.length - 1]
      expect(end.x).toBeCloseTo(station.position.x)
      expect(end.z).toBeCloseTo(station.position.z)
    }
  })

  it('keeps landmark trees clear of buildings and trails', () => {
    expect(trees.length).toBeGreaterThan(60)
    expect(treeColliders.length).toBeGreaterThan(20)
    for (const tree of trees) {
      expect(Math.hypot(tree.x, tree.z)).toBeLessThanOrEqual(GRASS_RADIUS + 1e-6)
      expect(distanceToStations(tree.x, tree.z)).toBeGreaterThan(2.8)
    }
    for (const collider of treeColliders) {
      expect(distanceToPaths(collider.x, collider.z)).toBeGreaterThan(1.25)
      expect(collider.radius + PLAYER_RADIUS).toBeLessThan(1.1)
    }
  })

  it('scatters rocks across the inland hills and shoreline', () => {
    expect(rocks.length).toBeGreaterThan(20)
    for (const rock of rocks) {
      const radius = Math.hypot(rock.x, rock.z)
      expect(radius).toBeGreaterThan(GRASS_RADIUS - 11)
      expect(radius).toBeLessThan(BEACH_RADIUS + 4)
    }
  })

  it('keeps the walkable area bounded by the expanded island', () => {
    const clamped = constrainToWalkable({ x: 0, z: 100 })
    expect(isWalkable(clamped.x, clamped.z)).toBe(true)
    expect(Math.hypot(clamped.x, clamped.z)).toBeLessThanOrEqual(WALK_RADIUS + 1e-6)
  })

  it('raises rolling terrain but keeps station pads flat', () => {
    const hillHeight = surfaceHeightAt(24, 18)
    expect(hillHeight).toBeGreaterThan(GROUND_Y + 0.4)
    for (const station of stations) {
      expect(surfaceHeightAt(station.position.x, station.position.z)).toBeCloseTo(GROUND_Y, 5)
    }
  })
})

describe('player movement', () => {
  it('moves at a normalized speed and stays inside the walkable island', () => {
    const moved = movePlayer({ x: 0, z: 0 }, { x: 1, z: 1 }, 0.02)
    expect(moved.x).toBeCloseTo(moved.z)
    expect(Math.hypot(moved.x, moved.z)).toBeCloseTo(PLAYER_SPEED * 0.02)

    const bridgeAngles = bridges.map((bridge) =>
      Math.atan2(bridge.to.z - bridge.from.z, bridge.to.x - bridge.from.x),
    )
    let direction = { x: 1, z: 0 }
    const start = SPAWN
    const remaining = WALK_RADIUS - Math.hypot(start.x, start.z)
    for (let index = 0; index < 96; index += 1) {
      const angle = (index / 96) * Math.PI * 2
      const nearBridge = bridgeAngles.some(
        (bridgeAngle) =>
          Math.abs(Math.atan2(Math.sin(angle - bridgeAngle), Math.cos(angle - bridgeAngle))) < 0.3,
      )
      if (nearBridge) continue
      const candidate = { x: Math.cos(angle), z: Math.sin(angle) }
      const clear = obstacles.every((obstacle) => {
        const offsetX = obstacle.x - start.x
        const offsetZ = obstacle.z - start.z
        const along = candidate.x * offsetX + candidate.z * offsetZ
        const across = Math.abs(candidate.x * offsetZ - candidate.z * offsetX)
        return along < 0 || along > remaining || across > obstacle.radius + PLAYER_RADIUS + 0.6
      })
      if (clear) {
        direction = candidate
        break
      }
    }
    let edge = { x: start.x, z: start.z }
    for (let step = 0; step < 300; step += 1) {
      edge = movePlayer(edge, direction, 0.02)
    }
    expect(Math.hypot(edge.x, edge.z)).toBeLessThanOrEqual(WALK_RADIUS + 1e-6)
    expect(Math.hypot(edge.x, edge.z)).toBeCloseTo(WALK_RADIUS, 1)
  })

  it('lets the player cross a bridge onto a secondary islet', () => {
    const bridge = bridges[0]
    const dx = bridge.to.x - bridge.from.x
    const dz = bridge.to.z - bridge.from.z
    const length = Math.hypot(dx, dz)
    let position = { x: bridge.from.x * 0.98, z: bridge.from.z * 0.98 }
    for (let step = 0; step < 400; step += 1) {
      position = movePlayer(position, { x: dx / length, z: dz / length }, 0.02)
    }
    expect(isWalkable(position.x, position.z)).toBe(true)
    expect(Math.hypot(position.x, position.z)).toBeGreaterThan(WALK_RADIUS + 5)
    expect(surfaceHeightAt(position.x, position.z)).toBeCloseTo(GROUND_Y, 1)
  })

  it('does not move through landmark collision circles', () => {
    const target = stations.find((station) => station.id === 'about')!
    let position = { x: target.position.x - 2.3, z: target.position.z }
    for (let step = 0; step < 20; step += 1) {
      position = movePlayer(position, { x: 1, z: 0 }, 0.02)
      const distance = Math.hypot(position.x - target.position.x, position.z - target.position.z)
      expect(distance).toBeGreaterThanOrEqual(target.collisionRadius + PLAYER_RADIUS - 1e-6)
    }
    expect(position.x).toBeLessThan(target.position.x)
  })

  it('blocks walking through inner tree trunks', () => {
    const tree = obstacles[stations.length]
    let position = { x: tree.x - 1.6, z: tree.z }
    for (let step = 0; step < 20; step += 1) {
      position = movePlayer(position, { x: 1, z: 0 }, 0.02)
    }
    const distance = Math.hypot(position.x - tree.x, position.z - tree.z)
    expect(distance).toBeGreaterThanOrEqual(tree.radius + PLAYER_RADIUS - 1e-6)
  })

  it('returns the same position without input', () => {
    const position = { x: 1, z: 1 }
    expect(movePlayer(position, { x: 0, z: 0 }, 0.05)).toBe(position)
    expect(movePlayer(position, { x: 1, z: 0 }, 0)).toBe(position)
  })
})

describe('camera-relative controls', () => {
  it('maps forward and right input onto the camera-relative ground plane', () => {
    const forward = { x: -0.6, z: -0.8 }
    const result = cameraRelativeDirection({ forward: 1, right: 0 }, forward)
    expect(result.x).toBeCloseTo(-0.6)
    expect(result.z).toBeCloseTo(-0.8)

    const strafe = cameraRelativeDirection({ forward: 0, right: 1 }, forward)
    expect(strafe.x).toBeCloseTo(0.8)
    expect(strafe.z).toBeCloseTo(-0.6)

    const diagonal = cameraRelativeDirection({ forward: 1, right: 1 }, forward)
    expect(Math.hypot(diagonal.x, diagonal.z)).toBeCloseTo(Math.SQRT2)
  })
})
