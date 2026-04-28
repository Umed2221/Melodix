import { usePlayer } from '@/contexts/PlayerContext';
import { formatDuration } from '@/lib/mock-data';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, ChevronDown, Heart, ListPlus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { AddToPlaylistModal } from './AddToPlaylistModal';
import { useAuth } from '@/contexts/AuthContext';
import { useUserLibrary } from '@/hooks/use-user-library';

interface FullScreenPlayerProps {
  open: boolean;
  onClose: () => void;
}

export function FullScreenPlayer({ open, onClose }: FullScreenPlayerProps) {
  const { currentTrack, isPlaying, progress, shuffle, repeat, pause, resume, stop, next, previous, setProgress, toggleShuffle, toggleRepeat } = usePlayer();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useUserLibrary(user?.id);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  if (!currentTrack) return null;
  const currentTime = Math.floor((progress / 100) * currentTrack.duration);
  const liked = isFavorite(currentTrack.id);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          className="fixed inset-0 z-[100] bg-background flex flex-col"
        >
          {/* Animated gradient background */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-background to-background" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px] animate-pulse" />
          </div>

          <div className="relative flex-1 flex flex-col items-center justify-center px-8 max-w-lg mx-auto w-full">
            <button onClick={onClose} className="absolute top-4 left-4 p-2 text-muted-foreground hover:text-foreground">
              <ChevronDown className="h-8 w-8" />
            </button>
            <button
              onClick={() => {
                stop();
                onClose();
              }}
              className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-7 w-7" />
            </button>

            {/* Cover art with animation */}
            <motion.div
              animate={{ rotate: isPlaying ? 360 : 0 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden shadow-2xl mb-8 border-4 border-primary/20"
            >
              <img src={currentTrack.cover} alt={currentTrack.title} className="w-full h-full object-cover" />
            </motion.div>

            {/* Track info */}
            <div className="text-center mb-6 w-full">
              <h2 className="text-2xl font-bold text-foreground truncate">{currentTrack.title}</h2>
              <p className="text-muted-foreground mt-1">{currentTrack.artist}</p>
            </div>

            {/* Actions row */}
            <div className="flex items-center gap-6 mb-4">
              <button onClick={() => toggleFavorite(currentTrack)}>
                <Heart className={`h-6 w-6 ${liked ? 'fill-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`} />
              </button>
              <button onClick={() => setShowPlaylistModal(true)}>
                <ListPlus className="h-6 w-6 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            {/* Progress */}
            <div className="w-full mb-6">
              <Slider value={[progress]} max={100} step={1} onValueChange={([v]) => setProgress(v)} />
              <div className="flex justify-between mt-1">
                <span className="text-xs text-muted-foreground">{formatDuration(currentTime)}</span>
                <span className="text-xs text-muted-foreground">{formatDuration(currentTrack.duration)}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-6">
              <button onClick={toggleShuffle}>
                <Shuffle className={`h-5 w-5 ${shuffle ? 'text-primary' : 'text-muted-foreground'}`} />
              </button>
              <button onClick={previous} className="text-foreground hover:scale-110 transition-transform">
                <SkipBack className="h-7 w-7 fill-current" />
              </button>
              <button
                onClick={isPlaying ? pause : resume}
                className="w-16 h-16 rounded-full bg-foreground flex items-center justify-center hover:scale-105 transition-transform"
              >
                {isPlaying ? <Pause className="h-7 w-7 text-background" /> : <Play className="h-7 w-7 text-background ml-1" />}
              </button>
              <button onClick={next} className="text-foreground hover:scale-110 transition-transform">
                <SkipForward className="h-7 w-7 fill-current" />
              </button>
              <button onClick={toggleRepeat}>
                {repeat === 'one' ? <Repeat1 className="h-5 w-5 text-primary" /> : <Repeat className={`h-5 w-5 ${repeat === 'all' ? 'text-primary' : 'text-muted-foreground'}`} />}
              </button>
            </div>
          </div>

          {showPlaylistModal && currentTrack && (
            <AddToPlaylistModal
              track={currentTrack}
              onClose={() => setShowPlaylistModal(false)}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
