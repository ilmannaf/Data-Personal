import * as THREE from 'three'

const standard = (color: string, roughness = 0.9, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, flatShading: true, ...extra })

const glowing = (color: string) => new THREE.MeshBasicMaterial({ color })

export const MAT = {
  cream: standard('#f5ead1', 0.94),
  creamLight: standard('#fbf3e1', 0.92),
  creamDeep: standard('#e6d6b5', 0.95),
  stone: standard('#d9c7a4', 0.97),
  stoneDark: standard('#bea982', 0.98),
  wood: standard('#a8784f', 0.92),
  woodDark: standard('#7f5d43', 0.94),
  woodLight: standard('#cfa06b', 0.9),
  woodPale: standard('#e2c08d', 0.92),
  tealDark: standard('#35564f', 0.82),
  tealMid: standard('#477b70', 0.8),
  mint: standard('#65c9b4', 0.72),
  mintDark: standard('#3f9a8a', 0.75),
  coral: standard('#e88668', 0.84),
  coralDeep: standard('#c9654c', 0.86),
  olive: standard('#a6c96a', 0.86),
  oliveDeep: standard('#7fa04b', 0.88),
  dome: standard('#5cc0ad', 0.42, { metalness: 0.08 }),
  cobalt: standard('#6f8ce6', 0.78),
  cobaltDark: standard('#4f69c4', 0.8),
  gold: standard('#e7b65f', 0.55, { metalness: 0.25 }),
  goldDark: standard('#c08b3f', 0.6, { metalness: 0.2 }),
  goldSoft: standard('#eed9a4', 0.86),
  rose: standard('#e07f9b', 0.85),
  roseDeep: standard('#c9657f', 0.85),
  leaf: standard('#6cb26f', 0.95),
  leafDark: standard('#4f9360', 0.95),
  antenna: standard('#6d7b79', 0.6, { metalness: 0.3 }),
  niche: standard('#35545a', 0.95),
  paleBlue: standard('#a9d6df', 0.7),
  glowWarm: glowing('#ffe3a6'),
  glowCoral: glowing('#ffb28f'),
  screenCyan: glowing('#a4ede1'),
  screenBlue: glowing('#a9c4ff'),
  lantern: glowing('#ffe7b0'),
  beam: new THREE.MeshBasicMaterial({
    color: '#fff0bf',
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  }),
  smoke: [0, 1, 2].map(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#fbf6e8',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
  ),
}

export function padMaterial(color: string, active: boolean) {
  const base = new THREE.Color(color).lerp(new THREE.Color('#f9f1de'), active ? 0.42 : 0.66)
  return new THREE.MeshStandardMaterial({ color: base, roughness: 0.94, flatShading: true })
}
