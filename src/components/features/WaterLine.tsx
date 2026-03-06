'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TANK, BUBBLES_COUNT } from '@/data/mock'

const { width: W, depth: D, waterLevel: WL } = TANK

const vertexShader = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec4 modelPos = modelMatrix * vec4(position, 1.0);

    float a = sin(modelPos.x * 0.9 + uTime * 1.6) * 0.13;
    float b = sin(modelPos.z * 1.4 + uTime * 1.1) * 0.09;
    float c = sin(modelPos.x * 1.8 + modelPos.z * 1.0 + uTime * 2.2) * 0.04;
    float d = sin(modelPos.x * 0.5 - modelPos.z * 0.7 + uTime * 0.8) * 0.05;
    modelPos.y += a + b + c + d;
    vElevation = a + b;

    gl_Position = projectionMatrix * viewMatrix * modelPos;
  }
`

const fragmentShader = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    float shimA = sin(vUv.x * 18.0 + uTime * 5.0) * 0.5 + 0.5;
    float shimB = sin(vUv.y * 14.0 + uTime * 3.5) * 0.5 + 0.5;
    float shim = shimA * shimB;

    vec3 deep   = vec3(0.08, 0.40, 0.75);
    vec3 light  = vec3(0.80, 0.96, 1.00);
    vec3 col = mix(deep, light, shim * 0.75 + vElevation * 0.6 + 0.2);

    float alpha = 0.88 + shim * 0.10;
    gl_FragColor = vec4(col, alpha);
  }
`

function WaterSurface() {
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])

  useFrame((_, dt) => {
    if (matRef.current) matRef.current.uniforms.uTime.value += dt
  })

  return (
    <mesh position={[0, WL, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
      <planeGeometry args={[W - 0.25, D - 0.25, 60, 35]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  )
}

function Bubbles() {
  const pointsRef = useRef<THREE.Points>(null)
  const count = BUBBLES_COUNT

  const { positions, speeds, wobble } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    const wobble = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * (W - 1)
      positions[i * 3 + 1] = Math.random() * TANK.height - TANK.height / 2
      positions[i * 3 + 2] = (Math.random() - 0.5) * (D - 0.5)
      speeds[i]  = 0.6 + Math.random() * 1.8
      wobble[i]  = Math.random() * Math.PI * 2
    }
    return { positions, speeds, wobble }
  }, [count])

  useFrame((state, dt) => {
    if (!pointsRef.current) return
    const pos = pointsRef.current.geometry.attributes.position.array as Float32Array
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] += speeds[i] * dt
      pos[i * 3]     += Math.sin(t * speeds[i] + wobble[i]) * 0.006
      if (pos[i * 3 + 1] > WL - 0.15) {
        pos[i * 3 + 1] = -TANK.height / 2 + Math.random() * 1.5
        pos[i * 3]     = (Math.random() - 0.5) * (W - 1)
        pos[i * 3 + 2] = (Math.random() - 0.5) * (D - 0.5)
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef} renderOrder={2}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        color="#9adeff"
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

function WaterParticles() {
  const count = 1800
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * (W - 0.5)
      pos[i * 3 + 1] = Math.random() * TANK.height - TANK.height / 2
      pos[i * 3 + 2] = (Math.random() - 0.5) * (D - 0.5)
    }
    return pos
  }, [count])

  const pointsRef = useRef<THREE.Points>(null)
  useFrame((state) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.05) * 0.01
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.025}
        color="#a0d8ff"
        transparent
        opacity={0.28}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

export default function WaterLine() {
  return (
    <group>
      <WaterParticles />
      <Bubbles />
      <WaterSurface />
    </group>
  )
}
