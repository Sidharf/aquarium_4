'use client'

import dynamic from 'next/dynamic'

const AquariumScene = dynamic(() => import('@/components/AquariumScene'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(to bottom, #001a2e 0%, #002a40 50%, #001a2e 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#5ab8e8',
        fontSize: '1.1rem',
        fontFamily: 'Inter, sans-serif',
        letterSpacing: '0.1em',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🐠</div>
        Loading Aquarium…
      </div>
    </div>
  ),
})

export default function Home() {
  return (
    <main style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <AquariumScene />
    </main>
  )
}
