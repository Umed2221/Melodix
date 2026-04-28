import { useAuth } from '@/contexts/AuthContext';
import { usePlayer } from '@/contexts/PlayerContext';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { useUserVideos } from '@/hooks/use-user-videos';
import { useUserLibrary } from '@/hooks/use-user-library';
import { useIsMobile } from '@/hooks/use-mobile';
import { formatDuration, type Track } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  User,
  Music,
  Clock,
  Heart,
  Plus,
  Trash2,
  ListMusic,
  Play,
  Loader2,
  Disc3,
  Film,
  BarChart3,
  CalendarClock,
  Link as LinkIcon,
  Home,
  LogOut,
  ImagePlus,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

type ProfileRecord = Tables<'profiles'>;
type MobileSection = 'stats' | 'playlists' | 'profile' | 'clips';

function formatPlaylistDuration(totalSeconds: number) {
  if (totalSeconds < 3600) {
    return `${Math.max(1, Math.floor(totalSeconds / 60))} мин`;
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.round((totalSeconds % 3600) / 60);
  return `${hours} ч ${minutes} мин`;
}

function isPlayableTrack(track: Track) {
  return Boolean(track.audioUrl || track.audioFallbackUrl);
}

function uniqueTracks(tracks: Track[]) {
  return Array.from(new Map(tracks.map((track) => [track.id, track])).values());
}

async function resizeImageToDataUrl(file: File) {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('read-failed'));
    reader.readAsDataURL(file);
  });

  if (typeof document === 'undefined') {
    return dataUrl;
  }

  return new Promise<string>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const maxSide = 480;
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));

      const context = canvas.getContext('2d');
      if (!context) {
        resolve(dataUrl);
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.84));
    };
    image.onerror = () => reject(new Error('image-load-failed'));
    image.src = dataUrl;
  });
}

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const { playPlaylist } = usePlayer();
  const navigate = useNavigate();
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const isMobile = useIsMobile();

  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoArtist, setVideoArtist] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [mobileSection, setMobileSection] = useState<MobileSection>('stats');

  const { videos, addVideo, removeVideo } = useUserVideos(user?.id);
  const {
    favorites,
    history,
    playlists,
    createPlaylist,
    deletePlaylist,
    addTrackToPlaylist,
  } = useUserLibrary(user?.id);

  const accountDays = user?.created_at
    ? Math.max(1, Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24)))
    : 1;

  const profileName = displayName || user?.email?.split('@')[0] || 'Профиль';
  const suggestedPlaylistTracks = useMemo(
    () => uniqueTracks([...favorites, ...history.map((entry) => entry.track)]).filter(isPlayableTrack),
    [favorites, history],
  );
  const featuredPlaylist = useMemo(
    () => playlists.find((playlist) => playlist.tracks.some(isPlayableTrack)) ?? playlists[0] ?? null,
    [playlists],
  );

  const applyProfileData = useCallback((data: ProfileRecord | null) => {
    setProfile(data ?? null);
    setDisplayName(data?.display_name || '');
    setUsername(data?.username || '');
    setBio(data?.bio || '');
  }, []);

  const loadProfile = useCallback(async () => {
    if (!user) return;

    const { data } = await supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle();
    applyProfileData(data ?? null);
  }, [applyProfileData, user]);

  const saveProfileRecord = useCallback(
    async (patch?: Partial<ProfileRecord>) => {
      if (!user) return null;

      const payload = {
        user_id: user.id,
        display_name: displayName.trim() || null,
        username: username.trim().replace(/^@/, '') || null,
        bio: bio.trim() || null,
        avatar_url: profile?.avatar_url || null,
        updated_at: new Date().toISOString(),
        ...patch,
      };

      const { error, data } = await supabase
        .from('profiles')
        .upsert(payload, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) {
        throw error;
      }

      applyProfileData(data);
      return data;
    },
    [applyProfileData, bio, displayName, profile?.avatar_url, user, username],
  );

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    void loadProfile();
  }, [loadProfile, navigate, user]);

  const saveProfile = async () => {
    setLoading(true);

    try {
      await saveProfileRecord();
      toast.success('Профиль обновлён');
    } catch {
      toast.error('Ошибка сохранения профиля');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    setAvatarUploading(true);
    try {
      const avatarUrl = await resizeImageToDataUrl(file);
      await saveProfileRecord({ avatar_url: avatarUrl });
      toast.success('Фото профиля обновлено');
    } catch {
      toast.error('Не удалось обновить фото');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleCreatePlaylist = () => {
    if (!newPlaylistName.trim()) {
      toast.info('Введите название плейлиста');
      return;
    }

    const seedTrack = favorites[0] ?? history[0]?.track;
    createPlaylist(newPlaylistName.trim(), seedTrack, `Подборка ${profileName}`);
    setNewPlaylistName('');
    setShowCreate(false);
    toast.success(seedTrack ? 'Плейлист создан и уже готов к прослушиванию' : 'Плейлист создан');
  };

  const handleDeletePlaylist = (playlistId: string) => {
    deletePlaylist(playlistId);
    toast.success('Плейлист удалён');
  };

  const handlePlayPlaylist = (playlistId: string) => {
    const playlist = playlists.find((item) => item.id === playlistId);
    if (!playlist) return;

    const playableTracks = playlist.tracks.filter(isPlayableTrack);
    if (playableTracks.length === 0) {
      toast.info('В этом плейлисте пока нет треков с аудио');
      return;
    }

    playPlaylist(playableTracks);

    if (playableTracks.length < playlist.tracks.length) {
      toast.info('Клипы без аудио были пропущены');
    } else {
      toast.success(`Запущен плейлист "${playlist.name}"`);
    }
  };

  const handleFillPlaylist = (playlistId: string) => {
    if (suggestedPlaylistTracks.length === 0) {
      toast.info('Сначала добавьте треки в избранное или послушайте музыку');
      return;
    }

    suggestedPlaylistTracks.slice(0, 8).forEach((track) => {
      addTrackToPlaylist(playlistId, track);
    });

    toast.success('Плейлист заполнен треками и готов к прослушиванию');
  };

  const handleAddVideo = () => {
    if (!videoTitle.trim() || !videoUrl.trim()) {
      toast.info('Добавьте название и ссылку на клип');
      return;
    }

    try {
      addVideo({
        title: videoTitle,
        artist: videoArtist || displayName || username || 'Мой канал',
        videoUrl,
      });
      setVideoTitle('');
      setVideoArtist('');
      setVideoUrl('');
      toast.success('Клип добавлен в ваш профиль');
    } catch (error: any) {
      toast.error(error.message || 'Не удалось добавить клип');
    }
  };

  if (!user) return null;

  const mobileSections: { id: MobileSection; label: string; icon: typeof BarChart3 }[] = [
    { id: 'stats', label: 'Статистика', icon: BarChart3 },
    { id: 'playlists', label: 'Плейлисты', icon: ListMusic },
    { id: 'profile', label: 'Профиль', icon: User },
    { id: 'clips', label: 'Клипы', icon: Film },
  ];

  const playlistsSection = (
    <section className="rounded-[1.2rem] bg-card/82 p-3.5 shadow-[0_18px_44px_rgba(3,7,18,0.18)] backdrop-blur-md sm:rounded-[1.45rem] sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-foreground sm:text-xl">
          <ListMusic className="h-4.5 w-4.5 text-primary sm:h-5 sm:w-5" />
          Мои плейлисты
        </h2>
        <Button variant="outline" size="sm" onClick={() => setShowCreate((prev) => !prev)} className="gap-1 px-2.5 text-xs">
          <Plus className="h-4 w-4" />
          Создать
        </Button>
      </div>

      {showCreate && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-4 flex flex-col gap-2 sm:flex-row"
        >
          <Input
            value={newPlaylistName}
            onChange={(event) => setNewPlaylistName(event.target.value)}
            placeholder="Название плейлиста"
            className="bg-secondary text-foreground"
            autoFocus
            onKeyDown={(event) => event.key === 'Enter' && handleCreatePlaylist()}
          />
          <Button variant="spotify" onClick={handleCreatePlaylist}>
            Создать
          </Button>
        </motion.div>
      )}

      {playlists.length > 0 ? (
        <div className="space-y-2.5">
          {playlists.map((playlist, index) => {
            const totalDuration = playlist.tracks.reduce((sum, track) => sum + track.duration, 0);
            const artistsPreview = Array.from(new Set(playlist.tracks.map((track) => track.artist))).slice(0, isMobile ? 2 : 3);
            const playableTracks = playlist.tracks.filter(isPlayableTrack);

            return (
              <motion.div
                key={playlist.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="rounded-[1rem] bg-background/44 p-3 shadow-[0_10px_22px_rgba(3,7,18,0.12)] sm:rounded-[1.2rem]"
              >
                <div className="flex items-start gap-2.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[0.9rem] bg-secondary">
                    {playlist.cover ? (
                      <img src={playlist.cover} alt={playlist.name} className="h-full w-full object-cover" />
                    ) : (
                      <Disc3 className="h-4.5 w-4.5 text-muted-foreground" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-foreground sm:text-sm">{playlist.name}</p>
                        <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground sm:line-clamp-2">
                          {playlist.description || 'Собственная подборка для любимых треков.'}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeletePlaylist(playlist.id)}
                        className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground sm:text-[11px]">
                      <span>{playableTracks.length} треков</span>
                      <span>{formatPlaylistDuration(totalDuration)}</span>
                      {artistsPreview.length > 0 && <span>{artistsPreview.join(', ')}</span>}
                    </div>

                    {playlist.tracks[0] && !isMobile && (
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        Первый трек: {playlist.tracks[0].title} · {formatDuration(playlist.tracks[0].duration)}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button variant="spotify" size="sm" onClick={() => handlePlayPlaylist(playlist.id)} className="gap-2">
                        <Play className="h-4 w-4 fill-current" />
                        Слушать
                      </Button>
                      {playableTracks.length === 0 && suggestedPlaylistTracks.length > 0 && (
                        <Button variant="outline" size="sm" onClick={() => handleFillPlaylist(playlist.id)} className="text-[11px]">
                          Заполнить
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[1rem] bg-background/34 p-5 text-center shadow-[0_10px_22px_rgba(3,7,18,0.1)] sm:rounded-[1.2rem] sm:p-6">
          <p className="font-medium text-foreground">Плейлистов пока нет</p>
          <p className="mt-2 text-sm text-muted-foreground">Добавляйте треки через кнопку “в плейлист”.</p>
        </div>
      )}
    </section>
  );

  const statsSection = (
    <section className="rounded-[1.2rem] bg-card/82 p-3.5 shadow-[0_18px_44px_rgba(3,7,18,0.18)] backdrop-blur-md sm:rounded-[1.45rem] sm:p-5">
      <div className="mb-3 flex items-center gap-2 sm:mb-4">
        <BarChart3 className="h-4.5 w-4.5 text-primary sm:h-5 sm:w-5" />
        <h2 className="text-base font-bold text-foreground sm:text-xl">Статистика аккаунта</h2>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3 xl:grid-cols-1 xl:gap-3">
        <div className="rounded-[1rem] bg-background/44 p-3 shadow-[0_10px_22px_rgba(3,7,18,0.12)] sm:rounded-[1.1rem] sm:p-4">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground sm:text-[11px]">Аккаунт</p>
          <p className="mt-2 text-base font-semibold text-foreground sm:text-lg">{profileName}</p>
          <p className="mt-1 text-[12px] text-muted-foreground sm:text-sm">Основной профиль Melodix</p>
        </div>
        <div className="rounded-[1rem] bg-background/44 p-3 shadow-[0_10px_22px_rgba(3,7,18,0.12)] sm:rounded-[1.1rem] sm:p-4">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground sm:text-[11px]">На платформе</p>
          <p className="mt-2 text-base font-semibold text-foreground sm:text-lg">{accountDays} дн.</p>
          <p className="mt-1 flex items-center gap-2 text-[12px] text-muted-foreground sm:text-sm">
            <CalendarClock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            с {new Date(user.created_at).toLocaleDateString('ru-RU')}
          </p>
        </div>
        <div className="rounded-[1rem] bg-background/44 p-3 shadow-[0_10px_22px_rgba(3,7,18,0.12)] sm:rounded-[1.1rem] sm:p-4">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground sm:text-[11px]">Медиатека</p>
          <p className="mt-2 text-base font-semibold text-foreground sm:text-lg">{playlists.length + favorites.length + videos.length}</p>
          <p className="mt-1 text-[12px] text-muted-foreground sm:text-sm">Плейлисты, избранное и клипы</p>
        </div>
      </div>
    </section>
  );

  const settingsSection = (
    <section className="rounded-[1.2rem] bg-card/82 p-3.5 shadow-[0_18px_44px_rgba(3,7,18,0.18)] backdrop-blur-md sm:rounded-[1.45rem] sm:p-5">
      <div className="mb-4">
        <h2 className="text-base font-bold text-foreground sm:text-xl">Настройки профиля</h2>
        <p className="mt-1 text-[12px] text-muted-foreground sm:text-sm">Имя, ник, описание и фото будут видны в профиле.</p>
      </div>

      <div className="space-y-3.5 sm:space-y-4">
        <div className="rounded-[1rem] bg-background/44 p-3 shadow-[0_10px_22px_rgba(3,7,18,0.12)] sm:rounded-[1.1rem] sm:p-4">
          <p className="text-sm font-medium text-foreground">Аватар профиля</p>
          <p className="mt-1 text-[12px] text-muted-foreground sm:text-sm">Смена фото находится только в редактировании профиля.</p>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-[1rem] bg-secondary">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar preview" className="h-full w-full object-cover" />
              ) : (
                <User className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => avatarInputRef.current?.click()}
              disabled={avatarUploading}
              className="gap-2"
            >
              {avatarUploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
              Сменить аватар
            </Button>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Имя</label>
          <Input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="bg-secondary text-foreground"
            placeholder="Как вас показывать в профиле"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Ник</label>
          <Input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="bg-secondary text-foreground"
            placeholder="@username"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">О себе</label>
          <Textarea
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            className="min-h-24 bg-secondary text-foreground sm:min-h-28"
            placeholder="Расскажите, какую музыку вы любите"
          />
        </div>
        <Button variant="spotify" onClick={saveProfile} disabled={loading} className="w-full">
          {loading ? 'Сохраняю...' : 'Сохранить изменения'}
        </Button>
      </div>
    </section>
  );

  const clipsSection = (
    <section className="rounded-[1.2rem] bg-card/82 p-3.5 shadow-[0_18px_44px_rgba(3,7,18,0.18)] backdrop-blur-md sm:rounded-[1.45rem] sm:p-5">
      <div>
        <h2 className="flex items-center gap-2 text-base font-bold text-foreground sm:text-xl">
          <Film className="h-4.5 w-4.5 text-primary sm:h-5 sm:w-5" />
          Мои клипы
        </h2>
        <p className="mt-1 text-[12px] text-muted-foreground sm:text-sm">Добавляйте свои клипы ссылкой RuTube, и они появятся в разделе “Клипы”.</p>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Название клипа</label>
          <Input value={videoTitle} onChange={(event) => setVideoTitle(event.target.value)} className="bg-secondary text-foreground" placeholder="Например, Live Session" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Автор или канал</label>
          <Input value={videoArtist} onChange={(event) => setVideoArtist(event.target.value)} className="bg-secondary text-foreground" placeholder="Имя исполнителя или канала" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Ссылка на RuTube клип</label>
          <Input
            value={videoUrl}
            onChange={(event) => setVideoUrl(event.target.value)}
            className="bg-secondary text-foreground"
            placeholder="https://rutube.ru/video/..."
          />
        </div>
        <Button variant="spotify" onClick={handleAddVideo} className="w-full gap-2">
          <Plus className="h-4 w-4" />
          Добавить клип
        </Button>
      </div>

      <div className="mt-4 space-y-2.5">
        {videos.length > 0 ? (
          videos.map((video) => (
            <div key={video.id} className="flex items-start gap-2.5 rounded-[1rem] bg-background/44 p-3 shadow-[0_10px_22px_rgba(3,7,18,0.12)] sm:rounded-[1.15rem]">
              <img src={video.coverUrl} alt={video.title} className="h-12 w-16 shrink-0 rounded-[0.85rem] object-cover sm:h-14 sm:w-20 sm:rounded-[0.95rem]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-foreground sm:text-sm">{video.title}</p>
                <p className="truncate text-[11px] text-muted-foreground sm:text-xs">{video.artist}</p>
                <a href={video.videoUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-[11px] text-primary hover:underline sm:text-xs">
                  <LinkIcon className="h-3.5 w-3.5" />
                  Открыть клип
                </a>
              </div>
              <Button variant="ghost" size="icon" onClick={() => removeVideo(video.id)} className="h-7 w-7 text-muted-foreground hover:text-destructive sm:h-8 sm:w-8">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))
        ) : (
          <div className="rounded-[1rem] bg-background/34 p-5 text-center shadow-[0_10px_22px_rgba(3,7,18,0.1)] sm:rounded-[1.15rem]">
            <p className="text-sm text-foreground">У вас пока нет своих клипов</p>
            <p className="mt-2 text-[11px] text-muted-foreground sm:text-xs">Добавьте ссылку на RuTube клип, и ролик появится в общем каталоге.</p>
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div className="relative mx-auto max-w-5xl space-y-3 px-3 pb-40 pt-2.5 sm:space-y-5 sm:px-6 sm:pt-5 md:pb-32">
      <div className="pointer-events-none absolute left-0 right-0 top-0 h-60 rounded-b-[2rem] bg-gradient-to-b from-primary/14 via-indigo-900/8 to-transparent" />

      <section className="relative overflow-hidden rounded-[1.35rem] bg-card/84 p-3.5 shadow-[0_20px_48px_rgba(3,7,18,0.18)] backdrop-blur-xl sm:rounded-[1.55rem] sm:p-6">
        <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/10 blur-[90px]" />

        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="space-y-2">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-[1.1rem] bg-secondary shadow-[0_12px_26px_rgba(3,7,18,0.18)] sm:h-24 sm:w-24 sm:rounded-[1.35rem]">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-7 w-7 text-muted-foreground sm:h-9 sm:w-9" />
                )}
              </div>
            </div>

            <div className="min-w-0 space-y-2.5">
              <div>
                <h1 className="break-words text-[1.55rem] font-bold leading-tight text-foreground sm:text-3xl">{profileName}</h1>
                <p className="break-all text-[12px] text-muted-foreground sm:text-sm">{user.email}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-primary/14 px-2.5 py-1 text-[10px] font-medium text-primary sm:px-3 sm:text-[11px]">
                  {username ? `@${username.replace(/^@/, '')}` : 'Ник ещё не задан'}
                </span>
                <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[10px] text-muted-foreground sm:px-3 sm:text-[11px]">
                  {playlists.length} плейлистов
                </span>
                <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[10px] text-muted-foreground sm:px-3 sm:text-[11px]">
                  {videos.length} клипов
                </span>
              </div>

              <p className="max-w-2xl text-[13px] leading-5 text-muted-foreground sm:text-sm sm:leading-6">
                {bio || 'Добавьте пару слов о себе, настройте фото и собирайте собственные музыкальные подборки в одном месте.'}
              </p>

              {featuredPlaylist && (
                <div className="flex items-center gap-2.5 rounded-[1rem] bg-black/12 px-2.5 py-2.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)] sm:px-3 sm:py-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[0.85rem] bg-secondary">
                    {featuredPlaylist.cover ? (
                      <img src={featuredPlaylist.cover} alt={featuredPlaylist.name} className="h-full w-full object-cover" />
                    ) : (
                      <Disc3 className="h-4.5 w-4.5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-foreground sm:text-sm">{featuredPlaylist.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {featuredPlaylist.tracks.filter(isPlayableTrack).length} треков для прослушивания
                    </p>
                  </div>
                  <Button
                    variant="spotify"
                    size="sm"
                    onClick={() => handlePlayPlaylist(featuredPlaylist.id)}
                    className="h-8 rounded-full px-3 text-[11px] sm:h-9 sm:px-4 sm:text-xs"
                  >
                    Слушать
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-[220px]">
            <Button variant="outline" size="sm" onClick={() => navigate('/')} className="gap-2 text-[12px]">
              <Home className="h-4 w-4" />
              На главную
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={signOut}
              className="gap-2 border-destructive/35 text-[12px] text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
              Выйти
            </Button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {[
          { icon: Music, value: playlists.length, label: 'Плейлистов' },
          { icon: Heart, value: favorites.length, label: 'Избранных' },
          { icon: Clock, value: history.length, label: 'Прослушиваний' },
          { icon: Film, value: videos.length, label: 'Моих клипов' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-[1rem] bg-card/80 p-2.5 text-center shadow-[0_12px_24px_rgba(3,7,18,0.14)] backdrop-blur-md sm:rounded-[1.3rem] sm:p-4"
          >
            <item.icon className="mx-auto mb-1.5 h-4.5 w-4.5 text-primary sm:mb-2 sm:h-6 sm:w-6" />
            <p className="text-xl font-bold text-foreground sm:text-2xl">{item.value}</p>
            <p className="text-[10px] text-muted-foreground sm:text-xs">{item.label}</p>
          </div>
        ))}
      </section>

      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarChange}
      />

      {isMobile && (
        <section className="rounded-[1rem] bg-card/76 p-1.5 shadow-[0_12px_28px_rgba(3,7,18,0.16)] backdrop-blur-md">
          <div className="grid grid-cols-4 gap-1">
            {mobileSections.map((section) => (
              <button
                key={section.id}
                onClick={() => setMobileSection(section.id)}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-[0.85rem] px-1 py-2 text-[10px] font-medium transition-all ${
                  mobileSection === section.id
                    ? 'bg-[linear-gradient(135deg,rgba(16,185,129,0.96),rgba(14,165,165,0.88),rgba(190,24,93,0.82))] text-white shadow-[0_10px_22px_rgba(16,185,129,0.16)]'
                    : 'bg-secondary/55 text-muted-foreground'
                }`}
              >
                <section.icon className="h-4 w-4" />
                {section.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {isMobile ? (
        <div className="space-y-3">
          {mobileSection === 'stats' && statsSection}
          {mobileSection === 'playlists' && playlistsSection}
          {mobileSection === 'profile' && settingsSection}
          {mobileSection === 'clips' && clipsSection}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.08fr_0.92fr]">
          <section className="space-y-4">
            {playlistsSection}
          </section>

          <section className="space-y-4">
            {statsSection}
            {settingsSection}
            {clipsSection}
          </section>
        </div>
      )}
    </div>
  );
}
