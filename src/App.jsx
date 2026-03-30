import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import HomeScreen from './screens/HomeScreen'
import LoadingScreen from './screens/LoadingScreen'
import PlaybackScreen from './screens/PlaybackScreen'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [storyData, setStoryData] = useState(null)
  const [capturedImage, setCapturedImage] = useState(null)

  const handleImageSelected = async (imageBase64, mimeType = 'image/jpeg') => {
    setCapturedImage(imageBase64)
    setScreen('loading')
    try {
      const resp = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, mimeType }),
      })
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}))
        throw new Error(err.error || 'Server error')
      }
      const result = await resp.json()
      setStoryData(result)
      setScreen('playback')
    } catch (err) {
      console.error('Story generation failed:', err)
      setScreen('home')
      alert('Hmm, something went wrong. Give it another try!')
    }
  }

  const handleReset = () => {
    setStoryData(null)
    setCapturedImage(null)
    setScreen('home')
  }

  return (
    <div className="relative w-full min-h-svh bg-[#F3EFE6] overflow-hidden">
      <AnimatePresence mode="wait">
        {screen === 'home' && (
          <HomeScreen key="home" onImageSelected={handleImageSelected} />
        )}
        {screen === 'loading' && (
          <LoadingScreen key="loading" />
        )}
        {screen === 'playback' && storyData && (
          <PlaybackScreen
            key="playback"
            storyData={storyData}
            capturedImage={capturedImage}
            onReset={handleReset}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
