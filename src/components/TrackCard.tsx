import { Track } from '@/lib/mock-data';
import { usePlayer } from '@/contexts/PlayerContext';
import { Play, Pause, ListPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AddToPlaylistModal } from './AddToPlaylistModal';
import { useIsMobile } from '@/hooks/use-mobile';

interface TrackCardProps {
  track: Track;
}

export function TrackCard({ track }: TrackCardProps) {
  const { currentTrack, isPlaying, play, pause, resume } = usePlayer();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [showPlaylist, setShowPlaylist] = useState(false);
  const isActive = currentTrack?.id === track.id;

  const handlePlay = () => {
    if (isActive && isPlaying) pause();
    else if (isActive) resume();
    else play(track);
  };

  return (
    <>
      <motion.div
        whileHover={isMobile ? undefined : { scale: 1.02 }}
        className="relative cursor-pointer overflow-hidden rounded-[1.05rem] bg-[linear-gradient(180deg,rgba(18,29,49,0.88),rgba(15,23,42,0.78))] p-2.5 sm:p-3 group hover:bg-surface-hover transition-all duration-200 shadow-[0_18px_36px_rgba(3,7,18,0.18)]"
        onClick={handlePlay}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_26%),radial-gradient(circle_at_80%_18%,rgba(190,24,93,0.08),transparent_22%)]" />
        <div className="relative mb-2.5 sm:mb-3">
          <img src={track.cover} alt={track.title} className="w-full aspect-square rounded-[0.95rem] object-cover shadow-[0_18px_34px_rgba(3,7,18,0.28)]" />
          <div className={`absolute bottom-2 right-2 flex gap-1.5 transition-all duration-200 ${isMobile ? 'opacity-100 translate-y-0' : 'opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0'}`}>
            <button
              onClick={(e) => { e.stopPropagation(); setShowPlaylist(true); }}
              className="h-[1.9rem] w-[1.9rem] sm:h-[2.1rem] sm:w-[2.1rem] rounded-full bg-background/82 backdrop-blur flex items-center justify-center shadow-lg hover:bg-background transition"
            >
              <ListPlus className="h-3.5 w-3.5 text-foreground" />
            </button>
            <motion.button
              whileHover={isMobile ? undefined : { scale: 1.05 }}
              className="h-9 w-9 sm:h-[2.65rem] sm:w-[2.65rem] rounded-full bg-[linear-gradient(135deg,rgba(16,185,129,0.98),rgba(14,165,165,0.92),rgba(190,24,93,0.84))] flex items-center justify-center shadow-[0_16px_26px_rgba(16,185,129,0.26)]"
              onClick={(e) => { e.stopPropagation(); handlePlay(); }}
            >
              {isActive && isPlaying ? (
                <Pause className="h-[1.05rem] w-[1.05rem] text-primary-foreground" />
              ) : (
                <Play className="h-[1.05rem] w-[1.05rem] text-primary-foreground ml-0.5" />
              )}
            </motion.button>
          </div>
        </div>
        <p className="relative text-[13px] sm:text-sm font-semibold truncate text-foreground">{track.title}</p>
        <button
          type="button"
          disabled={!track.artistId}
          onClick={(e) => {
            e.stopPropagation();
            if (track.artistId) navigate(`/artists/${track.artistId}`);
          }}
          className="relative mt-1 text-[11px] text-muted-foreground truncate text-left hover:text-foreground transition-colors disabled:pointer-events-none"
        >
          {track.artist}
        </button>
      </motion.div>
      {showPlaylist && <AddToPlaylistModal track={track} onClose={() => setShowPlaylist(false)} />}
    </>
  );
}
