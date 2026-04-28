import { useTracks, useVideoClips, toPlayerTrack, DbTrack } from '@/hooks/use-tracks';
import { useGreeting } from '@/hooks/use-greeting';
import { useIsMobile } from '@/hooks/use-mobile';
import { MOODS } from '@/lib/mock-data';
import { FloatingMoodCard } from '@/components/FloatingMoodCard';
import { TrackCard } from '@/components/TrackCard';
import { VideoCard } from '@/components/VideoCard';
import { TrackRow } from '@/components/TrackRow';
import { Button } from '@/components/ui/button';
import { usePlayer } from '@/contexts/PlayerContext';
import { useAuth } from '@/contexts/AuthContext';
import { FullScreenVideo } from '@/components/FullScreenVideo';
import { filterTracksByMood, getMoodDescription } from '@/lib/music-utils';
import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Sparkles, Music, UserPlus, LogIn, Film, ArrowUpRight } from 'lucide-react';

export default function HomePage() {
  const { data: tracks = [], isLoading } = useTracks();
  const { data: clips = [] } = useVideoClips();
  const { playPlaylist } = usePlayer();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [selectedClip, setSelectedClip] = useState<DbTrack | null>(null);
  const [activeMood, setActiveMood] = useState<string | null>(null);
  const greeting = useGreeting();
  const heroActionMotion = isMobile
    ? {}
    : {
        whileHover: { y: -2, scale: 1.01 },
        whileTap: { scale: 0.98 },
      };

  const filteredTracks = useMemo(() => filterTracksByMood(tracks, activeMood), [tracks, activeMood]);
  const visibleTracks = activeMood ? filteredTracks : tracks;
  const playerTracks = visibleTracks.map(toPlayerTrack);
  const quickTracks = visibleTracks.slice(0, 6);
  const popularTracks = visibleTracks.slice(0, 10);
  const previewClips = useMemo(() => {
    if (clips.length <= 4) return clips;
    const step = Math.max(1, Math.floor(clips.length / 4));
    return [clips[0], clips[step], clips[step * 2], clips[step * 3]].filter(Boolean).slice(0, 4);
  }, [clips]);

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 pb-32 space-y-5 sm:space-y-6 relative">
      {/* Decorative gradient overlays */}
      <div className="absolute top-0 left-0 right-0 h-[22rem] bg-gradient-to-b from-primary/18 via-rose-900/12 to-transparent pointer-events-none rounded-b-3xl" />
      <div className="absolute top-16 right-8 w-36 h-36 bg-primary/6 rounded-full blur-[82px] pointer-events-none" />
      <div className="absolute top-36 left-8 w-52 h-52 bg-rose-500/7 rounded-full blur-[96px] pointer-events-none" />

      {/* Hero */}
      <section className="hero-gradient rounded-[1.45rem] sm:rounded-[1.8rem] p-3.5 sm:p-6 relative overflow-hidden shadow-[0_20px_54px_rgba(3,7,18,0.22)]">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-rose-500/10 to-transparent pointer-events-none" />
        <div className="absolute -top-10 -right-10 w-36 h-36 bg-primary/18 rounded-full blur-[56px]" />
        <div className="absolute bottom-0 left-[16%] w-40 h-40 bg-rose-500/10 rounded-full blur-[72px]" />
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-[1.75rem] leading-none sm:text-[2.35rem] md:text-[2.85rem] font-bold text-foreground relative">
          {greeting} 🎵
        </motion.h1>
        <p className="relative mt-2 max-w-xl text-sm sm:text-[15px] leading-6 text-foreground/72">
          Музыка, клипы и рекомендации в компактной сцене с живым светом и более чистой композицией.
        </p>
        <div className="grid max-w-[20rem] sm:max-w-[26rem] grid-cols-2 gap-2 mt-3 relative">
          {!user && (
            <>
              <motion.div {...heroActionMotion}>
                <Button
                  variant="spotify"
                  className="h-[2.15rem] sm:h-9 rounded-[0.95rem] sm:rounded-[1rem] px-3 sm:px-3.5 text-[11px] sm:text-[13px] font-semibold gap-1.5"
                  onClick={() => navigate('/auth?mode=signup')}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Регистрация
                </Button>
              </motion.div>
              <motion.div {...heroActionMotion}>
                <Button
                  variant="outline"
                  className="h-[2.15rem] sm:h-9 rounded-[0.95rem] sm:rounded-[1rem] px-3 sm:px-3.5 text-[11px] sm:text-[13px] font-semibold gap-1.5 border-white/10 bg-black/10 hover:bg-white/[0.04]"
                  onClick={() => navigate('/auth?mode=login')}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Войти
                </Button>
              </motion.div>
            </>
          )}
          <motion.div {...heroActionMotion}>
            <Button
              variant="spotify"
              className="h-[2.15rem] sm:h-9 rounded-[0.95rem] sm:rounded-[1rem] px-3 sm:px-3.5 text-[11px] sm:text-[13px] font-semibold gap-1.5"
              onClick={() => navigate('/recommendations')}
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
              Рекомендации
            </Button>
          </motion.div>
          <motion.div {...heroActionMotion}>
            <Button
              variant="outline"
              className="h-[2.15rem] sm:h-9 rounded-[0.95rem] sm:rounded-[1rem] px-3 sm:px-3.5 text-[11px] sm:text-[13px] font-semibold gap-1.5 border-white/10 bg-black/10 hover:bg-white/[0.04]"
              onClick={() => navigate('/clips')}
            >
              <Film className="h-3.5 w-3.5" />
              Клипы
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Quick play rows */}
      <section className="relative">
        <div className={isMobile ? 'flex gap-2.5 overflow-x-auto pb-1 snap-x snap-mandatory -mx-1 px-1' : 'grid grid-cols-2 md:grid-cols-3 gap-2.5'}>
          {quickTracks.map((t, i) => (
            <motion.div
              key={t.id}
              initial={isMobile ? false : { opacity: 0, x: -20 }}
              animate={isMobile ? undefined : { opacity: 1, x: 0 }}
              transition={isMobile ? undefined : { delay: i * 0.05 }}
              className={`flex items-center gap-3 overflow-hidden rounded-[1.05rem] bg-[linear-gradient(180deg,rgba(18,29,49,0.8),rgba(15,23,42,0.68))] cursor-pointer hover:bg-surface-active transition-colors group shadow-[0_14px_28px_rgba(3,7,18,0.14)] ${isMobile ? 'w-[13.8rem] shrink-0 snap-start' : ''}`}
              onClick={() => playPlaylist(playerTracks, playerTracks.findIndex(pt => pt.id === t.id))}
            >
              <img src={t.cover_url || ''} alt={t.title} className="h-11 w-11 object-cover group-hover:brightness-110 transition" />
              <p className="pr-3 text-[13px] font-semibold text-foreground truncate">{t.title}</p>
            </motion.div>
          ))}
        </div>
        {activeMood && quickTracks.length === 0 && (
          <p className="text-sm text-muted-foreground mt-4">Для этого настроения пока не найдено быстрых подборок.</p>
        )}
      </section>

      {/* Mood */}
      <section className="relative">
        <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" /> Настроение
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
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(34,197,94,0.12),_transparent_28%),radial-gradient(circle_at_18%_20%,_rgba(190,24,93,0.1),_transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(4,8,18,0.18))]" />
            <div>
              <p className="text-sm font-semibold text-foreground relative">Подборка настроения: {activeMood}</p>
              <p className="text-[13px] text-muted-foreground mt-1 relative">{getMoodDescription(activeMood)}</p>
              <p className="text-[11px] text-muted-foreground mt-2 relative">{visibleTracks.length} треков подходят под это настроение</p>
            </div>
            <div className="flex gap-2 relative">
              <Button variant="outline" className="rounded-[1rem] h-9 px-4 text-[12px]" onClick={() => setActiveMood(null)}>
                Сбросить
              </Button>
              <Button variant="spotify" className="rounded-[1rem] h-9 px-4 text-[12px]" onClick={() => playPlaylist(playerTracks)} disabled={playerTracks.length === 0}>
                Слушать подборку
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Popular */}
      <section className="relative">
        <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" /> {activeMood ? `Популярное для настроения "${activeMood}"` : 'Популярное'}
        </h2>
        {popularTracks.length > 0 ? (
          <div className={isMobile ? 'flex gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory -mx-1 px-1' : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3'}>
            {popularTracks.map((t, i) => (
              <motion.div
                key={t.id}
                initial={isMobile ? false : { opacity: 0, y: 20 }}
                animate={isMobile ? undefined : { opacity: 1, y: 0 }}
                transition={isMobile ? undefined : { delay: i * 0.04 }}
                className={isMobile ? 'w-[10.2rem] shrink-0 snap-start' : ''}
              >
                <TrackCard track={toPlayerTrack(t)} />
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Для выбранного настроения пока нет популярных треков.</p>
        )}
      </section>

      {/* Video clips preview */}
      {clips.length > 0 && (
        <section className="relative">
          <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3">🎬 Видеоклипы</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {previewClips.map(clip => (
              <VideoCard
                key={clip.id}
                clip={{ ...toPlayerTrack(clip), vkVideoId: clip.vk_video_id! }}
                onClick={() => setSelectedClip(clip)}
              />
            ))}
          </div>
        </section>
      )}

      {/* All tracks */}
      <section className="relative">
        <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
          <Music className="h-5 w-5 text-primary" /> {activeMood ? `Все треки по настроению "${activeMood}"` : 'Все треки'}
        </h2>
        {visibleTracks.length > 0 ? (
          <div className={`space-y-1 ${isMobile ? 'rounded-[1.3rem] bg-card/52 backdrop-blur-md p-2 shadow-[0_20px_52px_rgba(3,7,18,0.22)]' : ''}`}>
            {visibleTracks.map((t, i) => (
              <TrackRow key={t.id} track={toPlayerTrack(t)} index={i} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Под это настроение пока ничего не найдено.</p>
        )}
      </section>

      <FullScreenVideo clip={selectedClip} onClose={() => setSelectedClip(null)} />
    </div>
  );
}
