'use client'

import { useRef, useCallback } from 'react'
import { useFrame, useThree, ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { TANK } from '@/data/mock'

const { height: H } = TANK
const FLOOR_Y = -H / 2

const PLANT_X = 5.5
const PLANT_Z = 0.5

function Leaf({
  position,
  baseRotation,
  scale,
  color,
  swayOffset,
  springAngle,
}: {
  position: [number, number, number]
  baseRotation: [number, number, number]
  scale: [number, number, number]
  color: string
  swayOffset: number
  springAngle: React.MutableRefObject<number>
}) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    const sway =
      Math.sin(t * 1.4 + swayOffset) * 0.07 +
      Math.sin(t * 0.9 + swayOffset * 0.5) * 0.03
    meshRef.current.rotation.z = baseRotation[2] + sway + springAngle.current * 0.62
    meshRef.current.rotation.x = baseRotation[0] + Math.sin(t * 1.1 + swayOffset) * 0.025
  })

  return (
    <mesh ref={meshRef} position={position} rotation={baseRotation} scale={scale}>
      <sphereGeometry args={[1, 10, 6]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.45}
        roughness={0.55}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

function StemGroup({ springAngle }: { springAngle: React.MutableRefObject<number> }) {
  const stemRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!stemRef.current) return
    const t = state.clock.elapsedTime
    const sway = Math.sin(t * 1.3) * 0.045 + Math.sin(t * 0.7) * 0.02
    stemRef.current.rotation.z = sway + springAngle.current * 0.5
  })

  return (
    <group ref={stemRef}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.055, 0.075, 1.1, 8]} />
        <meshStandardMaterial color="#28a838" emissive="#1a7028" emissiveIntensity={0.4} roughness={0.75} />
      </mesh>
      <mesh position={[0.02, 1.55, 0.01]}>
        <cylinderGeometry args={[0.05, 0.058, 1.1, 8]} />
        <meshStandardMaterial color="#30b840" emissive="#207830" emissiveIntensity={0.4} roughness={0.75} />
      </mesh>
      <mesh position={[0.04, 2.55, 0.02]}>
        <cylinderGeometry args={[0.042, 0.052, 1.1, 8]} />
        <meshStandardMaterial color="#38c848" emissive="#258035" emissiveIntensity={0.4} roughness={0.75} />
      </mesh>
      <mesh position={[0.06, 3.45, 0.02]}>
        <cylinderGeometry args={[0.032, 0.044, 1.1, 8]} />
        <meshStandardMaterial color="#40d852" emissive="#2a9040" emissiveIntensity={0.4} roughness={0.75} />
      </mesh>
    </group>
  )
}

export default function Plant() {
  const springAngle = useRef(0)
  const springVel = useRef(0)
  const isDragging = useRef(false)
  const dragStartX = useRef(0)
  const dragStartAngle = useRef(0)
  const { gl } = useThree()

  useFrame((_, dt) => {
    if (!isDragging.current) {
      const k = 6.0
      const damp = 3.2
      const acc = -k * springAngle.current - damp * springVel.current
      springVel.current += acc * dt
      springAngle.current += springVel.current * dt
    }
  })

  const onPointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    isDragging.current = true
    dragStartX.current = e.nativeEvent.clientX
    dragStartAngle.current = springAngle.current
    gl.domElement.setPointerCapture(e.nativeEvent.pointerId)
    document.body.style.cursor = 'grabbing'
  }, [gl])

  const onPointerMove = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!isDragging.current) return
    const dx = (e.nativeEvent.clientX - dragStartX.current) / window.innerWidth
    springAngle.current = dragStartAngle.current + dx * 2.5
    springVel.current = 0
  }, [])

  const onPointerUp = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!isDragging.current) return
    isDragging.current = false
    springVel.current = -springAngle.current * 4.0
    document.body.style.cursor = 'default'
    try { gl.domElement.releasePointerCapture(e.nativeEvent.pointerId) } catch (_) {}
  }, [gl])

  return (
    <group
      position={[PLANT_X, FLOOR_Y, PLANT_Z]}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerEnter={() => { document.body.style.cursor = 'grab' }}
      onPointerLeave={() => { if (!isDragging.current) document.body.style.cursor = 'default' }}
    >
      <StemGroup springAngle={springAngle} />

      {/* Low leaf cluster */}
      <Leaf position={[0.5, 1.1, 0.0]} baseRotation={[0.1, 0.3, 0.5]} scale={[1.0, 0.42, 0.35]} color="#38e050" swayOffset={0} springAngle={springAngle} />
      <Leaf position={[-0.45, 1.2, 0.12]} baseRotation={[-0.1, -0.2, -0.55]} scale={[1.05, 0.44, 0.35]} color="#44e85c" swayOffset={0.8} springAngle={springAngle} />
      <Leaf position={[0.1, 1.0, 0.55]} baseRotation={[0.4, 0.1, 0.1]} scale={[0.90, 0.38, 0.30]} color="#3cd848" swayOffset={0.4} springAngle={springAngle} />

      {/* Mid leaf cluster */}
      <Leaf position={[0.6, 2.1, -0.1]} baseRotation={[0.15, 0.4, 0.65]} scale={[1.15, 0.50, 0.40]} color="#42f060" swayOffset={1.2} springAngle={springAngle} />
      <Leaf position={[-0.55, 2.2, 0.12]} baseRotation={[-0.1, -0.3, -0.7]} scale={[1.12, 0.48, 0.38]} color="#38e855" swayOffset={1.9} springAngle={springAngle} />
      <Leaf position={[0.15, 2.3, 0.60]} baseRotation={[0.35, 0.1, 0.2]} scale={[0.95, 0.42, 0.34]} color="#48e868" swayOffset={0.5} springAngle={springAngle} />
      <Leaf position={[-0.1, 2.0, -0.55]} baseRotation={[-0.3, -0.1, -0.3]} scale={[0.90, 0.40, 0.32]} color="#3de058" swayOffset={2.2} springAngle={springAngle} />

      {/* Upper leaf cluster */}
      <Leaf position={[0.65, 3.1, 0.0]} baseRotation={[0.1, 0.5, 0.75]} scale={[1.25, 0.55, 0.44]} color="#50f870" swayOffset={2.4} springAngle={springAngle} />
      <Leaf position={[-0.60, 3.2, 0.10]} baseRotation={[-0.12, -0.4, -0.8]} scale={[1.20, 0.52, 0.42]} color="#45f065" swayOffset={3.1} springAngle={springAngle} />
      <Leaf position={[0.25, 3.5, -0.45]} baseRotation={[0.2, 0.2, 0.3]} scale={[1.0, 0.44, 0.36]} color="#55f875" swayOffset={1.7} springAngle={springAngle} />

      {/* Tip leaves */}
      <Leaf position={[0.45, 4.1, 0.10]} baseRotation={[0.05, 0.3, 0.6]} scale={[1.10, 0.48, 0.38]} color="#58ff78" swayOffset={2.8} springAngle={springAngle} />
      <Leaf position={[-0.40, 4.2, -0.10]} baseRotation={[-0.05, -0.25, -0.65]} scale={[1.02, 0.44, 0.36]} color="#50f870" swayOffset={3.6} springAngle={springAngle} />
    </group>
  )
}
