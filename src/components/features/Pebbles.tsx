'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { PEBBLES, TANK } from '@/data/mock'

const { height: H } = TANK
const FLOOR_Y = -H / 2

export default function Pebbles() {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const count = PEBBLES.length

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    PEBBLES.forEach((p, i) => {
      // Flatten bottom slightly so pebbles sit on floor
      dummy.position.set(p.x, FLOOR_Y + p.r * 0.55, p.z)
      dummy.rotation.set(p.rotX, Math.random() * Math.PI * 2, p.rotZ)
      // Squish pebbles to look more natural
      dummy.scale.set(p.r * (0.9 + Math.random() * 0.25), p.r * 0.65, p.r * (0.9 + Math.random() * 0.25))
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow receiveShadow>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial color="#b89060" roughness={0.82} metalness={0.04} />
    </instancedMesh>
  )
}
