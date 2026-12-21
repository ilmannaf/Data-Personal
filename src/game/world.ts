import { obstacles, WALK_RADIUS } from './layout'
import { stations, type Station, type StationId } from './stations'

export type XZ = { x: number; z: number }
export type MoveVector = { x: number; z: number }
export type MovementInput = { forward: number; right: number }
export type PlayerInput = {
  keys: Set<string>
  joystick: { x: number; z: number }
}
export type PlayerState = {
  current: XZ
  moving: boolean
}

export const PLAYER_SPEED = 4.3
export const PLAYER_RADIUS = 0.36

export { stations }
export type { Station, StationId }

export function findNearbyStation(position: XZ): Station | undefined {
  let nearest: Station | undefined
  let nearestDistance = Infinity
  for (const station of stations) {
    const distance = Math.hypot(position.x - station.position.x, position.z - station.position.z)
    if (distance <= station.range && distance < nearestDistance) {
      nearest = station
      nearestDistance = distance
    }
  }
  return nearest
}

export function cameraRelativeDirection(input: MovementInput, cameraForward: XZ): MoveVector {
  const length = Math.hypot(cameraForward.x, cameraForward.z)
  if (!length) return { x: input.right, z: input.forward }
  const forwardX = cameraForward.x / length
  const forwardZ = cameraForward.z / length
  const rightX = -forwardZ
  const rightZ = forwardX
  return {
    x: forwardX * input.forward + rightX * input.right,
    z: forwardZ * input.forward + rightZ * input.right,
  }
}

function clampToWalkArea(position: XZ): XZ {
  const distance = Math.hypot(position.x, position.z)
  if (distance <= WALK_RADIUS) return position
  const ratio = WALK_RADIUS / distance
  return { x: position.x * ratio, z: position.z * ratio }
}

export function movePlayer(position: XZ, direction: MoveVector, deltaSeconds: number): XZ {
  const length = Math.hypot(direction.x, direction.z)
  if (!length || deltaSeconds <= 0) return position

  const step = Math.min(deltaSeconds, 0.1) * PLAYER_SPEED
  const dx = (direction.x / length) * step
  const dz = (direction.z / length) * step
  let next = clampToWalkArea({ x: position.x + dx, z: position.z + dz })

  for (const obstacle of obstacles) {
    const minimumDistance = obstacle.radius + PLAYER_RADIUS
    const previousDistance = Math.hypot(position.x - obstacle.x, position.z - obstacle.z)
    let nextDistance = Math.hypot(next.x - obstacle.x, next.z - obstacle.z)
    if (nextDistance >= minimumDistance || nextDistance >= previousDistance) continue

    const horizontal = clampToWalkArea({ x: position.x + dx, z: position.z })
    const vertical = clampToWalkArea({ x: position.x, z: position.z + dz })
    const horizontalDistance = Math.hypot(horizontal.x - obstacle.x, horizontal.z - obstacle.z)
    const verticalDistance = Math.hypot(vertical.x - obstacle.x, vertical.z - obstacle.z)

    if (horizontalDistance >= minimumDistance && horizontalDistance >= verticalDistance) next = horizontal
    else if (verticalDistance >= minimumDistance) next = vertical
    else next = position

    nextDistance = Math.hypot(next.x - obstacle.x, next.z - obstacle.z)
    if (nextDistance < minimumDistance && nextDistance < previousDistance) next = position
  }

  return next
}
