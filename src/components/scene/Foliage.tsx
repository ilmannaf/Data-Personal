import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { bushes, flowers, grassTufts, GROUND_Y, rocks, terrainHeightAt, trees } from '../../game/layout'

type Spec = { matrix: THREE.Matrix4; color: THREE.Color }

const palette = (colors: string[]) => colors.map((color) => new THREE.Color(color))

const TRUNK_COLORS = palette(['#96694a', '#8a5f42', '#a2744f'])
const ROUND_COLORS = palette(['#4f9c70', '#5fae7d', '#438f6c', '#72b986', '#5aa377'])
const PINE_COLORS = palette(['#3c8a6b', '#48977a', '#347c64', '#54a385'])
const BUSH_COLORS = palette(['#69b37a', '#79bf7f', '#5aa772', '#88c47f'])
const FLOWER_COLORS = palette(['#f4a17c', '#f7d479', '#fdf3e1', '#e98ea6', '#f2b25c'])
const GRASS_COLORS = palette(['#6fb567', '#7fc173', '#5fa861'])
const ROCK_COLORS = palette(['#c7b49b', '#b39e86', '#d6c4aa', '#9d8d7a'])

function makeSpec(
  position: [number, number, number],
  rotation: [number, number, number],
  scale: [number, number, number] | number,
  color: THREE.Color,
): Spec {
  const matrix = new THREE.Matrix4()
  const quaternion = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(rotation[0], rotation[1], rotation[2]),
  )
  const vectorScale = typeof scale === 'number' ? new THREE.Vector3(scale, scale, scale) : new THREE.Vector3(...scale)
  matrix.compose(new THREE.Vector3(...position), quaternion, vectorScale)
  return { matrix, color }
}

function Instances({
  specs,
  children,
  castShadow = false,
  receiveShadow = false,
}: {
  specs: Spec[]
  children: ReactNode
  castShadow?: boolean
  receiveShadow?: boolean
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    specs.forEach((spec, index) => {
      mesh.setMatrixAt(index, spec.matrix)
      mesh.setColorAt(index, spec.color)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [specs])

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, specs.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    >
      {children}
    </instancedMesh>
  )
}

export default function Foliage() {
  const layout = useMemo(() => {
    const trunks: Spec[] = []
    const roundCanopies: Spec[] = []
    const roundTops: Spec[] = []
    const pineBottoms: Spec[] = []
    const pineMiddles: Spec[] = []
    const pineTops: Spec[] = []

    trees.forEach((tree, index) => {
      const trunkColor = TRUNK_COLORS[tree.tone % TRUNK_COLORS.length]
      const sway = index * 0.7
      const ground = GROUND_Y + terrainHeightAt(tree.x, tree.z)
      trunks.push(
        makeSpec(
          [tree.x, ground + 0.44 * tree.scale, tree.z],
          [0, sway, tree.lean],
          [tree.scale * 0.92, tree.scale, tree.scale * 0.92],
          trunkColor,
        ),
      )

      if (tree.kind === 'round') {
        const color = ROUND_COLORS[(tree.tone + index) % ROUND_COLORS.length]
        const topColor = ROUND_COLORS[(tree.tone + index + 2) % ROUND_COLORS.length]
        roundCanopies.push(
          makeSpec(
            [tree.x, ground + 1.42 * tree.scale, tree.z],
            [0, sway * 0.6, tree.lean],
            [tree.scale * 1.04, tree.scale * 0.96, tree.scale * 1.02],
            color,
          ),
        )
        roundTops.push(
          makeSpec(
            [tree.x + 0.24 * tree.scale, ground + 2.04 * tree.scale, tree.z - 0.12 * tree.scale],
            [0, sway, tree.lean],
            [tree.scale * 0.68, tree.scale * 0.66, tree.scale * 0.68],
            topColor,
          ),
        )
      } else {
        const color = PINE_COLORS[tree.tone % PINE_COLORS.length]
        const midColor = PINE_COLORS[(tree.tone + 1) % PINE_COLORS.length]
        const topColor = PINE_COLORS[(tree.tone + 2) % PINE_COLORS.length]
        pineBottoms.push(
          makeSpec(
            [tree.x, ground + 1.25 * tree.scale, tree.z],
            [0, sway, tree.lean],
            tree.scale,
            color,
          ),
        )
        pineMiddles.push(
          makeSpec(
            [tree.x, ground + 1.93 * tree.scale, tree.z],
            [0, sway + 0.5, tree.lean],
            [tree.scale * 0.92, tree.scale, tree.scale * 0.92],
            midColor,
          ),
        )
        pineTops.push(
          makeSpec(
            [tree.x, ground + 2.5 * tree.scale, tree.z],
            [0, sway + 1, tree.lean],
            [tree.scale * 0.86, tree.scale, tree.scale * 0.86],
            topColor,
          ),
        )
      }
    })

    const bushSpecs = bushes.map((bush, index) =>
      makeSpec(
        [bush.x, GROUND_Y + terrainHeightAt(bush.x, bush.z) + 0.28 * bush.scale, bush.z],
        [0, bush.rotation, 0],
        [bush.scale * 1.16, bush.scale * 0.86, bush.scale * 1.12],
        BUSH_COLORS[(bush.tone + index) % BUSH_COLORS.length],
      ),
    )

    const flowerSpecs = flowers.map((flower, index) =>
      makeSpec(
        [flower.x, GROUND_Y + terrainHeightAt(flower.x, flower.z) + 0.18 * flower.scale, flower.z],
        [0, flower.x * 2.1, 0],
        flower.scale * 1.25,
        FLOWER_COLORS[(flower.tone + index) % FLOWER_COLORS.length],
      ),
    )

    const grassSpecs = grassTufts.map((tuft) =>
      makeSpec(
        [tuft.x, GROUND_Y + terrainHeightAt(tuft.x, tuft.z) + 0.16 * tuft.scale, tuft.z],
        [0, tuft.x * 3.3, 0],
        [tuft.scale, tuft.scale, tuft.scale],
        GRASS_COLORS[tuft.tone % GRASS_COLORS.length],
      ),
    )

    const rockSpecs = rocks.map((rock) =>
      makeSpec(
        [rock.x, rock.y, rock.z],
        [rock.tilt, rock.rotation, rock.tilt * 0.5],
        rock.scale,
        ROCK_COLORS[rock.tone % ROCK_COLORS.length],
      ),
    )

    return {
      trunks,
      roundCanopies,
      roundTops,
      pineBottoms,
      pineMiddles,
      pineTops,
      bushSpecs,
      flowerSpecs,
      grassSpecs,
      rockSpecs,
    }
  }, [])

  return (
    <group>
      <Instances specs={layout.trunks} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 0.9, 5]} />
        <meshStandardMaterial color="#ffffff" roughness={0.98} flatShading />
      </Instances>
      {layout.roundCanopies.length > 0 && (
        <Instances specs={layout.roundCanopies} castShadow>
          <icosahedronGeometry args={[0.82, 1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.94} flatShading />
        </Instances>
      )}
      {layout.roundTops.length > 0 && (
        <Instances specs={layout.roundTops} castShadow>
          <icosahedronGeometry args={[0.54, 0]} />
          <meshStandardMaterial color="#ffffff" roughness={0.94} flatShading />
        </Instances>
      )}
      {layout.pineBottoms.length > 0 && (
        <Instances specs={layout.pineBottoms} castShadow>
          <coneGeometry args={[0.8, 1.18, 7]} />
          <meshStandardMaterial color="#ffffff" roughness={0.94} flatShading />
        </Instances>
      )}
      {layout.pineMiddles.length > 0 && (
        <Instances specs={layout.pineMiddles} castShadow>
          <coneGeometry args={[0.62, 0.98, 7]} />
          <meshStandardMaterial color="#ffffff" roughness={0.94} flatShading />
        </Instances>
      )}
      {layout.pineTops.length > 0 && (
        <Instances specs={layout.pineTops} castShadow>
          <coneGeometry args={[0.42, 0.76, 7]} />
          <meshStandardMaterial color="#ffffff" roughness={0.94} flatShading />
        </Instances>
      )}
      <Instances specs={layout.bushSpecs} castShadow>
        <icosahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.95} flatShading />
      </Instances>
      <Instances specs={layout.flowerSpecs}>
        <icosahedronGeometry args={[0.11, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.86} flatShading />
      </Instances>
      <Instances specs={layout.grassSpecs}>
        <coneGeometry args={[0.11, 0.36, 4]} />
        <meshStandardMaterial color="#ffffff" roughness={0.96} flatShading />
      </Instances>
      <Instances specs={layout.rockSpecs} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.96} flatShading />
      </Instances>
    </group>
  )
}
