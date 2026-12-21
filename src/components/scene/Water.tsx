import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { WATER_Y } from '../../game/layout'

const vertexShader = `
  varying vec2 vWorldXZ;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldXZ = worldPosition.xz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const fragmentShader = `
  uniform float uTime;
  uniform vec3 uShallow;
  uniform vec3 uMid;
  uniform vec3 uDeep;
  uniform vec3 uSky;
  uniform vec3 uFoam;
  uniform vec3 uHighlight;
  varying vec2 vWorldXZ;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 p = vWorldXZ;
    float r = length(p);
    float angle = atan(p.y, p.x);
    float noise = valueNoise(p * 0.32 + vec2(uTime * 0.06, -uTime * 0.045));

    vec3 color = mix(uShallow, uMid, smoothstep(30.0, 86.0, r));
    color = mix(color, uDeep, smoothstep(80.0, 165.0, r));
    color = mix(color, uSky, smoothstep(155.0, 300.0, r));

    float wave =
      sin(p.x * 0.62 + uTime * 0.72) * 0.5 +
      sin(p.y * 0.78 - uTime * 0.55 + p.x * 0.14) * 0.35 +
      (noise - 0.5) * 0.9;
    color += vec3(0.03, 0.055, 0.05) * (wave - 0.15) * (1.0 - smoothstep(120.0, 220.0, r));

    float glintField =
      sin(p.x * 2.7 + p.y * 1.2 - uTime * 1.05) *
      sin(p.y * 2.35 - p.x * 0.7 + uTime * 0.8) * 0.5 + 0.5;
    float glintMask = valueNoise(p * 0.42 + vec2(uTime * 0.09, -uTime * 0.06));
    float glint = smoothstep(0.9, 0.995, glintField) * smoothstep(0.48, 0.82, glintMask);
    glint *= smoothstep(40.5, 47.0, r) * (1.0 - smoothstep(115.0, 190.0, r));
    color += uHighlight * glint * 0.16;

    float edgeNoise = valueNoise(vec2(angle * 3.2, uTime * 0.2));
    float shore = 41.9 + edgeNoise * 0.3 + sin(angle * 38.0 + uTime * 0.55) * 0.08;
    float foam = smoothstep(0.25, 0.0, abs(r - shore));
    float ripple = valueNoise(vec2(angle * 9.0, uTime * 0.35 + r * 0.8));
    float foam2 =
      smoothstep(
        0.12,
        0.0,
        abs(r - (42.75 + edgeNoise * 0.6 + sin(uTime * 0.4 + angle * 9.0) * 0.3))
      ) *
      (0.45 + ripple * 0.4);
    color = mix(color, uFoam, clamp(foam * 0.8 + foam2 * 0.55, 0.0, 0.86));

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export default function Water() {
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uShallow: { value: new THREE.Color('#93e4d6') },
      uMid: { value: new THREE.Color('#6fd0cb') },
      uDeep: { value: new THREE.Color('#54bcc2') },
      uSky: { value: new THREE.Color('#b7e6dd') },
      uFoam: { value: new THREE.Color('#f3fcf8') },
      uHighlight: { value: new THREE.Color('#ffe9c4') },
    }),
    [],
  )

  useFrame((state) => {
    if (materialRef.current) materialRef.current.uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={WATER_Y}>
      <planeGeometry args={[560, 560, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        toneMapped
      />
    </mesh>
  )
}
