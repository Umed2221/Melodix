import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Disc3, Film, Play, Users2 } from 'lucide-react';
import { useArtistById, useTracksByArtist, useVideoClips, toPlayerTrack, DbTrack } from '@/hooks/use-tracks';
import { usePlayer } from '@/contexts/PlayerContext';
import { Button } from '@/components/ui/button';
import { TrackRow } from '@/components/TrackRow';
import { VideoCard } from '@/components/VideoCard';
import { FullScreenVideo } from '@/components/FullScreenVideo';

export default function ArtistProfilePage() {
  const { artistId } = useParams();
  const navigate = useNavigate();
  const { playPlaylist } = usePlayer();
  const { data: artist, isLoading: artistLoading } = useArtistById(artistId);
  const { data: tracks = [], isLoading: tracksLoading } = useTracksByArtist(artistId);
  const { data: allClips = [], isLoading: clipsLoading } = useVideoClips();
  const [selectedClip, setSelectedClip] = useState<DbTrack | null>(null);

  const playerTracks = useMemo(() => tracks.map(toPlayerTrack), [tracks]);
  const clips = useMemo(
    () => allClips.filter((clip) => clip.artist_id === artistId),
    [allClips, artistId],
  );

  if (artistLoading || tracksLoading || clipsLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="p-6 pb-32 max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" /> Назад
        </Button>
        <div className="rounded-3xl bg-card/82 backdrop-blur-md p-8 text-center shadow-[0_24px_54px_rgba(3,7,18,0.18)]">
          <Users2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground">Артист не найден</h1>
          <p className="text-muted-foreground mt-2">Похоже, такого профиля пока нет в базе.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 pb-40 md:pb-32 max-w-6xl mx-auto space-y-8 relative">
      <div className="absolute top-0 left-0 right-0 h-80 bg-gradient-to-b from-primary/15 via-cyan-700/10 to-transparent pointer-events-none rounded-b-3xl" />

      <Button variant="ghost" onClick={() => navigate(-1)} className="gap-2 relative">
        <ArrowLeft className="h-4 w-4" /> Назад
      </Button>

      <section className="relative rounded-[2rem] bg-card/82 backdrop-blur-md p-6 md:p-8 overflow-hidden shadow-[0_26px_60px_rgba(3,7,18,0.18)]">
        <div className="absolute top-0 right-0 w-56 h-56 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <div className="w-28 h-28 rounded-[2rem] overflow-hidden bg-secondary shrink-0 flex items-center justify-center shadow-xl">
              {artist.avatar_url ? (
                <img src={artist.avatar_url} alt={artist.name} className="w-full h-full object-cover" />
              ) : (
                <Disc3 className="h-10 w-10 text-muted-foreground" />
              )}
            </div>

            <div>
              <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-4xl font-bold text-foreground">
                {artist.name}
              </motion.h1>
              <div className="flex flex-wrap gap-2 mt-3">
                {artist.genre && (
                  <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-primary">
                    {artist.genre}
                  </span>
                )}
                <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">
                  {tracks.length} треков
                </span>
                <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">
                  {clips.length} клипов
                </span>
              </div>
              <p className="text-muted-foreground mt-4 max-w-2xl">
                {artist.bio || 'Профиль артиста уже подключён. Здесь можно слушать треки, открывать клипы и быстро запускать подборку автора.'}
              </p>
            </div>
          </div>

          <Button
            variant="spotify"
            onClick={() => playPlaylist(playerTracks)}
            disabled={playerTracks.length === 0}
            className="gap-2 self-start"
          >
            <Play className="h-4 w-4 fill-current" />
            Слушать артиста
          </Button>
        </div>
      </section>

      <section className="relative rounded-3xl bg-card/82 backdrop-blur-md p-6 shadow-[0_24px_56px_rgba(3,7,18,0.18)]">
        <h2 className="text-xl font-bold text-foreground mb-4">Треки</h2>
        {tracks.length > 0 ? (
          <div className="space-y-1">
            {tracks.map((track, index) => (
              <TrackRow key={track.id} track={toPlayerTrack(track)} index={index} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">У этого артиста пока нет опубликованных треков.</p>
        )}
      </section>

      <section className="relative rounded-3xl bg-card/82 backdrop-blur-md p-6 shadow-[0_24px_56px_rgba(3,7,18,0.18)]">
        <div className="flex items-center gap-2 mb-4">
          <Film className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold text-foreground">Клипы</h2>
        </div>
        {clips.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {clips.map((clip, index) => (
              <motion.div key={clip.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
                <VideoCard
                  clip={{ ...toPlayerTrack(clip), vkVideoId: clip.vk_video_id! }}
                  onClick={() => setSelectedClip(clip)}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Клипы для этого артиста пока не добавлены.</p>
        )}
      </section>

      <FullScreenVideo clip={selectedClip} onClose={() => setSelectedClip(null)} />
    </div>
  );
}
