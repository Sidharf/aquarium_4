'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TANK } from '@/data/mock'

const { width: W, height: H, depth: D, waterLevel: WL } = TANK
const XMIN = -W / 2 + 1.2
const XMAX = W / 2 - 1.2
const YMIN = -H / 2 + 1.2
const YMAX = WL - 0.8
const ZMIN = -D / 2 + 0.6
const ZMAX = D / 2 - 0.8

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v))
}

export default function BluesFish() {
  const groupRef = useRef<THREE.Group>(null)
  const bodyRef = useRef<THREE.Mesh>(null)
  const eyeLRef = useRef<THREE.Mesh>(null)
  const eyeRRef = useRef<THREE.Mesh>(null)
  const tailLRef = useRef<THREE.Mesh>(null)
  const tailRRef = useRef<THREE.Mesh>(null)

  const target = useRef(new THREE.Vector3(0, 0, 0))
  const velocity = useRef(new THREE.Vector3(0, 0, 0))
  const scared = useRef(false)
  const scaredTimer = useRef(0)
  const angle = useRef(0)

  const position = useMemo(() => new THREE.Vector3(
    (Math.random() - 0.5) * 8,
    (Math.random() - 0.5) * 4,
    (Math.random() - 0.5) * 2
  ), [])

  useFrame((state, dt) => {
    const group = groupRef.current
    if (!group) return
    const t = state.clock.elapsedTime

    // Scared countdown
    if (scared.current) {
      scaredTimer.current -= dt
      if (scaredTimer.current <= 0) scared.current = false
    }

    // Retarget randomly
    const dist = group.position.distanceTo(target.current)
    if (dist < 0.6 || Math.random() < 0.008) {
      target.current.set(
        clamp((Math.random() - 0.5) * (W - 2), XMIN, XMAX),
        clamp((Math.random() - 0.5) * 5, YMIN, YMAX),
        clamp((Math.random() - 0.5) * (D - 1.5), ZMIN, ZMAX)
      )
    }

    const dir = target.current.clone().sub(group.position).normalize()
    const speed = scared.current ? 7.5 : 1.8
    velocity.current.lerp(dir.multiplyScalar(speed), dt * (scared.current ? 6 : 2))
    group.position.addScaledVector(velocity.current, dt)
    group.position.x = clamp(group.position.x, XMIN, XMAX)
    group.position.y = clamp(group.position.y, YMIN, YMAX)
    group.position.z = clamp(group.position.z, ZMIN, ZMAX)

    // Face direction
    if (velocity.current.lengthSq() > 0.01) {
      angle.current = Math.atan2(velocity.current.x, velocity.current.z)
      group.rotation.y = angle.current
    }

    // Gentle pitch/roll with swim
    group.rotation.z = Math.sin(t * 2.2) * 0.06
    if (scared.current) {
      group.rotation.z = Math.sin(t * 18) * 0.35
    }

    // Tail wag
    const wagSpeed = scared.current ? 20 : 4
    if (tailLRef.current && tailRRef.current) {
      const wag = Math.sin(t * wagSpeed) * (scared.current ? 0.55 : 0.22)
      tailLRef.current.rotation.y = wag
      tailRRef.current.rotation.y = -wag
    }

    // Eye scale (widen when scared)
    const eyeScale = scared.current ? 1.55 : 1
    if (eyeLRef.current) eyeLRef.current.scale.setScalar(THREE.MathUtils.lerp(eyeLRef.current.scale.x, eyeScale, dt * 8))
    if (eyeRRef.current) eyeRRef.current.scale.setScalar(THREE.MathUtils.lerp(eyeRRef.current.scale.x, eyeScale, dt * 8))
  })

  return (
    <group ref={groupRef} position={position} onClick={(e) => {
      e.stopPropagation()
      scared.current = true
      scaredTimer.current = 3
    }}>
      {/* Body */}
      <mesh ref={bodyRef} scale={[0.62, 0.42, 0.34]} castShadow>
        <sphereGeometry args={[1, 28, 18]} />
        <meshStandardMaterial color="#192660" roughness={0.25} metalness={0.15} />
      </mesh>

      {/* Body sheen highlight */}
      <mesh position={[0.1, 0.1, 0]} scale={[0.28, 0.2, 0.15]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color="#3a5acc" transparent opacity={0.3} roughness={0} metalness={0.2} />
      </mesh>

      {/* Dorsal fin */}
      <mesh position={[0, 0.47, 0]} rotation={[0, 0, -0.15]}>
        <coneGeometry args={[0.1, 0.38, 4]} />
        <meshStandardMaterial color="#d4a010" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>

      {/* Pectoral fin L */}
      <mesh position={[0, -0.05, 0.34]} rotation={[0.5, 0, -0.4]}>
        <coneGeometry args={[0.08, 0.25, 4]} />
        <meshStandardMaterial color="#c89010" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* Pectoral fin R */}
      <mesh position={[0, -0.05, -0.34]} rotation={[-0.5, 0, -0.4]}>
        <coneGeometry args={[0.08, 0.25, 4]} />
        <meshStandardMaterial color="#c89010" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* Anal fin */}
      <mesh position={[-0.2, -0.4, 0]} rotation={[0, 0, 0.3]}>
        <coneGeometry args={[0.07, 0.2, 4]} />
        <meshStandardMaterial color="#d4a010" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>

      {/* Tail fork L */}
      <mesh ref={tailLRef} position={[-0.58, 0.08, 0.08]} rotation={[0, 0, Math.PI * 0.55]}>
        <coneGeometry args={[0.14, 0.38, 4]} />
        <meshStandardMaterial color="#e8c020" roughness={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* Tail fork R */}
      <mesh ref={tailRRef} position={[-0.58, -0.08, -0.08]} rotation={[0, 0, Math.PI * 0.45]}>
        <coneGeometry args={[0.14, 0.38, 4]} />
        <meshStandardMaterial color="#e8c020" roughness={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* Eye L white */}
      <mesh ref={eyeLRef} position={[0.52, 0.1, 0.25]}>
        <sphereGeometry args={[0.095, 10, 10]} />
        <meshStandardMaterial color="#f0f0f0" roughness={0} />
      </mesh>
      {/* Eye L iris */}
      <mesh position={[0.57, 0.1, 0.25]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
      {/* Eye L glint */}
      <mesh position={[0.6, 0.13, 0.26]}>
        <sphereGeometry args={[0.02, 5, 5]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
      </mesh>

      {/* Eye R white */}
      <mesh ref={eyeRRef} position={[0.52, 0.1, -0.25]}>
        <sphereGeometry args={[0.095, 10, 10]} />
        <meshStandardMaterial color="#f0f0f0" roughness={0} />
      </mesh>
      {/* Eye R iris */}
      <mesh position={[0.57, 0.1, -0.25]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
      {/* Eye R glint */}
      <mesh position={[0.6, 0.13, -0.26]}>
        <sphereGeometry args={[0.02, 5, 5]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5} />
      </mesh>
    </group>
  )
}
