import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, type RefObject } from 'react'
import type { CSSProperties } from 'react'
import * as THREE from 'three'
import { GROUND_Y } from '../../game/layout'
import { stations, type StationId } from '../../game/stations'

export type LabelRefs = RefObject<Map<StationId, HTMLButtonElement>>

type StationLabelsProps = {
  labelRefs: LabelRefs
  selectedId: StationId | null
  nearbyId: StationId | undefined
  hoveredId: StationId | null
  onSelect: (id: StationId) => void
}

export function StationLabels({
  labelRefs,
  selectedId,
  nearbyId,
  hoveredId,
  onSelect,
}: StationLabelsProps) {
  return (
    <div className="world-labels" role="group" aria-label="Landmark shortcuts">
      {stations.map((station) => {
        const active = selectedId === station.id
        const near = nearbyId === station.id
        const hovered = hoveredId === station.id
        return (
          <button
            key={station.id}
            ref={(node) => {
              if (node) labelRefs.current.set(station.id, node)
              else labelRefs.current.delete(station.id)
            }}
            className={`world-label${active ? ' is-active' : ''}${near ? ' is-near' : ''}${hovered ? ' is-hovered' : ''}`}
            style={{ '--label-color': station.color } as CSSProperties}
            type="button"
            onClick={() => onSelect(station.id)}
            aria-label={`Open ${station.name}`}
            aria-pressed={active}
          >
            <span className="world-label__body">
              <span className="world-label__dot" style={{ backgroundColor: station.color }} />
              <span>{station.shortName}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function LabelProjector({ labelRefs }: { labelRefs: LabelRefs }) {
  const { size } = useThree()
  const vector = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ camera }) => {
    for (const station of stations) {
      const element = labelRefs.current.get(station.id)
      if (!element) continue
      vector
        .set(station.position.x, GROUND_Y + station.labelHeight, station.position.z)
        .project(camera)
      const x = (vector.x * 0.5 + 0.5) * size.width
      const y = (-vector.y * 0.5 + 0.5) * size.height
      const visible =
        vector.z > -1 &&
        vector.z < 1 &&
        x > 44 &&
        x < size.width - 44 &&
        y > 46 &&
        y < size.height - 46
      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      element.style.visibility = visible ? 'visible' : 'hidden'
      element.style.pointerEvents = visible ? 'auto' : 'none'
    }
  })

  return null
}
