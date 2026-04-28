import { Playlist } from '@/lib/mock-data';
import { usePlayer } from '@/contexts/PlayerContext';
import { Play } from 'lucide-react';
import { motion } from 'framer-motion';

interface PlaylistCardProps {
  playlist: Playlist;
}

export function PlaylistCard({ playlist }: PlaylistCardProps) {
  const { playPlaylist } = usePlayer();

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-card p-4 rounded-lg cursor-pointer group hover:bg-surface-hover transition-all duration-200"
      onClick={() => playPlaylist(playlist.tracks)}
    >
      <div className="relative mb-4">
        <img src={playlist.cover} alt={playlist.name} className="w-full aspect-square rounded-md object-cover shadow-lg" />
        <motion.button
          className="absolute bottom-2 right-2 w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-200"
          onClick={(e) => { e.stopPropagation(); playPlaylist(playlist.tracks); }}
        >
          <Play className="h-5 w-5 text-primary-foreground ml-0.5" />
        </motion.button>
      </div>
      <p className="text-sm font-semibold truncate text-foreground">{playlist.name}</p>
      <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{playlist.description}</p>
    </motion.div>
  );
}
