'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TANK } from '@/data/mock'

interface Props {
  filterOn: boolean
  onToggle: () => void
}

const { height: H, depth: D, waterLevel: WL } = TANK
const FX = -6.8
const FZ = -D / 2 + 0.6
const bodyBot = -H / 2 + 0.3
const bodyTop = WL - 0.3
const bodyMid = (bodyBot + bodyTop) / 2
const bodyH = bodyTop - bodyBot

export default function TankFilter({ filterOn, onToggle }: Props) {
  const lightRef = useRef<THREE.Mesh>(null)
  const motorGlowRef = useRef<THREE.PointLight>(null)
  const hoverRef = useRef(false)

  useFrame((state) => {
    if (lightRef.current) {
      const mat = lightRef.current.material as THREE.MeshStandardMaterial
      if (filterOn) {
        mat.color.set('#00ff55')
        mat.emissive.set('#00aa33')
        mat.emissiveIntensity = 0.9 + Math.sin(state.clock.elapsedTime * 3) * 0.1
      } else {
        mat.color.set('#ff2200')
        mat.emissive.set('#aa1100')
        mat.emissiveIntensity = 0.6
      }
    }
    if (motorGlowRef.current) {
      motorGlowRef.current.intensity = filterOn
        ? 0.35 + Math.sin(state.clock.elapsedTime * 4) * 0.05
        : 0
    }
  })

  return (
    <group position={[FX, 0, FZ]}>
      {/* Main filter body — cylindrical housing */}
      <mesh position={[0, bodyMid, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.42, bodyH, 20]} />
        <meshStandardMaterial color="#2e3440" metalness={0.75} roughness={0.35} />
      </mesh>

      {/* Ribbed bands */}
      {[0.2, 0.5, -0.5, -1.2, -2.0].map((dy, i) => (
        <mesh key={i} position={[0, bodyMid + dy, 0]} castShadow>
          <torusGeometry args={[0.43, 0.045, 8, 20]} />
          <meshStandardMaterial color="#1a2030" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* Intake tube at bottom */}
      <mesh position={[0, bodyBot - 0.5, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 1.0, 12]} />
        <meshStandardMaterial color="#1c2030" metalness={0.7} roughness={0.4} />
      </mesh>

      {/* Intake screen at bottom */}
      <mesh position={[0, bodyBot - 1.0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.12, 16]} />
        <meshStandardMaterial color="#151c28" metalness={0.6} roughness={0.5} />
      </mesh>

      {/* Output nozzle — directs flow */}
      <mesh position={[0.28, bodyTop - 0.4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.55, 12]} />
        <meshStandardMaterial color="#222c3a" metalness={0.7} roughness={0.4} />
      </mesh>

      {/* Top cap (above water) */}
      <mesh position={[0, WL + 0.25, 0]}>
        <cylinderGeometry args={[0.44, 0.38, 0.55, 20]} />
        <meshStandardMaterial color="#34404e" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Switch base */}
      <mesh position={[0, WL + 0.75, 0]}>
        <boxGeometry args={[0.55, 0.32, 0.42]} />
        <meshStandardMaterial color="#1c2430" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Switch lever — clickable */}
      <mesh
        position={[filterOn ? 0.1 : -0.1, WL + 0.75, 0.22]}
        rotation={[0, 0, filterOn ? -0.25 : 0.25]}
        onClick={(e) => {
          e.stopPropagation()
          onToggle()
        }}
        onPointerEnter={(e) => {
          e.stopPropagation()
          hoverRef.current = true
          document.body.style.cursor = 'pointer'
        }}
        onPointerLeave={() => {
          hoverRef.current = false
          document.body.style.cursor = 'default'
        }}
      >
        <boxGeometry args={[0.22, 0.14, 0.12]} />
        <meshStandardMaterial color={filterOn ? '#2a9a4a' : '#7a2a2a'} metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Status LED */}
      <mesh ref={lightRef} position={[0, WL + 1.1, 0.2]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial color="#00ff55" emissive="#00aa33" emissiveIntensity={0.9} />
      </mesh>

      {/* Motor glow light inside filter */}
      <pointLight ref={motorGlowRef} position={[0, bodyMid, 0.5]} color="#40c8ff" intensity={0.35} distance={3} />

      {/* Suction cup attachments */}
      {[-1.0, 0.5, 2.0].map((dy, i) => (
        <mesh key={i} position={[-0.44, bodyMid + dy, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.06, 10]} />
          <meshStandardMaterial color="#1a1a20" roughness={0.9} />
        </mesh>
      ))}

      {/* Click hint text mesh — small label */}
      <mesh position={[0.6, WL + 0.75, 0]}>
        <boxGeometry args={[0.02, 0.25, 0.18]} />
        <meshStandardMaterial color="#0a0a10" />
      </mesh>
    </group>
  )
}
