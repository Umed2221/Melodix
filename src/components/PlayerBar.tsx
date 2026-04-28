import { usePlayer } from '@/contexts/PlayerContext';
import { formatDuration } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, Volume2, VolumeX, Heart, Maximize2, X } from 'lucide-react';
import { useState } from 'react';
import { FullScreenPlayer } from './FullScreenPlayer';
import { useAuth } from '@/contexts/AuthContext';
import { useUserLibrary } from '@/hooks/use-user-library';

export function PlayerBar() {
  const { currentTrack, isPlaying, progress, volume, shuffle, repeat, pause, resume, stop, next, previous, setProgress, setVolume, toggleShuffle, toggleRepeat } = usePlayer();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useUserLibrary(user?.id);
  const [fullScreen, setFullScreen] = useState(false);

  if (!currentTrack) return null;

  const currentTime = Math.floor((progress / 100) * currentTrack.duration);
  const liked = isFavorite(currentTrack.id);

  return (
    <>
      <div className="fixed left-0 right-0 bottom-16 md:bottom-0 bg-player-bg/95 backdrop-blur-md border-t border-border z-50">
        <div className="h-1 bg-border/60 overflow-hidden">
          <div className="h-full bg-primary transition-[width] duration-200" style={{ width: `${progress}%` }} />
        </div>

        <div className="md:hidden flex items-center gap-3 px-4 h-[72px]">
          <button
            type="button"
            className="flex items-center gap-3 min-w-0 flex-1 text-left"
            onClick={() => setFullScreen(true)}
          >
            <img src={currentTrack.cover} alt={currentTrack.title} className="w-12 h-12 rounded-lg object-cover shadow-md" />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate text-foreground">{currentTrack.title}</p>
              <p className="text-xs text-muted-foreground truncate">{currentTrack.artist}</p>
            </div>
          </button>

          <Button variant="playerControl" size="icon" onClick={previous} className="h-9 w-9">
            <SkipBack className="h-4 w-4 fill-current" />
          </Button>
          <button
            onClick={isPlaying ? pause : resume}
            className="w-10 h-10 rounded-full bg-foreground flex items-center justify-center hover:scale-105 transition-transform shrink-0"
          >
            {isPlaying ? <Pause className="h-4 w-4 text-background" /> : <Play className="h-4 w-4 text-background ml-0.5" />}
          </button>
          <Button variant="playerControl" size="icon" onClick={next} className="h-9 w-9">
            <SkipForward className="h-4 w-4 fill-current" />
          </Button>
          <Button variant="playerControl" size="icon" onClick={stop} className="h-9 w-9">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="hidden md:flex h-[72px] items-center px-4 gap-4">
          {/* Track info - clickable for fullscreen */}
          <div className="flex items-center gap-3 w-[240px] min-w-0 cursor-pointer" onClick={() => setFullScreen(true)}>
            <img src={currentTrack.cover} alt={currentTrack.title} className="w-14 h-14 rounded object-cover" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate text-foreground">{currentTrack.title}</p>
              <p className="text-xs text-muted-foreground truncate">{currentTrack.artist}</p>
            </div>
            <Button
              variant="playerControl"
              size="icon"
              className="shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(currentTrack);
              }}
            >
              <Heart className={`h-4 w-4 ${liked ? 'fill-primary text-primary' : ''}`} />
            </Button>
            <Button variant="playerControl" size="icon" className="shrink-0" onClick={(e) => { e.stopPropagation(); stop(); }}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Controls */}
          <div className="flex flex-col items-center flex-1 max-w-[600px] gap-1">
            <div className="flex items-center gap-4">
              <Button variant="playerControl" size="icon" onClick={toggleShuffle} className="hidden sm:flex">
                <Shuffle className={`h-4 w-4 ${shuffle ? 'text-primary' : ''}`} />
              </Button>
              <Button variant="playerControl" size="icon" onClick={previous}>
                <SkipBack className="h-4 w-4 fill-current" />
              </Button>
              <button
                onClick={isPlaying ? pause : resume}
                className="w-8 h-8 rounded-full bg-foreground flex items-center justify-center hover:scale-105 transition-transform"
              >
                {isPlaying ? <Pause className="h-4 w-4 text-background" /> : <Play className="h-4 w-4 text-background ml-0.5" />}
              </button>
              <Button variant="playerControl" size="icon" onClick={next}>
                <SkipForward className="h-4 w-4 fill-current" />
              </Button>
              <Button variant="playerControl" size="icon" onClick={toggleRepeat} className="hidden sm:flex">
                {repeat === 'one' ? <Repeat1 className="h-4 w-4 text-primary" /> : <Repeat className={`h-4 w-4 ${repeat === 'all' ? 'text-primary' : ''}`} />}
              </Button>
            </div>
            <div className="flex items-center gap-2 w-full">
              <span className="text-xs text-muted-foreground w-10 text-right">{formatDuration(currentTime)}</span>
              <Slider value={[progress]} max={100} step={1} onValueChange={([v]) => setProgress(v)} className="flex-1" />
              <span className="text-xs text-muted-foreground w-10">{formatDuration(currentTrack.duration)}</span>
            </div>
          </div>

          {/* Volume + fullscreen */}
          <div className="flex items-center gap-2 w-[160px] justify-end">
            <Button variant="playerControl" size="icon" onClick={() => setFullScreen(true)} className="hidden sm:flex">
              <Maximize2 className="h-4 w-4" />
            </Button>
            <Button variant="playerControl" size="icon" onClick={() => setVolume(volume > 0 ? 0 : 70)} className="hidden sm:flex">
              {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            <Slider value={[volume]} max={100} step={1} onValueChange={([v]) => setVolume(v)} className="w-24 hidden sm:flex" />
          </div>
        </div>
      </div>

      <FullScreenPlayer open={fullScreen} onClose={() => setFullScreen(false)} />
    </>
  );
}
