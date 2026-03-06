'use client'

import { Canvas } from '@react-three/fiber'
import { Suspense, useState, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { TANK } from '@/data/mock'
import WaterLine from './features/WaterLine'
import TankFilter from './features/TankFilter'
import BluesFish from './features/BluesFish'
import Shipwreck from './features/Shipwreck'
import OrangeFish from './features/OrangeFish'
import Plant from './features/Plant'
import Pebbles from './features/Pebbles'

const { width: W, height: H, depth: D, waterLevel: WL } = TANK

function TankStructure() {
  return (
    <group>
      {/* Sand bottom */}
      <mesh position={[0, -H / 2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D, 1, 1]} />
        <meshStandardMaterial color="#5a4530" roughness={1} />
      </mesh>

      {/* Back wall — gradient-like deep blue */}
      <mesh position={[0, 0, -D / 2]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color="#122840" roughness={0.9} />
      </mesh>

      {/* Left wall glass */}
      <mesh position={[-W / 2 - 0.05, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[D, H]} />
        <meshPhysicalMaterial
          color="#88ccff"
          transparent
          opacity={0.07}
          roughness={0}
          metalness={0}
          transmission={0.95}
          thickness={0.3}
        />
      </mesh>

      {/* Right wall glass */}
      <mesh position={[W / 2 + 0.05, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[D, H]} />
        <meshPhysicalMaterial
          color="#88ccff"
          transparent
          opacity={0.07}
          roughness={0}
          metalness={0}
          transmission={0.95}
          thickness={0.3}
        />
      </mesh>

      {/* Front glass */}
      <mesh position={[0, 0, D / 2 + 0.05]}>
        <planeGeometry args={[W, H]} />
        <meshPhysicalMaterial
          color="#aaddff"
          transparent
          opacity={0.04}
          roughness={0}
          metalness={0}
          transmission={0.98}
          thickness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Metal frame — bottom */}
      <mesh position={[0, -H / 2 - 0.18, 0]}>
        <boxGeometry args={[W + 0.5, 0.35, D + 0.5]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Metal frame — top */}
      <mesh position={[0, H / 2 + 0.18, 0]}>
        <boxGeometry args={[W + 0.5, 0.35, D + 0.5]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Left pillar */}
      <mesh position={[-W / 2 - 0.18, 0, D / 2 + 0.18]}>
        <boxGeometry args={[0.35, H + 0.7, 0.35]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Right pillar */}
      <mesh position={[W / 2 + 0.18, 0, D / 2 + 0.18]}>
        <boxGeometry args={[0.35, H + 0.7, 0.35]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Back-left pillar */}
      <mesh position={[-W / 2 - 0.18, 0, -D / 2 - 0.18]}>
        <boxGeometry args={[0.35, H + 0.7, 0.35]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Back-right pillar */}
      <mesh position={[W / 2 + 0.18, 0, -D / 2 - 0.18]}>
        <boxGeometry args={[0.35, H + 0.7, 0.35]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  )
}

function AlgaeOverlay({ filterOn }: { filterOn: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const levelRef = useRef(0)

  useFrame((_, dt) => {
    if (!filterOn) {
      levelRef.current = Math.min(1, levelRef.current + dt / 10)
    } else {
      levelRef.current = Math.max(0, levelRef.current - dt / 4)
    }
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial
      mat.opacity = levelRef.current * 0.45
      mat.needsUpdate = false
    }
  })

  return (
    <mesh ref={meshRef} position={[0, 0, D / 2 + 0.06]} renderOrder={5}>
      <planeGeometry args={[W, H]} />
      <meshStandardMaterial
        color="#1a5c10"
        transparent
        opacity={0}
        side={THREE.DoubleSide}
        depthWrite={false}
        roughness={1}
      />
    </mesh>
  )
}

function WaterVolume() {
  // Fill from floor (y=-H/2) to waterLevel (y=WL)
  const volH = WL + H / 2          // total height of water
  const centerY = -H / 2 + volH / 2 // center of volume
  return (
    <mesh position={[0, centerY, 0]}>
      <boxGeometry args={[W - 0.2, volH, D - 0.2]} />
      <meshStandardMaterial
        color="#052840"
        transparent
        opacity={0.18}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  )
}

function CausticLights() {
  const light1 = useRef<THREE.PointLight>(null)
  const light2 = useRef<THREE.PointLight>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (light1.current) {
      light1.current.position.x = Math.sin(t * 0.7) * 4
      light1.current.position.z = Math.cos(t * 0.5) * 2
      light1.current.intensity = 0.3 + Math.sin(t * 2.3) * 0.1
    }
    if (light2.current) {
      light2.current.position.x = Math.cos(t * 0.9) * 3
      light2.current.position.z = Math.sin(t * 0.6) * 2
      light2.current.intensity = 0.25 + Math.cos(t * 1.8) * 0.08
    }
  })

  return (
    <>
      <pointLight ref={light1} position={[0, 3, 0]} color="#70c8ff" intensity={0.3} distance={12} />
      <pointLight ref={light2} position={[2, 2.5, 1]} color="#50e8b0" intensity={0.25} distance={10} />
    </>
  )
}

export default function AquariumScene() {
  const [filterOn, setFilterOn] = useState(true)

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas
        camera={{ position: [0, 0, 14], fov: 58, near: 0.1, far: 120 }}
        gl={{ antialias: true, alpha: false, toneMapping: THREE.LinearToneMapping, toneMappingExposure: 1.0 }}
        shadows
        style={{ width: '100%', height: '100%' }}
      >
        <color attach="background" args={['#051828']} />

        {/* Ambient & directional */}
        <ambientLight intensity={2.2} color="#c8e8ff" />
        <directionalLight
          position={[1, 9, 8]}
          intensity={3.0}
          color="#e8f4ff"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={0.5}
          shadow-camera-far={50}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
        />
        {/* Front-facing fill light simulating room light on tank */}
        <pointLight position={[0, 0, 18]} color="#ffffff" intensity={2.0} distance={30} />
        <pointLight position={[0, 5, 8]} color="#c8e8ff" intensity={2.5} distance={22} />
        <pointLight position={[-5, -2, 6]} color="#50e890" intensity={1.2} distance={16} />
        <pointLight position={[5, -2, 6]} color="#60c8ff" intensity={1.2} distance={16} />
        <pointLight position={[0, -2, 4]} color="#a0d8ff" intensity={1.4} distance={18} />

        <CausticLights />

        <Suspense fallback={null}>
          <TankStructure />
          <WaterVolume />
          <AlgaeOverlay filterOn={filterOn} />

          <Pebbles />
          <Shipwreck />
          <Plant />
          <OrangeFish />
          <BluesFish />
          <TankFilter filterOn={filterOn} onToggle={() => setFilterOn((v) => !v)} />
          <WaterLine />
        </Suspense>
      </Canvas>
    </div>
  )
}
