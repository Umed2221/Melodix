import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTracks, useVideoClips, useArtists, toPlayerTrack } from '@/hooks/use-tracks';
import { GENRES } from '@/lib/mock-data';
import { TrackRow } from '@/components/TrackRow';
import { TrackCard } from '@/components/TrackCard';
import { VideoCard } from '@/components/VideoCard';
import { FullScreenVideo } from '@/components/FullScreenVideo';
import { Search as SearchIcon, TrendingUp, Users, Music, Film } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { DbTrack } from '@/hooks/use-tracks';
import { useIsMobile } from '@/hooks/use-mobile';

const GENRE_STYLES: Record<string, { glow: string; subtitle: string }> = {
  'Поп': { glow: 'from-slate-950 via-sky-950 to-rose-900', subtitle: 'Хиты, припевы и лёгкий вайб' },
  'Рок': { glow: 'from-slate-950 via-indigo-950 to-rose-950', subtitle: 'Гитары, драйв и сцена' },
  'Хип-хоп': { glow: 'from-slate-950 via-teal-950 to-cyan-900', subtitle: 'Бит, кач и ночной грув' },
  'Электроника': { glow: 'from-slate-950 via-sky-950 to-blue-900', subtitle: 'Неон, синт и движение' },
  'R&B': { glow: 'from-slate-950 via-violet-950 to-rose-900', subtitle: 'Мягкие партии и теплота' },
  'Джаз': { glow: 'from-slate-950 via-amber-950 to-rose-950', subtitle: 'Клубное настроение и сакс' },
  'Классика': { glow: 'from-slate-950 via-stone-900 to-rose-950', subtitle: 'Фокус, тишина и глубина' },
  'Инди': { glow: 'from-slate-950 via-teal-950 to-emerald-950', subtitle: 'Независимый звук и воздух' },
};

export default function SearchPage() {
  const { data: tracks = [] } = useTracks();
  const { data: clips = [] } = useVideoClips();
  const { data: artists = [] } = useArtists();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedClip, setSelectedClip] = useState<DbTrack | null>(null);

  const filtered = useMemo(() => {
    let result = tracks;
    if (query) {
      const q = query.toLowerCase();
      result = result.filter((t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist_name.toLowerCase().includes(q) ||
        (t.album_title || '').toLowerCase().includes(q),
      );
    }
    if (selectedGenre) {
      result = result.filter((t) => t.genre === selectedGenre);
    }
    return result;
  }, [query, selectedGenre, tracks]);

  const filteredClips = useMemo(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    return clips.filter((clip) => clip.title.toLowerCase().includes(q) || clip.artist_name.toLowerCase().includes(q));
  }, [query, clips]);

  const artistStats = useMemo(() => {
    return artists.map((artist) => ({
      ...artist,
      trackCount: tracks.filter((track) => track.artist_id === artist.id).length,
      clipCount: clips.filter((clip) => clip.artist_id === artist.id).length,
    }));
  }, [artists, tracks, clips]);

  return (
    <div className="p-4 sm:p-6 pb-32 space-y-6 sm:space-y-8 relative">
      <div className="absolute top-0 left-0 right-0 h-80 bg-gradient-to-b from-cyan-900/15 via-transparent to-transparent pointer-events-none rounded-b-3xl" />
      <div className="absolute top-12 right-16 w-48 h-48 bg-primary/10 rounded-full blur-[90px] pointer-events-none" />

      <div className="relative space-y-3">
        <h1 className="text-2xl font-bold text-foreground">Поиск</h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Ищи по артистам, трекам, альбомам и клипам. Здесь собраны реальные имена, расширенный каталог и жанровые подборки.
        </p>
      </div>

      <div className="relative max-w-2xl">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Артист, трек, альбом или клип..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-12 bg-card/75 text-foreground placeholder:text-muted-foreground h-11 sm:h-12 rounded-[1.35rem] sm:rounded-[1.5rem] backdrop-blur-sm"
        />
      </div>

      {!query && !selectedGenre && (
        <>
          <section className="relative">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <Music className="h-5 w-5 text-primary" /> Жанры
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-4">
              {GENRES.map((genre, index) => {
                const style = GENRE_STYLES[genre];
                return (
                  <motion.button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(genre)}
                    initial={{ opacity: 0, y: 18 }}
                    animate={isMobile ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -6 - (index % 3), 0] }}
                    transition={isMobile
                      ? { opacity: { duration: 0.35, delay: index * 0.03 } }
                      : {
                          opacity: { duration: 0.35, delay: index * 0.03 },
                          y: { duration: 4.5 + index * 0.2, repeat: Infinity, ease: 'easeInOut' },
                        }}
                    whileHover={isMobile ? undefined : { scale: 1.02, y: -8 }}
                    className={`relative overflow-hidden rounded-[1.1rem] sm:rounded-[1.5rem] bg-gradient-to-br ${style.glow} p-3 sm:p-5 text-left shadow-[0_16px_40px_rgba(3,7,18,0.28)] min-h-[5.8rem] sm:min-h-[8.3rem]`}
                  >
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(205,255,247,0.12),_transparent_34%),radial-gradient(circle_at_82%_18%,_rgba(190,24,93,0.11),_transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.04),rgba(4,8,18,0.24))]" />
                    <div className="absolute -right-6 -top-8 h-20 w-20 rounded-full bg-white/10 blur-2xl" />
                    <div className="relative">
                      <p className="text-[15px] sm:text-xl font-extrabold text-white">{genre}</p>
                      <p className="mt-1.5 text-[11px] sm:text-sm text-white/78 leading-4 sm:leading-5">{style.subtitle}</p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>

          <section className="relative">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" /> Артисты
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {artistStats.map((artist, index) => (
                <motion.button
                  key={artist.id}
                  type="button"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                  whileHover={isMobile ? undefined : { y: -6, scale: 1.01 }}
                  onClick={() => navigate(`/artists/${artist.id}`)}
                  className="group relative min-w-[220px] sm:min-w-[250px] overflow-hidden rounded-[1.6rem] sm:rounded-[1.9rem] bg-card/70 p-3.5 sm:p-4 text-left shadow-[0_24px_60px_rgba(3,7,18,0.28)] backdrop-blur-md"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(45,212,191,0.18),_transparent_36%),linear-gradient(180deg,rgba(255,255,255,0.03),rgba(4,8,18,0.18))]" />
                  <div className="relative flex items-center gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[1.4rem]">
                      {artist.avatar_url ? (
                        <img src={artist.avatar_url} alt={artist.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-secondary text-muted-foreground">
                          <Users className="h-7 w-7" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-extrabold text-white truncate">{artist.name}</p>
                      <p className="mt-1 text-sm text-white/70 truncate">{artist.genre}</p>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-white/10 px-3 py-1 text-white/80">{artist.trackCount} треков</span>
                        <span className="rounded-full bg-primary/15 px-3 py-1 text-primary">{artist.clipCount} клипов</span>
                      </div>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>

          <section className="relative">
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" /> Популярные
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {tracks.slice(0, 10).map((track) => (
                <TrackCard key={track.id} track={toPlayerTrack(track)} />
              ))}
            </div>
          </section>

          {clips.length > 0 && (
            <section className="relative">
              <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                <Film className="h-5 w-5 text-primary" /> Клипы
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {clips.slice(0, 6).map((clip) => (
                  <VideoCard
                    key={clip.id}
                    clip={{ ...toPlayerTrack(clip), vkVideoId: clip.vk_video_id! }}
                    onClick={() => setSelectedClip(clip)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {selectedGenre && !query && (
        <div className="flex flex-wrap items-center gap-3 relative rounded-[1.4rem] bg-card/70 px-4 py-3 backdrop-blur-sm shadow-[0_18px_40px_rgba(3,7,18,0.14)]">
          <span className="text-lg font-bold text-foreground">{selectedGenre}</span>
          <span className="text-sm text-muted-foreground">Открыты все треки жанра</span>
          <button onClick={() => setSelectedGenre(null)} className="ml-auto rounded-full bg-secondary/70 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            ✕ Сбросить
          </button>
        </div>
      )}

      {(query || selectedGenre) && (
        <section className="relative">
          {filteredClips.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-bold text-foreground mb-3">Клипы</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredClips.map((clip) => (
                  <VideoCard
                    key={clip.id}
                    clip={{ ...toPlayerTrack(clip), vkVideoId: clip.vk_video_id! }}
                    onClick={() => setSelectedClip(clip)}
                  />
                ))}
              </div>
            </div>
          )}
          {filtered.length === 0 && filteredClips.length === 0 ? (
            <p className="text-muted-foreground">Ничего не найдено</p>
          ) : filtered.length > 0 && (
            <>
              <h3 className="text-lg font-bold text-foreground mb-3">Треки</h3>
              <div className="space-y-1">
                {filtered.map((track, index) => (
                  <TrackRow key={track.id} track={toPlayerTrack(track)} index={index} />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      <FullScreenVideo clip={selectedClip} onClose={() => setSelectedClip(null)} />
    </div>
  );
}
