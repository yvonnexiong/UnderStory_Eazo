import { motion } from 'framer-motion'

const MESSAGES = [
  'Looking closely...',
  'Uncovering the story...',
  'Travelling through time...',
  'Almost ready...',
]

export default function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="relative w-full min-h-svh flex flex-col items-center justify-center bg-[#F3EFE6] overflow-hidden"
    >
      {/* Top valance */}
      <div className="absolute top-0 left-0 right-0 z-40">
        <div className="bg-[#D36E52] border-b-4 border-[#3D1B11] h-20 flex items-end justify-center pb-3 shadow-md">
          <span className="text-2xl font-bold tracking-widest text-[#F3EFE6] drop-shadow-[0_2px_0_rgba(61,27,17,0.6)] uppercase">
            Understory
          </span>
        </div>
        <div className="flex justify-around px-1 -mt-1">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="w-12 h-12 bg-[#D36E52] rounded-full border-4 border-[#3D1B11] flex-shrink-0 -mx-1" />
          ))}
        </div>
      </div>

      {/* Theater stage */}
      <div className="relative w-64 h-64 rounded-3xl border-4 border-[#3D1B11] cardboard-shadow overflow-hidden bg-[#E5D5C1] flex items-center justify-center">
        {/* Curtains */}
        <div className="absolute top-0 left-0 w-1/2 h-full bg-[#C96A4B] border-r-2 border-[#3D1B11] z-10">
          {[1, 2, 3].map(i => (
            <div key={i} className="absolute top-0 bottom-0 w-4 bg-[#A85840] opacity-35" style={{ left: `${i * 28}%` }} />
          ))}
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full bg-[#C96A4B] border-l-2 border-[#3D1B11] z-10">
          {[1, 2, 3].map(i => (
            <div key={i} className="absolute top-0 bottom-0 w-4 bg-[#A85840] opacity-35" style={{ right: `${i * 28}%` }} />
          ))}
        </div>

        {/* Spotlight */}
        <motion.div
          animate={{ opacity: [0.4, 0.8, 0.4], scale: [0.9, 1.05, 0.9] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute w-32 h-32 rounded-full bg-[#F5BE00] opacity-50 blur-2xl z-20"
        />

        {/* Spinning gear */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="relative z-30 w-16 h-16 border-8 border-dashed border-[#3D1B11] rounded-full opacity-60"
        />
      </div>

      {/* Cycling messages */}
      <motion.div className="mt-8 h-8 flex items-center justify-center">
        {MESSAGES.map((msg, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: [0, 1, 1, 0], y: [8, 0, 0, -8] }}
            transition={{
              delay: i * 2.5,
              duration: 2.5,
              repeat: Infinity,
              repeatDelay: (MESSAGES.length - 1) * 2.5,
              times: [0, 0.15, 0.85, 1],
            }}
            className="absolute text-[#3D1B11] text-lg font-semibold"
          >
            {msg}
          </motion.p>
        ))}
      </motion.div>

      {/* Bottom scallops */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-around px-1 pointer-events-none z-10">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-12 h-8 bg-[#7EACBA] rounded-t-full border-t-4 border-x-4 border-[#3D1B11] flex-shrink-0 -mx-1" />
        ))}
      </div>
    </motion.div>
  )
}
