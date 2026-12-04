import { motion } from 'motion/react';

export function CyberShieldMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 3L5.5 8.2V16.8C5.5 24.4 10.8 30.8 18 33C25.2 30.8 30.5 24.4 30.5 16.8V8.2L18 3Z"
        stroke="url(#cs-grad-stroke)"
        strokeWidth="2"
        fill="rgba(6, 182, 212, 0.08)"
      />
      <path
        d="M18 8.5L10.5 11.7V16.7C10.5 21.6 13.7 25.8 18 27.3C22.3 25.8 25.5 21.6 25.5 16.7V11.7L18 8.5Z"
        stroke="#22D3EE"
        strokeOpacity="0.65"
        strokeWidth="1.25"
      />
      <path
        d="M14.5 18.2L16.9 20.6L21.8 15.4"
        stroke="#38BDF8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="cs-grad-stroke" x1="5.5" y1="3" x2="30.5" y2="33" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22D3EE" />
          <stop offset="0.55" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function AnimatedShieldEmblem() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <motion.div
        animate={{ scale: [1, 1.03, 1], opacity: [0.45, 0.75, 0.45] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-6 rounded-full bg-gradient-to-tr from-cyan-500/20 via-blue-600/15 to-violet-600/20 blur-2xl pointer-events-none"
      />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full h-full rounded-2xl overflow-hidden border border-slate-800 bg-[#0B1221]"
      >
        <img
          src="/src/assets/images/hero_cybershield_emblem_1796409689441.jpg"
          alt="Precision obsidian and titanium CyberShield emblem"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060B16]/85 via-transparent to-[#060B16]/20 pointer-events-none" />
        <motion.svg
          viewBox="0 0 120 120"
          className="absolute top-4 right-4 w-12 h-12 pointer-events-none"
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          aria-hidden="true"
        >
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="rgba(34, 211, 238, 0.35)"
            strokeWidth="1.5"
            strokeDasharray="8 10"
          />
        </motion.svg>
        <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-cyan-300 tracking-wide">CyberShield Defense Framework</p>
            <p className="text-sm font-medium text-slate-100 mt-0.5">
              Heuristic Inspection · Simulation · Readiness
            </p>
          </div>
          <CyberShieldMark className="w-8 h-8 shrink-0" />
        </div>
      </motion.div>
    </div>
  );
}
