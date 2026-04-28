import { motion } from 'framer-motion';
import { useIsMobile } from '@/hooks/use-mobile';

interface FloatingMoodCardProps {
  mood: {
    name: string;
    emoji: string;
    color: string;
  };
  active: boolean;
  index: number;
  onClick: () => void;
}

export function FloatingMoodCard({ mood, active, index, onClick }: FloatingMoodCardProps) {
  const isMobile = useIsMobile();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 18 }}
      animate={isMobile
        ? { opacity: 1, y: 0, rotate: 0 }
        : {
            opacity: 1,
            y: [0, -8 - (index % 3) * 2, 0],
            rotate: active ? 0 : [0, -1.4, 1.4, 0],
          }}
      transition={isMobile
        ? { opacity: { duration: 0.35, delay: index * 0.04 } }
        : {
            opacity: { duration: 0.35, delay: index * 0.04 },
            y: { duration: 4.6 + index * 0.35, repeat: Infinity, ease: 'easeInOut' },
            rotate: { duration: 6.8 + index * 0.25, repeat: Infinity, ease: 'easeInOut' },
          }}
      whileHover={isMobile ? undefined : { scale: 1.04, y: -8 }}
      whileTap={{ scale: 0.97 }}
      className={`relative overflow-hidden rounded-[1.15rem] sm:rounded-[1.35rem] p-3 sm:p-4 text-left min-h-[6.4rem] sm:min-h-[7.75rem] border transition-all ${
        active
          ? 'border-white/35 shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_22px_50px_rgba(13,148,136,0.24)]'
          : 'border-white/10 shadow-[0_16px_40px_rgba(3,7,18,0.3)]'
      } bg-gradient-to-br ${mood.color}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(214,255,247,0.18),_transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.04),rgba(4,8,18,0.24))]" />
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.32, 0.16, 0.32] }}
        transition={{ duration: 3.8 + index * 0.3, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-6 -top-8 h-20 w-20 rounded-full bg-white/12 blur-2xl"
      />
      <motion.div
        animate={{ x: [0, 12, 0], opacity: [0.22, 0.08, 0.22] }}
        transition={{ duration: 5.2 + index * 0.28, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-4 bottom-3 h-8 w-16 rounded-full border border-white/20"
      />

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <span className="text-[1.35rem] sm:text-[1.8rem] drop-shadow-[0_8px_22px_rgba(255,255,255,0.28)]">{mood.emoji}</span>
          {active && (
            <span className="rounded-full bg-white/18 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white">
              выбрано
            </span>
          )}
        </div>
        <div className="mt-3 sm:mt-4">
          <p className="text-[15px] sm:text-base font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(3,7,18,0.4)]">{mood.name}</p>
          <p className="mt-1 text-[11px] font-medium text-white/82">Плейлист и атмосфера</p>
        </div>
      </div>
    </motion.button>
  );
}
