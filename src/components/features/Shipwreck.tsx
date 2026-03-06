'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { TANK } from '@/data/mock'

const { height: H } = TANK
const FLOOR_Y = -H / 2 + 0.08

function makeTextTexture(text: string, w: number, h: number) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = 'rgba(0,0,0,0)'
  ctx.fillRect(0, 0, w, h)
  ctx.font = `bold ${Math.round(h * 0.55)}px serif`
  ctx.fillStyle = '#111111'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, w / 2, h / 2)
  const tex = new THREE.CanvasTexture(canvas)
  return tex
}

export default function Shipwreck() {
  const textTex = useMemo(() => makeTextTexture('seabench', 512, 96), [])

  const SHIP_X = -4.2
  const SHIP_Z = -0.5

  return (
    <group position={[SHIP_X, FLOOR_Y, SHIP_Z]} rotation={[0, 0.3, 0.12]}>
      {/* Hull — main body, cracked/broken */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[3.8, 0.95, 1.4]} />
        <meshStandardMaterial color="#4a3520" roughness={0.92} metalness={0.08} />
      </mesh>

      {/* Hull interior (broken top) */}
      <mesh position={[0.4, 1.12, 0]} rotation={[0.25, 0, 0.18]} castShadow>
        <boxGeometry args={[2.8, 0.12, 1.3]} />
        <meshStandardMaterial color="#372810" roughness={1} />
      </mesh>

      {/* Bow */}
      <mesh position={[1.95, 0.45, 0]} rotation={[0, 0, 0.08]}>
        <coneGeometry args={[0.7, 0.7, 4, 1, false, Math.PI / 4]} />
        <meshStandardMaterial color="#3e2d18" roughness={0.95} />
      </mesh>

      {/* Stern */}
      <mesh position={[-1.95, 0.38, 0]} rotation={[0, 0, -0.1]}>
        <boxGeometry args={[0.6, 0.75, 1.3]} />
        <meshStandardMaterial color="#3a2810" roughness={0.95} />
      </mesh>

      {/* Broken mast (snapped) */}
      <mesh position={[0.6, 1.55, 0.1]} rotation={[0.08, 0, 0.75]} castShadow>
        <cylinderGeometry args={[0.055, 0.07, 2.2, 8]} />
        <meshStandardMaterial color="#2e2010" roughness={0.9} />
      </mesh>

      {/* Mast fragment on deck */}
      <mesh position={[-0.5, 1.05, -0.3]} rotation={[0.2, 0.3, 1.4]}>
        <cylinderGeometry args={[0.04, 0.055, 1.1, 8]} />
        <meshStandardMaterial color="#2e2010" roughness={0.9} />
      </mesh>

      {/* Porthole L */}
      <mesh position={[0.8, 0.6, 0.71]}>
        <torusGeometry args={[0.14, 0.035, 8, 16]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0.8, 0.6, 0.71]}>
        <circleGeometry args={[0.13, 16]} />
        <meshStandardMaterial color="#0a2030" transparent opacity={0.6} />
      </mesh>

      {/* Porthole R */}
      <mesh position={[-0.4, 0.6, 0.71]}>
        <torusGeometry args={[0.14, 0.035, 8, 16]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[-0.4, 0.6, 0.71]}>
        <circleGeometry args={[0.13, 16]} />
        <meshStandardMaterial color="#0a2030" transparent opacity={0.6} />
      </mesh>

      {/* SEABENCH lettering plane */}
      <mesh position={[0.2, 0.55, 0.72]}>
        <planeGeometry args={[2.2, 0.4]} />
        <meshStandardMaterial
          map={textTex ?? undefined}
          transparent
          opacity={0.95}
          roughness={1}
          alphaTest={0.05}
        />
      </mesh>

      {/* Coral / barnacle growth blobs */}
      {[[-0.8, 0.1, 0.6], [1.2, 0.08, -0.5], [-1.5, 0.05, 0.3]].map(([bx, by, bz], i) => (
        <mesh key={i} position={[bx, by, bz]}>
          <sphereGeometry args={[0.1 + Math.random() * 0.08, 8, 6]} />
          <meshStandardMaterial color={['#6a3a20', '#4a2a50', '#2a4a30'][i]} roughness={1} />
        </mesh>
      ))}

      {/* Seaweed tufts */}
      {[[-1.0, 0.5, 0.4], [1.3, 0.4, -0.3]].map(([bx, by, bz], i) => (
        <mesh key={i} position={[bx, by, bz]} rotation={[0, Math.random(), 0]}>
          <coneGeometry args={[0.06, 0.45, 4]} />
          <meshStandardMaterial color="#1a4a20" roughness={1} />
        </mesh>
      ))}

      {/* Anchor debris */}
      <mesh position={[-1.8, 0.18, 0.5]} rotation={[0.3, 0.2, 1.2]}>
        <torusGeometry args={[0.18, 0.04, 6, 12]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.5} roughness={0.7} />
      </mesh>
    </group>
  )
}
