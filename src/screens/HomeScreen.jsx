import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, ImagePlus, Sparkles } from 'lucide-react'

export default function HomeScreen({ onImageSelected }) {
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const processFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const base64 = e.target.result.split(',')[1]
      onImageSelected(base64, file.type || 'image/jpeg')
    }
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e) => {
    processFile(e.target.files?.[0])
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    processFile(e.dataTransfer.files?.[0])
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: 'tween', duration: 0.3 }}
      className="relative w-full min-h-svh flex flex-col items-center overflow-hidden bg-[#F3EFE6]"
    >
      <TopValance />

      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-36 pb-16 gap-6 w-full max-w-sm">

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-[#3D1B11] text-xl font-bold text-center tracking-wide"
        >
          Every object has a story.
        </motion.p>

        {/* Viewfinder */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="relative w-full"
        >
          <div
            className="relative w-full aspect-square bg-[#E5D5C1] rounded-3xl border-4 border-[#3D1B11] cardboard-shadow flex flex-col items-center justify-center overflow-hidden cursor-pointer"
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="absolute inset-0 shadow-[inset_0_12px_32px_rgba(61,27,17,0.18)] rounded-[20px]" />

            <motion.div
              animate={{ scale: isDragging ? 1.08 : [1, 1.04, 1], opacity: isDragging ? 1 : [0.7, 1, 0.7] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 w-40 h-40 border-4 border-dashed border-[#C96A4B] rounded-2xl flex flex-col items-center justify-center gap-2"
            >
              <Sparkles size={40} color="#C96A4B" strokeWidth={2} />
              <span className="text-[#C96A4B] text-sm font-semibold">tap to show</span>
            </motion.div>

            <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#D1C0AA] to-transparent pointer-events-none" />

            {['top-3 left-3 border-t-4 border-l-4', 'top-3 right-3 border-t-4 border-r-4',
              'bottom-3 left-3 border-b-4 border-l-4', 'bottom-3 right-3 border-b-4 border-r-4',
            ].map((cls, i) => (
              <div key={i} className={`absolute w-6 h-6 ${cls} border-[#3D1B11] rounded-sm opacity-40`} />
            ))}
          </div>
        </motion.div>

        {/* Buttons */}
        <div className="flex gap-4 w-full">
          <CardboardButton color="bg-[#C96A4B]" className="flex-1" onClick={() => cameraInputRef.current?.click()}>
            <Camera size={22} color="#F3EFE6" strokeWidth={2.5} />
            <span className="ml-2 text-[#F3EFE6] text-base font-bold">Camera</span>
          </CardboardButton>
          <CardboardButton color="bg-[#F5BE00]" className="flex-1" onClick={() => fileInputRef.current?.click()}>
            <ImagePlus size={22} color="#3D1B11" strokeWidth={2.5} />
            <span className="ml-2 text-[#3D1B11] text-base font-bold">Upload</span>
          </CardboardButton>
        </div>

        <motion.p
          animate={{ opacity: [0.45, 0.7, 0.45] }}
          transition={{ duration: 3.5, repeat: Infinity }}
          className="text-[#3D1B11] text-sm font-medium text-center"
        >
          Point at anything — a spoon, a book, a shoe...
        </motion.p>
      </div>

      <BottomScallops color="bg-[#9CB48A]" />

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
      <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
    </motion.div>
  )
}

function TopValance() {
  return (
    <div className="absolute top-0 left-0 right-0 z-40 pointer-events-none">
      <div className="bg-[#D36E52] border-b-4 border-[#3D1B11] h-20 flex items-end justify-center pb-3 shadow-md">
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
  )
}

export function BottomScallops({ color = 'bg-[#9CB48A]' }) {
  return (
    <div className="absolute bottom-0 left-0 right-0 flex justify-around px-1 pointer-events-none z-10">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className={`w-12 h-8 ${color} rounded-t-full border-t-4 border-x-4 border-[#3D1B11] flex-shrink-0 -mx-1`} />
      ))}
    </div>
  )
}

export function CardboardButton({ children, color = 'bg-[#F5BE00]', onClick, className = '' }) {
  return (
    <motion.button
      whileTap={{ scale: 0.93, y: 4, boxShadow: '0px 0px 0px #3D1B11' }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className={`border-4 border-[#3D1B11] cardboard-shadow font-bold flex items-center justify-center p-4 rounded-2xl min-h-[56px] relative overflow-hidden ${color} ${className}`}
      onClick={onClick}
    >
      {children}
    </motion.button>
  )
}
