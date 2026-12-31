import { useState } from 'react'
import Navbar from '../components/layout/Navbar'
import Home from '../pages/Home'

export default function App() {
  const [musicStatusKey, setMusicStatusKey] = useState('')

  return (
    <div className="relative min-h-dvh">
      {/* Decorative subtle starlight backdrop */}
      <div
        aria-hidden="true"
        className="starfield pointer-events-none fixed inset-0 z-0 animate-star-shimmer"
      />
      <Navbar
        musicStatusKey={musicStatusKey}
        onMusicStatusChange={setMusicStatusKey}
      />
      <Home />
    </div>
  )
}
