import type { Track } from '@/lib/mock-data';

export interface UserLibraryHistoryEntry {
  id: string;
  listenedAt: string;
  track: Track;
}

export interface UserLibraryPlaylist {
  id: string;
  name: string;
  description: string;
  cover: string;
  createdAt: string;
  updatedAt: string;
  tracks: Track[];
}

export interface UserLibraryState {
  favorites: Track[];
  history: UserLibraryHistoryEntry[];
  playlists: UserLibraryPlaylist[];
}

export const USER_LIBRARY_UPDATED_EVENT = 'melodix:user-library-updated';

const MAX_HISTORY_ITEMS = 40;

function getStorageKey(userId?: string) {
  return `melodix:user-library:${userId || 'guest'}`;
}

function emptyState(): UserLibraryState {
  return {
    favorites: [],
    history: [],
    playlists: [],
  };
}

function sanitizeTrack(track: Track): Track {
  return {
    id: String(track.id),
    title: track.title || 'Без названия',
    artist: track.artist || 'Неизвестный артист',
    artistId: track.artistId,
    album: track.album || '',
    cover: track.cover || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300',
    duration: Number(track.duration || 0),
    genre: track.genre || '',
    audioUrl: track.audioUrl,
    audioFallbackUrl: track.audioFallbackUrl,
    vkVideoId: track.vkVideoId,
    playbackMode: track.playbackMode,
  };
}

function sanitizePlaylist(playlist: Partial<UserLibraryPlaylist>): UserLibraryPlaylist {
  return {
    id: String(playlist.id || `local-playlist-${Date.now()}`),
    name: String(playlist.name || 'Мой плейлист'),
    description: String(playlist.description || 'Пользовательская подборка'),
    cover: String(playlist.cover || ''),
    createdAt: String(playlist.createdAt || new Date().toISOString()),
    updatedAt: String(playlist.updatedAt || new Date().toISOString()),
    tracks: Array.isArray(playlist.tracks) ? playlist.tracks.map(sanitizeTrack) : [],
  };
}

function sanitizeHistoryEntry(entry: Partial<UserLibraryHistoryEntry>): UserLibraryHistoryEntry | null {
  if (!entry.track) return null;

  return {
    id: String(entry.id || `history-${Date.now()}`),
    listenedAt: String(entry.listenedAt || new Date().toISOString()),
    track: sanitizeTrack(entry.track),
  };
}

function dispatchLibraryUpdate(userId?: string) {
  if (typeof window === 'undefined') return;

  window.dispatchEvent(
    new CustomEvent(USER_LIBRARY_UPDATED_EVENT, {
      detail: { userId: userId || 'guest' },
    }),
  );
}

export function readUserLibraryState(userId?: string): UserLibraryState {
  if (typeof window === 'undefined') return emptyState();

  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return emptyState();

    const parsed = JSON.parse(raw) as Partial<UserLibraryState>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites.map(sanitizeTrack) : [],
      history: Array.isArray(parsed.history)
        ? parsed.history
            .map((entry) => sanitizeHistoryEntry(entry as Partial<UserLibraryHistoryEntry>))
            .filter((entry): entry is UserLibraryHistoryEntry => Boolean(entry))
        : [],
      playlists: Array.isArray(parsed.playlists) ? parsed.playlists.map(sanitizePlaylist) : [],
    };
  } catch {
    return emptyState();
  }
}

export function writeUserLibraryState(userId: string | undefined, nextState: UserLibraryState) {
  if (typeof window === 'undefined') return nextState;

  const sanitized: UserLibraryState = {
    favorites: nextState.favorites.map(sanitizeTrack),
    history: nextState.history
      .map((entry) => sanitizeHistoryEntry(entry))
      .filter((entry): entry is UserLibraryHistoryEntry => Boolean(entry)),
    playlists: nextState.playlists.map(sanitizePlaylist),
  };

  window.localStorage.setItem(getStorageKey(userId), JSON.stringify(sanitized));
  dispatchLibraryUpdate(userId);
  return sanitized;
}

export function toggleFavoriteTrack(userId: string | undefined, track: Track) {
  const state = readUserLibraryState(userId);
  const normalizedTrack = sanitizeTrack(track);
  const exists = state.favorites.some((item) => item.id === normalizedTrack.id);
  const favorites = exists
    ? state.favorites.filter((item) => item.id !== normalizedTrack.id)
    : [normalizedTrack, ...state.favorites.filter((item) => item.id !== normalizedTrack.id)];

  return writeUserLibraryState(userId, {
    ...state,
    favorites,
  });
}

export function addHistoryTrack(userId: string | undefined, track: Track) {
  const state = readUserLibraryState(userId);
  const normalizedTrack = sanitizeTrack(track);
  const nextEntry: UserLibraryHistoryEntry = {
    id: `history-${normalizedTrack.id}-${Date.now()}`,
    listenedAt: new Date().toISOString(),
    track: normalizedTrack,
  };

  const history = [
    nextEntry,
    ...state.history.filter((entry) => entry.track.id !== normalizedTrack.id),
  ].slice(0, MAX_HISTORY_ITEMS);

  return writeUserLibraryState(userId, {
    ...state,
    history,
  });
}

export function createLocalPlaylist(
  userId: string | undefined,
  name: string,
  track?: Track,
  description?: string,
) {
  const state = readUserLibraryState(userId);
  const normalizedTrack = track ? sanitizeTrack(track) : undefined;
  const now = new Date().toISOString();

  const playlist: UserLibraryPlaylist = {
    id: `local-playlist-${Date.now()}`,
    name: name.trim(),
    description: description?.trim() || 'Пользовательская подборка',
    cover: normalizedTrack?.cover || '',
    createdAt: now,
    updatedAt: now,
    tracks: normalizedTrack ? [normalizedTrack] : [],
  };

  writeUserLibraryState(userId, {
    ...state,
    playlists: [playlist, ...state.playlists],
  });

  return playlist;
}

export function addTrackToLocalPlaylist(userId: string | undefined, playlistId: string, track: Track) {
  const state = readUserLibraryState(userId);
  const normalizedTrack = sanitizeTrack(track);
  let changedPlaylist: UserLibraryPlaylist | null = null;

  const playlists = state.playlists.map((playlist) => {
    if (playlist.id !== playlistId) return playlist;

    const alreadyExists = playlist.tracks.some((item) => item.id === normalizedTrack.id);
    if (alreadyExists) {
      changedPlaylist = playlist;
      return {
        ...playlist,
        updatedAt: new Date().toISOString(),
      };
    }

    changedPlaylist = {
      ...playlist,
      cover: playlist.cover || normalizedTrack.cover,
      updatedAt: new Date().toISOString(),
      tracks: [...playlist.tracks, normalizedTrack],
    };
    return changedPlaylist;
  });

  writeUserLibraryState(userId, {
    ...state,
    playlists,
  });

  return changedPlaylist;
}

export function removeLocalPlaylist(userId: string | undefined, playlistId: string) {
  const state = readUserLibraryState(userId);
  return writeUserLibraryState(userId, {
    ...state,
    playlists: state.playlists.filter((playlist) => playlist.id !== playlistId),
  });
}
