'use client'

import dynamic from 'next/dynamic'

const PuyoGame = dynamic(() => import('@/app/components/PuyoGame'), {
  ssr: false,
  loading: () => (
    <main
      className="min-h-screen flex items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #020617 0%, #0f172a 50%, #020617 100%)' }}
    >
      <span className="text-slate-600 font-mono tracking-widest animate-pulse">LOADING...</span>
    </main>
  ),
})

export default function Page() {
  return <PuyoGame />
}
