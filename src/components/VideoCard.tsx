import { Track } from '@/lib/mock-data';
import { Play, ListPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AddToPlaylistModal } from './AddToPlaylistModal';

interface VideoCardProps {
  clip: Track & { vkVideoId: string };
  onClick: () => void;
}

export function VideoCard({ clip, onClick }: VideoCardProps) {
  const navigate = useNavigate();
  const [showPlaylist, setShowPlaylist] = useState(false);

  return (
    <>
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-card/88 rounded-lg cursor-pointer group hover:bg-surface-hover transition-all duration-200 overflow-hidden shadow-[0_18px_36px_rgba(3,7,18,0.18)]"
        onClick={onClick}
      >
        <div className="relative aspect-video">
          <img src={clip.cover} alt={clip.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-background/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center">
              <Play className="h-6 w-6 text-primary-foreground ml-0.5" />
            </div>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); setShowPlaylist(true); }}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-background/60 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-background/80"
          >
            <ListPlus className="h-4 w-4 text-foreground" />
          </button>
        </div>
        <div className="p-3">
          <p className="text-sm font-semibold truncate text-foreground">{clip.title}</p>
          <button
            type="button"
            disabled={!clip.artistId}
            onClick={(e) => {
              e.stopPropagation();
              if (clip.artistId) navigate(`/artists/${clip.artistId}`);
            }}
            className="text-xs text-muted-foreground truncate mt-1 hover:text-foreground transition-colors disabled:pointer-events-none"
          >
            {clip.artist}
          </button>
        </div>
      </motion.div>
      {showPlaylist && <AddToPlaylistModal track={clip} onClose={() => setShowPlaylist(false)} />}
    </>
  );
}
