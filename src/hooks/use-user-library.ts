import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Track } from '@/lib/mock-data';
import {
  USER_LIBRARY_UPDATED_EVENT,
  addHistoryTrack,
  addTrackToLocalPlaylist,
  createLocalPlaylist,
  readUserLibraryState,
  removeLocalPlaylist,
  toggleFavoriteTrack,
  type UserLibraryHistoryEntry,
  type UserLibraryPlaylist,
} from '@/lib/user-library-store';

export function useUserLibrary(userId?: string) {
  const [state, setState] = useState(() => readUserLibraryState(userId));

  const refresh = useCallback(() => {
    setState(readUserLibraryState(userId));
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const handleStorage = () => refresh();
    const handleLibraryUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<{ userId?: string }>;
      if (!customEvent.detail?.userId || customEvent.detail.userId === (userId || 'guest')) {
        refresh();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(USER_LIBRARY_UPDATED_EVENT, handleLibraryUpdate);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(USER_LIBRARY_UPDATED_EVENT, handleLibraryUpdate);
    };
  }, [refresh, userId]);

  const favoriteIds = useMemo(() => new Set(state.favorites.map((track) => track.id)), [state.favorites]);

  const isFavorite = useCallback((trackId: string) => favoriteIds.has(trackId), [favoriteIds]);

  const toggleFavorite = useCallback((track: Track) => {
    const nextState = toggleFavoriteTrack(userId, track);
    setState(nextState);
    return !nextState.favorites.find((item) => item.id === track.id);
  }, [userId]);

  const addHistory = useCallback((track: Track) => {
    const nextState = addHistoryTrack(userId, track);
    setState(nextState);
  }, [userId]);

  const createPlaylist = useCallback((name: string, track?: Track, description?: string) => {
    const playlist = createLocalPlaylist(userId, name, track, description);
    refresh();
    return playlist;
  }, [refresh, userId]);

  const addTrackToPlaylist = useCallback((playlistId: string, track: Track) => {
    const playlist = addTrackToLocalPlaylist(userId, playlistId, track);
    refresh();
    return playlist;
  }, [refresh, userId]);

  const deletePlaylist = useCallback((playlistId: string) => {
    const nextState = removeLocalPlaylist(userId, playlistId);
    setState(nextState);
  }, [userId]);

  return {
    favorites: state.favorites,
    history: state.history as UserLibraryHistoryEntry[],
    playlists: state.playlists as UserLibraryPlaylist[],
    favoriteIds,
    isFavorite,
    toggleFavorite,
    addHistory,
    createPlaylist,
    addTrackToPlaylist,
    deletePlaylist,
    refresh,
  };
}
