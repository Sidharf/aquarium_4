'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TANK } from '@/data/mock'

const { width: W, height: H, depth: D, waterLevel: WL } = TANK

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v))
}

// Clownfish stays near bottom-right area (plant zone)
const HOME_X = 4.5
const HOME_Y = -H / 2 + 1.5
const HOME_Z = 0.5
const WANDER_R = 2.5

export default function OrangeFish() {
  const groupRef = useRef<THREE.Group>(null)
  const tailRef = useRef<THREE.Group>(null)
  const target = useRef(new THREE.Vector3(HOME_X, HOME_Y, HOME_Z))
  const velocity = useRef(new THREE.Vector3(0, 0, 0))
  const yaw = useRef(0)

  const position = useMemo(() => new THREE.Vector3(HOME_X, HOME_Y, HOME_Z), [])

  useFrame((state, dt) => {
    const group = groupRef.current
    if (!group) return
    const t = state.clock.elapsedTime

    // Wander within home zone
    const dist = group.position.distanceTo(target.current)
    if (dist < 0.5 || Math.random() < 0.012) {
      const ang = Math.random() * Math.PI * 2
      const r = Math.random() * WANDER_R
      target.current.set(
        clamp(HOME_X + Math.cos(ang) * r, -W / 2 + 1, W / 2 - 1),
        clamp(HOME_Y + (Math.random() - 0.5) * 1.8, -H / 2 + 0.8, WL - 1),
        clamp(HOME_Z + Math.sin(ang) * r * 0.6, -D / 2 + 0.8, D / 2 - 0.9)
      )
    }

    const dir = target.current.clone().sub(group.position).normalize()
    velocity.current.lerp(dir.multiplyScalar(1.3), dt * 2.5)
    group.position.addScaledVector(velocity.current, dt)

    group.position.x = clamp(group.position.x, -W / 2 + 1, W / 2 - 1)
    group.position.y = clamp(group.position.y, -H / 2 + 0.8, WL - 1)
    group.position.z = clamp(group.position.z, -D / 2 + 0.8, D / 2 - 0.9)

    if (velocity.current.lengthSq() > 0.01) {
      yaw.current = Math.atan2(velocity.current.x, velocity.current.z)
      group.rotation.y = yaw.current
    }

    group.rotation.z = Math.sin(t * 2.8) * 0.06

    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 5.5) * 0.28
    }
  })

  return (
    <group ref={groupRef} position={position}>
      {/* Orange body */}
      <mesh scale={[0.55, 0.37, 0.30]} castShadow>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#e8550a" roughness={0.3} metalness={0.05} />
      </mesh>

      {/* White stripe 1 — front */}
      <mesh position={[0.28, 0, 0]} scale={[0.08, 0.38, 0.32]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color="#f8f8f8" roughness={0.2} />
      </mesh>

      {/* White stripe 2 — mid */}
      <mesh position={[-0.08, 0, 0]} scale={[0.07, 0.36, 0.30]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.2} />
      </mesh>

      {/* Orange back section */}
      <mesh position={[-0.2, 0, 0]} scale={[0.32, 0.34, 0.27]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color="#d94a08" roughness={0.35} />
      </mesh>

      {/* Dorsal fin */}
      <mesh position={[0.05, 0.4, 0]} rotation={[0, 0, -0.1]}>
        <coneGeometry args={[0.1, 0.34, 4]} />
        <meshStandardMaterial color="#e86020" roughness={0.4} side={THREE.DoubleSide} />
      </mesh>

      {/* Anal fin */}
      <mesh position={[-0.1, -0.35, 0]} rotation={[0, 0, 0.3]}>
        <coneGeometry args={[0.07, 0.22, 4]} />
        <meshStandardMaterial color="#e06020" side={THREE.DoubleSide} />
      </mesh>

      {/* Pectoral fin L */}
      <mesh position={[0.05, -0.05, 0.28]} rotation={[0.5, 0, -0.3]}>
        <coneGeometry args={[0.07, 0.22, 4]} />
        <meshStandardMaterial color="#f07030" transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>

      {/* Pectoral fin R */}
      <mesh position={[0.05, -0.05, -0.28]} rotation={[-0.5, 0, -0.3]}>
        <coneGeometry args={[0.07, 0.22, 4]} />
        <meshStandardMaterial color="#f07030" transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>

      {/* Tail group */}
      <group ref={tailRef} position={[-0.5, 0, 0]}>
        <mesh position={[-0.1, 0.1, 0.06]} rotation={[0, 0, Math.PI * 0.55]}>
          <coneGeometry args={[0.12, 0.32, 4]} />
          <meshStandardMaterial color="#e86020" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-0.1, -0.1, -0.06]} rotation={[0, 0, Math.PI * 0.45]}>
          <coneGeometry args={[0.12, 0.32, 4]} />
          <meshStandardMaterial color="#e86020" side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Eyes */}
      <mesh position={[0.48, 0.1, 0.22]}>
        <sphereGeometry args={[0.085, 10, 10]} />
        <meshStandardMaterial color="#f0f0f0" roughness={0} />
      </mesh>
      <mesh position={[0.53, 0.1, 0.22]}>
        <sphereGeometry args={[0.052, 8, 8]} />
        <meshStandardMaterial color="#050505" />
      </mesh>
      <mesh position={[0.48, 0.1, -0.22]}>
        <sphereGeometry args={[0.085, 10, 10]} />
        <meshStandardMaterial color="#f0f0f0" roughness={0} />
      </mesh>
      <mesh position={[0.53, 0.1, -0.22]}>
        <sphereGeometry args={[0.052, 8, 8]} />
        <meshStandardMaterial color="#050505" />
      </mesh>
    </group>
  )
}
