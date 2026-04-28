import { useState } from 'react';
import { X, Plus, Music } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useUserLibrary } from '@/hooks/use-user-library';
import type { Track } from '@/lib/mock-data';

interface AddToPlaylistModalProps {
  track: Track;
  onClose: () => void;
}

export function AddToPlaylistModal({ track, onClose }: AddToPlaylistModalProps) {
  const { user } = useAuth();
  const { playlists, addTrackToPlaylist, createPlaylist } = useUserLibrary(user?.id);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const isPlayableTrack = Boolean(track.audioUrl || track.audioFallbackUrl);

  const addToPlaylist = (playlistId: string) => {
    if (!isPlayableTrack) {
      toast.info('В музыкальный плейлист можно добавить только трек с аудио');
      return;
    }

    const currentPlaylist = playlists.find((playlist) => playlist.id === playlistId);
    const alreadyExists = currentPlaylist?.tracks.some((item) => item.id === track.id);

    addTrackToPlaylist(playlistId, track);
    toast[alreadyExists ? 'info' : 'success'](
      alreadyExists ? 'Этот трек уже есть в плейлисте' : 'Трек добавлен в плейлист',
    );
    onClose();
  };

  const createAndAdd = () => {
    if (!newName.trim()) {
      toast.info('Введите название плейлиста');
      return;
    }

    if (!isPlayableTrack) {
      toast.info('Клип без аудио нельзя добавить в музыкальный плейлист');
      return;
    }

    createPlaylist(newName.trim(), track, `Подборка с треком ${track.title}`);
    toast.success('Плейлист создан и трек добавлен');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex max-h-[74vh] w-full max-w-sm flex-col rounded-[1.35rem] bg-card/96 p-5 shadow-[0_24px_54px_rgba(3,7,18,0.24)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-foreground">Добавить в плейлист</h3>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {track.title} · {track.artist}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        {creating ? (
          <div className="space-y-3">
            <Input
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="Название плейлиста"
              className="bg-secondary text-foreground"
              autoFocus
              onKeyDown={(event) => event.key === 'Enter' && createAndAdd()}
            />
            <div className="flex gap-2">
              <Button variant="spotify" className="flex-1" onClick={createAndAdd}>
                Создать
              </Button>
              <Button variant="outline" onClick={() => setCreating(false)}>
                Отмена
              </Button>
            </div>
          </div>
        ) : (
          <>
            <button
              onClick={() => setCreating(true)}
              className="mb-3 flex w-full items-center gap-3 rounded-[1rem] bg-secondary/56 p-3 text-left transition-colors hover:bg-secondary/72"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/16">
                <Plus className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Новый плейлист</p>
                <p className="text-xs text-muted-foreground">Создать подборку для этого трека</p>
              </div>
            </button>

            <div className="flex-1 space-y-1 overflow-y-auto">
              {playlists.map((playlist) => (
                <button
                  key={playlist.id}
                  onClick={() => addToPlaylist(playlist.id)}
                  className="flex w-full items-center gap-3 rounded-[1rem] p-3 text-left transition-colors hover:bg-secondary/58"
                >
                  <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-secondary">
                    {playlist.cover ? (
                      <img src={playlist.cover} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Music className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{playlist.name}</p>
                    <p className="text-xs text-muted-foreground">{playlist.tracks.length} треков</p>
                  </div>
                </button>
              ))}

              {playlists.length === 0 && (
                <div className="rounded-[1rem] bg-secondary/36 px-4 py-5 text-center">
                  <p className="text-sm font-medium text-foreground">Пока нет плейлистов</p>
                  <p className="mt-1 text-xs text-muted-foreground">Создайте первый плейлист прямо в этом окне.</p>
                </div>
              )}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
