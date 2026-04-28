import { useTracks, toPlayerTrack } from '@/hooks/use-tracks';
import { FloatingMoodCard } from '@/components/FloatingMoodCard';
import { TrackCard } from '@/components/TrackCard';
import { Button } from '@/components/ui/button';
import { MOODS } from '@/lib/mock-data';
import { filterTracksByMood, getMoodDescription } from '@/lib/music-utils';
import { usePlayer } from '@/contexts/PlayerContext';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function RecommendationsPage() {
  const { data: tracks = [] } = useTracks();
  const { playPlaylist } = usePlayer();
  const [activeMood, setActiveMood] = useState<string | null>(null);

  const moodTracks = useMemo(() => filterTracksByMood(tracks, activeMood), [tracks, activeMood]);

  const shuffled = useMemo(() => {
    const arr = [...(activeMood ? moodTracks : tracks)];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [activeMood, moodTracks, tracks]);

  const topTracks = (activeMood ? moodTracks : tracks).slice(0, 8);
  const forYou = shuffled.slice(0, 10);
  const moodPlayerTracks = moodTracks.map(toPlayerTrack);

  return (
    <div className="p-4 sm:p-6 pb-32 space-y-6 sm:space-y-7 relative">
      {/* Decorative background */}
      <div className="absolute top-0 left-0 right-0 h-72 bg-gradient-to-b from-primary/14 via-rose-900/12 to-transparent pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative">
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="h-8 w-8 text-primary" />
          <h1 className="text-[1.8rem] sm:text-3xl font-bold text-foreground">Рекомендации</h1>
        </div>
        <p className="text-sm sm:text-[15px] text-muted-foreground max-w-2xl">Собранные подборки под настроение с более компактной сеткой и живым музыкальным светом.</p>
      </motion.div>

      {/* Mood selector */}
      <section className="relative">
        <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" /> Настроение
        </h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5 sm:gap-3">
          {MOODS.map((m, index) => (
            <FloatingMoodCard
              key={m.name}
              mood={m}
              index={index}
              active={activeMood === m.name}
              onClick={() => setActiveMood(activeMood === m.name ? null : m.name)}
            />
          ))}
        </div>
        {activeMood && (
          <div className="mt-4 relative overflow-hidden rounded-[1.45rem] bg-card/78 backdrop-blur-md p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between shadow-[0_24px_60px_rgba(3,7,18,0.24)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(45,212,191,0.14),_transparent_28%),radial-gradient(circle_at_18%_20%,_rgba(190,24,93,0.12),_transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(4,8,18,0.18))]" />
            <div>
              <p className="text-sm font-semibold text-foreground relative">Подборка настроения: {activeMood}</p>
              <p className="text-[13px] text-muted-foreground mt-1 relative">{getMoodDescription(activeMood)}</p>
              <p className="text-[11px] text-muted-foreground mt-2 relative">{moodTracks.length} треков в подборке</p>
            </div>
            <div className="flex gap-2 relative">
              <Button variant="outline" className="rounded-[1rem] h-9 px-4 text-[12px]" onClick={() => setActiveMood(null)}>
                Сбросить
              </Button>
              <Button variant="spotify" className="rounded-[1rem] h-9 px-4 text-[12px]" onClick={() => playPlaylist(moodPlayerTracks)} disabled={moodPlayerTracks.length === 0}>
                Слушать подборку
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Trending */}
      <section className="relative">
        <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" /> {activeMood ? `В тренде для "${activeMood}"` : 'В тренде'}
        </h2>
        {topTracks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {topTracks.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                <TrackCard track={toPlayerTrack(t)} />
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">По выбранному настроению пока нет трендовых треков.</p>
        )}
      </section>

      {/* For You */}
      <section className="relative">
        <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" /> {activeMood ? `Для тебя: "${activeMood}"` : 'Для тебя'}
        </h2>
        {forYou.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {forYou.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <TrackCard track={toPlayerTrack(t)} />
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Пока нечего показать для выбранного настроения.</p>
        )}
      </section>
    </div>
  );
}
