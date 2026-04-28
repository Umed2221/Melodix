import { DbTrack, toPlayerTrack } from '@/hooks/use-tracks';
import { VideoPlayer } from './VideoPlayer';
import { X, ListPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { AddToPlaylistModal } from './AddToPlaylistModal';
import { resolveVideoSource } from '@/lib/video-utils';

interface FullScreenVideoProps {
  clip: DbTrack | null;
  onClose: () => void;
}

export function FullScreenVideo({ clip, onClose }: FullScreenVideoProps) {
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const source = resolveVideoSource(clip?.vk_video_id);

  return (
    <AnimatePresence>
      {clip && clip.vk_video_id && source && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-sm flex flex-col"
        >
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <h2 className="text-lg font-bold text-foreground">{clip.title}</h2>
              <p className="text-sm text-muted-foreground">{clip.artist_name}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowPlaylistModal(true)} className="p-2 text-muted-foreground hover:text-foreground">
                <ListPlus className="h-5 w-5" />
              </button>
              <button onClick={onClose} className="p-2 text-muted-foreground hover:text-foreground">
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center px-4">
            <div className="w-full max-w-4xl">
              <VideoPlayer vkVideoId={clip.vk_video_id} title={clip.title} />
            </div>
          </div>
          {showPlaylistModal && (
            <AddToPlaylistModal track={toPlayerTrack(clip)} onClose={() => setShowPlaylistModal(false)} />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
