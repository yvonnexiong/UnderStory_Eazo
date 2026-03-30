import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Loader } from 'lucide-react'
import { BottomScallops } from './HomeScreen'

const ERA_COLORS = ['#C96A4B', '#7EACBA', '#9CB48A', '#F5BE00', '#D36E52']

export default function PlaybackScreen({ storyData, capturedImage, onReset }) {
  const { objectName, audioBase64, eras } = storyData
  const audioRef = useRef(null)
  const hasAutoplayed = useRef(false)

  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [curtainsOpen, setCurtainsOpen] = useState(false)
  const [activeEra, setActiveEra] = useState(0)
  const [eraImages, setEraImages] = useState(() =>
    (eras || []).map(() => ({ loading: false, imageBase64: null, error: false }))
  )

  const audioSrc = audioBase64 ? `data:audio/mp3;base64,${audioBase64}` : null

  useEffect(() => {
    const t = setTimeout(() => setCurtainsOpen(true), 600)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (eras?.length) loadEraImage(0)
  }, [])

  const handleCanPlay = () => {
    if (hasAutoplayed.current) return
    hasAutoplayed.current = true
    audioRef.current?.play().catch(() => {})
  }

  const loadEraImage = useCallback(async (index) => {
    if (!eras?.[index]) return
    if (eraImages[index]?.imageBase64 || eraImages[index]?.loading) return

    setEraImages(prev => {
      const next = [...prev]
      next[index] = { ...next[index], loading: true, error: false }
      return next
    })

    try {
      const resp = await fetch('/api/generate-era-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ objectName, era: eras[index] }),
      })
      if (!resp.ok) throw new Error('image failed')
      const { imageBase64 } = await resp.json()
      setEraImages(prev => {
        const next = [...prev]
        next[index] = { loading: false, imageBase64, error: false }
        return next
      })
    } catch {
      setEraImages(prev => {
        const next = [...prev]
        next[index] = { loading: false, imageBase64: null, error: true }
        return next
      })
    }
  }, [eras, objectName, eraImages])

  const handleEraChange = (newIndex) => {
    setActiveEra(newIndex)
    loadEraImage(newIndex)
  }

  const handlePlayPause = () => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(() => {})
    }
  }

  const waveH = [4, 7, 10, 6, 12, 8, 5, 11, 7, 9, 5, 8, 12, 6, 10, 7, 5, 9, 11, 6]
  const currentEra = eras?.[activeEra]
  const currentImage = eraImages[activeEra]
  const accentColor = ERA_COLORS[activeEra % ERA_COLORS.length]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: 'tween', duration: 0.35 }}
      className="relative w-full min-h-svh flex flex-col items-center bg-[#F3EFE6] overflow-hidden"
    >
      {/* Top valance */}
      <div className="absolute top-0 left-0 right-0 z-40">
        <div className="bg-[#D36E52] border-b-4 border-[#3D1B11] h-20 flex items-end justify-center pb-3 shadow-md relative">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onReset}
            className="absolute left-4 bottom-3 w-10 h-10 bg-[#F3EFE6] border-4 border-[#3D1B11] rounded-full flex items-center justify-center cardboard-shadow-sm"
          >
            <ChevronLeft size={18} color="#3D1B11" strokeWidth={3} />
          </motion.button>
          <span className="text-2xl font-bold tracking-widest text-[#F3EFE6] drop-shadow-[0_2px_0_rgba(61,27,17,0.6)] uppercase">
            Understory
          </span>
        </div>
        <div className="flex justify-around px-1 -mt-1">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="w-12 h-12 bg-[#D36E52] rounded-full border-4 border-[#3D1B11] cardboard-shadow-sm flex-shrink-0 -mx-1" />
          ))}
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 flex flex-col items-center px-4 pt-36 pb-24 gap-4 w-full max-w-sm overflow-y-auto">

        {/* Object name placard — above the stage */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
          className="flex items-center gap-2"
        >
          <div className="w-3 h-3 rounded-full bg-[#F5BE00] border-2 border-[#3D1B11] flex-shrink-0" />
          <div className="bg-[#F5BE00] border-4 border-[#3D1B11] cardboard-shadow-sm rounded-2xl px-5 py-2">
            <span className="text-[#3D1B11] text-xl font-bold capitalize tracking-wide">
              {objectName}
            </span>
          </div>
          <div className="w-3 h-3 rounded-full bg-[#F5BE00] border-2 border-[#3D1B11] flex-shrink-0" />
        </motion.div>

        {/* Stage with curtain reveal */}
        <div className="relative w-full aspect-square rounded-3xl border-4 border-[#3D1B11] cardboard-shadow overflow-hidden bg-[#E5D5C1]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeEra}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0"
            >
              {currentImage?.imageBase64 ? (
                <img
                  src={`data:image/png;base64,${currentImage.imageBase64}`}
                  alt={currentEra?.label}
                  className="w-full h-full object-cover"
                />
              ) : currentImage?.loading ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 skeleton-shimmer">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}>
                    <Loader size={36} color="#3D1B11" strokeWidth={2} />
                  </motion.div>
                  <span className="text-[#3D1B11] text-sm font-semibold opacity-70">Painting the scene...</span>
                </div>
              ) : capturedImage ? (
                <img src={`data:image/jpeg;base64,${capturedImage}`} alt={objectName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-[#E5D5C1]" />
              )}
            </motion.div>
          </AnimatePresence>

          <div className="absolute inset-0 bg-[#3D1B11] opacity-10 pointer-events-none" />

          {/* Left curtain */}
          <motion.div
            initial={{ x: 0 }}
            animate={{ x: curtainsOpen ? '-100%' : 0 }}
            transition={{ type: 'spring', stiffness: 70, damping: 18 }}
            className="absolute top-0 left-0 w-1/2 h-full z-20 bg-[#C96A4B] border-r-2 border-[#3D1B11]"
          >
            {[1, 2, 3].map(i => (
              <div key={i} className="absolute top-0 bottom-0 w-5 bg-[#A85840] opacity-35" style={{ left: `${i * 27}%` }} />
            ))}
          </motion.div>

          {/* Right curtain */}
          <motion.div
            initial={{ x: 0 }}
            animate={{ x: curtainsOpen ? '100%' : 0 }}
            transition={{ type: 'spring', stiffness: 70, damping: 18 }}
            className="absolute top-0 right-0 w-1/2 h-full z-20 bg-[#C96A4B] border-l-2 border-[#3D1B11]"
          >
            {[1, 2, 3].map(i => (
              <div key={i} className="absolute top-0 bottom-0 w-5 bg-[#A85840] opacity-35" style={{ right: `${i * 27}%` }} />
            ))}
          </motion.div>

          {/* Era badge */}
          <AnimatePresence>
            {curtainsOpen && currentEra && (
              <motion.div
                key={`badge-${activeEra}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
                className="absolute bottom-4 left-4 right-4 z-30"
              >
                <div className="border-4 border-[#3D1B11] cardboard-shadow rounded-2xl px-4 py-2 text-center" style={{ backgroundColor: accentColor }}>
                  <div className="text-white text-xs font-bold uppercase tracking-wider opacity-80">{currentEra.years}</div>
                  <div className="text-white text-lg font-bold leading-tight">{currentEra.label}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Timeline slider */}
        {eras && eras.length > 0 && (
          <div className="w-full bg-[#E5D5C1] border-4 border-[#3D1B11] cardboard-shadow rounded-3xl p-4">
            <p className="text-[#3D1B11] text-sm font-bold uppercase tracking-widest mb-3 text-center opacity-60">Through Time</p>

            <div className="relative flex items-center mb-4 px-4">
              <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-1 bg-[#3D1B11] opacity-20 rounded-full" />
              <div
                className="absolute left-4 top-1/2 -translate-y-1/2 h-1 rounded-full transition-all duration-300"
                style={{ backgroundColor: accentColor, width: eras.length > 1 ? `calc(${(activeEra / (eras.length - 1)) * 100}% - 2px)` : '0%', opacity: 0.8 }}
              />
              <div className="relative flex justify-between w-full">
                {eras.map((era, i) => {
                  const isActive = i === activeEra
                  const isPast = i < activeEra
                  const dotColor = ERA_COLORS[i % ERA_COLORS.length]
                  return (
                    <motion.button key={i} whileTap={{ scale: 0.88 }} onClick={() => handleEraChange(i)} className="flex flex-col items-center gap-1 focus:outline-none">
                      <motion.div
                        animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-8 h-8 rounded-full border-4 border-[#3D1B11] flex items-center justify-center"
                        style={{ backgroundColor: isActive || isPast ? dotColor : '#D1C0AA', boxShadow: isActive ? `0 0 0 3px ${dotColor}44` : 'none' }}
                      >
                        {eraImages[i]?.loading && (
                          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                            <Loader size={12} color="white" />
                          </motion.div>
                        )}
                      </motion.div>
                      <span className="text-[9px] font-bold text-center leading-tight max-w-[52px]" style={{ color: isActive ? '#3D1B11' : '#3D1B1188' }}>
                        {era.shortLabel || era.label.split(' ').slice(0, 2).join(' ')}
                      </span>
                    </motion.button>
                  )
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {currentEra && (
                <motion.p
                  key={activeEra}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="text-[#3D1B11] text-sm font-medium text-center opacity-80 leading-snug"
                >
                  {currentEra.description}
                </motion.p>
              )}
            </AnimatePresence>

            <div className="flex justify-between mt-3">
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleEraChange(Math.max(0, activeEra - 1))} disabled={activeEra === 0}
                className="w-10 h-10 bg-[#F3EFE6] border-4 border-[#3D1B11] cardboard-shadow-sm rounded-full flex items-center justify-center disabled:opacity-30">
                <ChevronLeft size={18} color="#3D1B11" strokeWidth={3} />
              </motion.button>
              <span className="text-[#3D1B11] text-xs font-bold self-center opacity-50">{activeEra + 1} / {eras.length}</span>
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleEraChange(Math.min(eras.length - 1, activeEra + 1))} disabled={activeEra === eras.length - 1}
                className="w-10 h-10 bg-[#F3EFE6] border-4 border-[#3D1B11] cardboard-shadow-sm rounded-full flex items-center justify-center disabled:opacity-30">
                <ChevronRight size={18} color="#3D1B11" strokeWidth={3} />
              </motion.button>
            </div>
          </div>
        )}

        {/* Audio player */}
        <div className="w-full bg-[#E5D5C1] border-4 border-[#3D1B11] cardboard-shadow rounded-3xl p-5">
          <div className="flex items-end justify-center gap-1 h-12 mb-4">
            {waveH.map((h, i) => (
              <motion.div
                key={i}
                animate={isPlaying ? { scaleY: [0.4, 1, 0.4] } : { scaleY: 0.4 }}
                transition={{ duration: 0.8, repeat: isPlaying ? Infinity : 0, delay: i * 0.06, ease: 'easeInOut' }}
                style={{ transformOrigin: 'bottom', height: `${h * 3}px`, width: '11px' }}
                className="rounded-full bg-[#C96A4B] border border-[#3D1B11]"
              />
            ))}
          </div>

          <div className="w-full h-3 bg-[#D1C0AA] rounded-full border-2 border-[#3D1B11] overflow-hidden mb-4">
            <div className="h-full bg-[#C96A4B] rounded-full transition-all duration-100" style={{ width: `${progress * 100}%` }} />
          </div>

          <div className="flex items-center justify-center gap-4">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => { if (audioRef.current) { audioRef.current.currentTime = 0; audioRef.current.play().catch(() => {}) } }}
              className="w-12 h-12 bg-[#F3EFE6] border-4 border-[#3D1B11] cardboard-shadow-sm rounded-full flex items-center justify-center">
              <RotateCcw size={20} color="#3D1B11" strokeWidth={2.5} />
            </motion.button>

            <motion.button whileTap={{ scale: 0.93, y: 4 }} onClick={handlePlayPause}
              className="w-20 h-20 bg-[#C96A4B] border-4 border-[#3D1B11] cardboard-shadow rounded-full flex items-center justify-center">
              {isPlaying ? <Pause size={30} color="#F3EFE6" fill="#F3EFE6" /> : <Play size={30} color="#F3EFE6" fill="#F3EFE6" />}
            </motion.button>

            <motion.button whileTap={{ scale: 0.9 }} onClick={onReset}
              className="w-12 h-12 bg-[#F5BE00] border-4 border-[#3D1B11] cardboard-shadow-sm rounded-full flex items-center justify-center">
              <ChevronLeft size={20} color="#3D1B11" strokeWidth={2.5} />
            </motion.button>
          </div>
        </div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.55 }} transition={{ delay: 2 }}
          className="text-[#3D1B11] text-sm font-medium text-center pb-2">
          Swipe through time to see how things changed.
        </motion.p>
      </div>

      <BottomScallops color="bg-[#F5BE00]" />

      {audioSrc && (
        <audio
          ref={audioRef}
          src={audioSrc}
          onCanPlayThrough={handleCanPlay}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => { setIsPlaying(false); setProgress(1) }}
          onTimeUpdate={() => {
            const el = audioRef.current
            if (el?.duration > 0) setProgress(el.currentTime / el.duration)
          }}
          className="hidden"
        />
      )}
    </motion.div>
  )
}
