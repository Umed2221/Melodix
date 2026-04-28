import { Track, formatDuration } from '@/lib/mock-data';
import { usePlayer } from '@/contexts/PlayerContext';
import { Play, Pause, Heart, ListPlus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AddToPlaylistModal } from './AddToPlaylistModal';
import { useAuth } from '@/contexts/AuthContext';
import { useUserLibrary } from '@/hooks/use-user-library';

interface TrackRowProps {
  track: Track;
  index: number;
}

export function TrackRow({ track, index }: TrackRowProps) {
  const { currentTrack, isPlaying, play, pause, resume } = usePlayer();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useUserLibrary(user?.id);
  const [hovered, setHovered] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const isActive = currentTrack?.id === track.id;
  const liked = isFavorite(track.id);

  const handleClick = () => {
    if (isActive && isPlaying) pause();
    else if (isActive) resume();
    else play(track);
  };

  return (
    <>
      <div
        className={`grid grid-cols-[36px_minmax(0,1fr)_auto] md:grid-cols-[40px_minmax(0,1fr)_minmax(0,1fr)_40px_40px_80px] items-center gap-2 md:gap-0 px-3 sm:px-4 py-2.5 rounded-xl cursor-pointer group transition-colors ${isActive ? 'bg-surface-active' : 'hover:bg-surface-hover'}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={handleClick}
      >
        <div className="text-center">
          {hovered || isActive ? (
            isActive && isPlaying ? (
              <Pause className="h-4 w-4 text-primary mx-auto" />
            ) : (
              <Play className="h-4 w-4 text-foreground mx-auto" />
            )
          ) : (
            <span className={`text-sm ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>{index + 1}</span>
          )}
        </div>
        <div className="flex items-center gap-3 min-w-0">
          <img src={track.cover} alt={track.title} className="w-10 h-10 rounded object-cover" />
          <div className="min-w-0">
            <p className={`text-sm font-medium truncate ${isActive ? 'text-primary' : 'text-foreground'}`}>{track.title}</p>
            <button
              type="button"
              disabled={!track.artistId}
              onClick={(e) => {
                e.stopPropagation();
                if (track.artistId) navigate(`/artists/${track.artistId}`);
              }}
              className="text-xs text-muted-foreground truncate hover:text-foreground transition-colors disabled:pointer-events-none"
            >
              {track.artist}
            </button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground truncate hidden md:block">{track.album}</p>
        <button
          onClick={(e) => { e.stopPropagation(); setShowPlaylist(true); }}
          className="hidden md:inline-flex opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ListPlus className="h-4 w-4 text-muted-foreground hover:text-foreground" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(track);
          }}
          className="hidden md:inline-flex opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
        </button>
        <p className="hidden md:block text-sm text-muted-foreground text-right">{formatDuration(track.duration)}</p>

        <div className="flex items-center justify-end gap-1 md:hidden">
          <button
            onClick={(e) => { e.stopPropagation(); setShowPlaylist(true); }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
          >
            <ListPlus className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(track);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
          >
            <Heart className={`h-4 w-4 ${liked ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
          </button>
          <p className="min-w-[42px] text-right text-xs text-muted-foreground">{formatDuration(track.duration)}</p>
        </div>
      </div>
      {showPlaylist && <AddToPlaylistModal track={track} onClose={() => setShowPlaylist(false)} />}
    </>
  );
}
