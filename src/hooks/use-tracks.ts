import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { CURATED_REAL_TRACKS, FEATURED_ARTISTS, FEATURED_YOUTUBE_CLIPS, type CuratedTrackSeed } from '@/lib/demo-media';
import { getVideoThumbnail, resolveVideoSource } from '@/lib/video-utils';
import { useUserVideos } from './use-user-videos';

type PlaybackMode = 'full' | 'looped-preview';

export interface DbTrack {
  id: string;
  title: string;
  artist_id: string;
  album_id: string | null;
  cover_url: string | null;
  duration: number;
  genre: string | null;
  audio_url: string | null;
  audio_fallback_url?: string | null;
  vk_video_id: string | null;
  play_count: number;
  artist_name: string;
  album_title: string | null;
  playback_mode?: PlaybackMode;
}

export interface DbArtist {
  id: string;
  name: string;
  bio: string | null;
  avatar_url: string | null;
  genre: string | null;
}

const FEATURED_ARTIST_IDS = new Set(FEATURED_ARTISTS.map((artist) => artist.id));
const FEATURED_ARTIST_NAMES = new Set(FEATURED_ARTISTS.map((artist) => artist.name.toLowerCase()));
const CURATED_TRACK_KEYS = new Set(
  CURATED_REAL_TRACKS
    .filter((track) => track.artistId)
    .map((track) => `${track.artistId}::${track.title.toLowerCase()}`),
);
const CURATED_CLIP_KEYS = new Set(
  FEATURED_YOUTUBE_CLIPS.map((clip) => `${clip.artistId}::${clip.title.toLowerCase()}`),
);

function uniqueBy<T>(items: T[], getKey: (item: T) => string) {
  return Array.from(new Map(items.map((item) => [getKey(item), item])).values());
}

function uniqueTracks(items: DbTrack[]) {
  return uniqueBy(items, (track) => `${track.artist_name.toLowerCase()}::${track.title.toLowerCase()}`);
}

function buildTrackKey(track: { title: string; artist_id?: string | null; artist_name?: string | null }) {
  const title = track.title.toLowerCase();
  if (track.artist_id) {
    return `${track.artist_id}::${title}`;
  }
  return `${(track.artist_name || '').toLowerCase()}::${title}`;
}

function normalizeRelation<T>(value: T | T[] | null | undefined) {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function normalizeDuration(seconds?: number | null, fallback = 220) {
  const base = Math.round(seconds || fallback);
  return Math.max(195, Math.min(Math.max(base, fallback), 255));
}

function upscaleArtwork(url?: string | null) {
  if (!url) return null;
  return url.replace(/\/(\d+x\d+)(bb)?\./, '/800x800bb.');
}

function getCoverFromVideoId(videoId?: string, fallback?: string | null) {
  return getVideoThumbnail(videoId, fallback ?? '');
}

function isRutubeCatalogVideoSource(videoId?: string | null) {
  const source = resolveVideoSource(videoId);
  return source?.provider === 'rutube' || source?.provider === 'search';
}

function createFallbackTrack(seed: CuratedTrackSeed, index: number): DbTrack {
  return {
    id: seed.id,
    title: seed.title,
    artist_id: seed.artistId,
    album_id: null,
    cover_url: getCoverFromVideoId(seed.youtubeId, seed.fallbackCover),
    duration: normalizeDuration(seed.fallbackDuration, seed.fallbackDuration),
    genre: seed.genre,
    audio_url: seed.fallbackAudioUrl,
    audio_fallback_url: seed.fallbackAudioUrl,
    vk_video_id: seed.youtubeId || null,
    play_count: 1000 - index,
    artist_name: seed.artist,
    album_title: seed.album,
    playback_mode: 'full',
  };
}

const CURATED_FALLBACK_TRACKS = CURATED_REAL_TRACKS.map(createFallbackTrack);
const CURATED_TRACK_CACHE_KEY = 'melodix-curated-preview-cache-v2';

let curatedTracksPromise: Promise<DbTrack[]> | null = null;

const FEATURED_CLIP_TRACKS: DbTrack[] = FEATURED_YOUTUBE_CLIPS.map((clip, index) => ({
  id: clip.id,
  title: clip.title,
  artist_id: clip.artistId,
  album_id: null,
  cover_url: clip.coverUrl || getCoverFromVideoId(clip.youtubeId, null),
  duration: 0,
  genre: clip.genre,
  audio_url: null,
  audio_fallback_url: null,
  vk_video_id: clip.youtubeId,
  play_count: 500 - index,
  artist_name: clip.artist,
  album_title: 'Коллекция клипов',
}));

const CATALOG_FEATURED_CLIP_TRACKS = FEATURED_CLIP_TRACKS.filter(
  (clip) => isRutubeCatalogVideoSource(clip.vk_video_id),
);

function buildCuratedArtists(): DbArtist[] {
  return FEATURED_ARTISTS.map((artist) => ({
    id: artist.id,
    name: artist.name,
    bio: artist.bio,
    avatar_url: artist.avatarUrl,
    genre: artist.genre,
  }));
}

const CURATED_ARTISTS = buildCuratedArtists();

function isFeaturedArtist(artistId?: string | null, artistName?: string | null) {
  if (artistId && FEATURED_ARTIST_IDS.has(artistId)) return true;
  if (artistName && FEATURED_ARTIST_NAMES.has(artistName.toLowerCase())) return true;
  return false;
}

function filterTracksByArtistId(tracks: DbTrack[], artistId?: string) {
  if (!artistId) return tracks;
  return tracks.filter((track) => track.artist_id === artistId);
}

function isCuratedTrackTitle(track: DbTrack) {
  if (!track.artist_id || !FEATURED_ARTIST_IDS.has(track.artist_id)) return true;
  return CURATED_TRACK_KEYS.has(`${track.artist_id}::${track.title.toLowerCase()}`);
}

function isCuratedClipTitle(track: DbTrack) {
  if (!track.artist_id || !FEATURED_ARTIST_IDS.has(track.artist_id)) return true;
  return CURATED_CLIP_KEYS.has(`${track.artist_id}::${track.title.toLowerCase()}`);
}

function hasResolvedArtistPreviews(tracks: DbTrack[]) {
  return tracks.some((track) => track.artist_id && track.playback_mode === 'looped-preview' && Boolean(track.audio_url));
}

function readCachedCuratedTracks() {
  if (typeof window === 'undefined') return null;

  try {
    const cached = window.localStorage.getItem(CURATED_TRACK_CACHE_KEY);
    if (!cached) return null;

    const parsed = JSON.parse(cached);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;

    const cachedById = new Map<string, DbTrack>(
      (parsed as DbTrack[])
        .filter((track): track is DbTrack => Boolean(track?.id))
        .map((track) => [track.id, track]),
    );

    if (cachedById.size < CURATED_FALLBACK_TRACKS.length) {
      window.localStorage.removeItem(CURATED_TRACK_CACHE_KEY);
      return null;
    }

    const restoredTracks = CURATED_FALLBACK_TRACKS.map((fallbackTrack) => {
      const cachedTrack = cachedById.get(fallbackTrack.id);
      if (!cachedTrack) return fallbackTrack;

      return {
        ...fallbackTrack,
        ...cachedTrack,
        title: fallbackTrack.title,
        artist_id: fallbackTrack.artist_id,
        artist_name: fallbackTrack.artist_name,
        album_title: cachedTrack.album_title || fallbackTrack.album_title,
        cover_url: cachedTrack.cover_url || fallbackTrack.cover_url,
        duration: normalizeDuration(cachedTrack.duration, fallbackTrack.duration),
        genre: cachedTrack.genre || fallbackTrack.genre,
        audio_url: cachedTrack.audio_url || fallbackTrack.audio_url,
        audio_fallback_url: fallbackTrack.audio_fallback_url,
        vk_video_id: cachedTrack.vk_video_id || fallbackTrack.vk_video_id,
        playback_mode: cachedTrack.playback_mode || fallbackTrack.playback_mode,
      };
    });

    if (!hasResolvedArtistPreviews(restoredTracks)) {
      window.localStorage.removeItem(CURATED_TRACK_CACHE_KEY);
      return null;
    }

    return restoredTracks;
  } catch {
    return null;
  }
}

function writeCachedCuratedTracks(tracks: DbTrack[]) {
  if (typeof window === 'undefined') return;

  try {
    if (!hasResolvedArtistPreviews(tracks)) {
      return;
    }

    window.localStorage.setItem(CURATED_TRACK_CACHE_KEY, JSON.stringify(tracks));
  } catch {
    // Ignore storage errors and keep the in-memory catalog working.
  }
}

async function fetchCuratedTrack(seed: CuratedTrackSeed, index: number): Promise<DbTrack> {
  try {
    if (!seed.artistId) {
      return createFallbackTrack(seed, index);
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? globalThis.setTimeout(() => controller.abort(), 4500) : null;

    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(seed.searchTerm)}&entity=song&limit=8`,
      controller ? { signal: controller.signal } : undefined,
    );

    if (timeoutId !== null) {
      globalThis.clearTimeout(timeoutId);
    }

    if (!response.ok) {
      throw new Error('iTunes search failed');
    }

    const payload = await response.json();
    const normalizedArtist = seed.artist.toLowerCase();
    const normalizedTitle = seed.title.toLowerCase();
    const result = (payload.results || []).find((item: any) => {
      const artistName = String(item.artistName || '').toLowerCase();
      const trackName = String(item.trackName || '').toLowerCase();

      return artistName.includes(normalizedArtist) && trackName.includes(normalizedTitle);
    }) ?? (payload.results || []).find((item: any) => {
      const artistName = String(item.artistName || '').toLowerCase();
      return artistName.includes(normalizedArtist);
    }) ?? payload.results?.[0];

    if (!result?.previewUrl) {
      return createFallbackTrack(seed, index);
    }

    return {
      id: seed.id,
      title: seed.title,
      artist_id: seed.artistId,
      album_id: null,
      cover_url: upscaleArtwork(result.artworkUrl100) || getCoverFromVideoId(seed.youtubeId, seed.fallbackCover),
      duration: normalizeDuration(Math.round((result.trackTimeMillis || seed.fallbackDuration * 1000) / 1000), seed.fallbackDuration),
      genre: result.primaryGenreName || seed.genre,
      audio_url: result.previewUrl,
      audio_fallback_url: seed.fallbackAudioUrl,
      vk_video_id: seed.youtubeId || null,
      play_count: 1000 - index,
      artist_name: seed.artist,
      album_title: seed.album,
      playback_mode: 'looped-preview',
    };
  } catch {
    return createFallbackTrack(seed, index);
  }
}

async function loadCuratedTracks() {
  const cachedTracks = readCachedCuratedTracks();
  if (cachedTracks?.length) {
    return cachedTracks;
  }

  if (!curatedTracksPromise) {
    curatedTracksPromise = Promise.all(
      CURATED_REAL_TRACKS.map((track, index) => fetchCuratedTrack(track, index)),
    )
      .then((tracks) => {
        const resolvedTracks = uniqueTracks(tracks);
        writeCachedCuratedTracks(resolvedTracks);
        return resolvedTracks;
      })
      .catch(() => CURATED_FALLBACK_TRACKS);
  }

  return curatedTracksPromise;
}

function normalizeTrackRow(track: any, index: number, fallback: DbTrack[], fallbackByKey: Map<string, DbTrack>): DbTrack {
  const artist = normalizeRelation(track.artists);
  const album = normalizeRelation(track.albums);
  const lookupArtistName = artist?.name || track.artist_name || 'Unknown';
  const lookupArtistId = track.artist_id || '';
  const fallbackKey = buildTrackKey({
    title: track.title,
    artist_id: lookupArtistId,
    artist_name: lookupArtistName,
  });
  const fallbackTrack = fallbackByKey.get(fallbackKey) ?? fallback[index % fallback.length];
  const resolvedArtistName = artist?.name || track.artist_name || fallbackTrack.artist_name || 'Unknown';
  const resolvedArtistId = track.artist_id || fallbackTrack.artist_id || '';
  const resolvedAudioFallback = track.audio_fallback_url || fallbackTrack.audio_fallback_url || fallbackTrack.audio_url;
  const resolvedAudio = track.audio_url || fallbackTrack.audio_url || resolvedAudioFallback;
  const resolvedVideo = track.vk_video_id || fallbackTrack.vk_video_id;

  return {
    ...track,
    artist_id: resolvedArtistId,
    cover_url: track.cover_url || fallbackTrack.cover_url,
    duration: normalizeDuration(track.duration, fallbackTrack.duration),
    genre: track.genre || fallbackTrack.genre,
    audio_url: resolvedAudio,
    audio_fallback_url: resolvedAudioFallback,
    vk_video_id: resolvedVideo,
    artist_name: resolvedArtistName,
    album_title: album?.title || track.album_title || fallbackTrack.album_title || null,
    playback_mode: track.audio_url ? 'full' : fallbackTrack.playback_mode,
  };
}

async function fetchTracksFromSupabase(filter?: { artistId?: string; onlyVideo?: boolean }) {
  const fallbackCatalog = await loadCuratedTracks();

  let query = supabase
    .from('tracks')
    .select('*, artists(name), albums(title)')
    .order('play_count', { ascending: false });

  if (filter?.artistId) {
    query = query.eq('artist_id', filter.artistId);
  }

  if (filter?.onlyVideo) {
    query = query.not('vk_video_id', 'is', null);
  }

  const { data, error } = await query;
  if (error || !data?.length) {
    if (filter?.onlyVideo) return CATALOG_FEATURED_CLIP_TRACKS;
    return filterTracksByArtistId(fallbackCatalog, filter?.artistId);
  }

  const fallbackByKey = new Map(fallbackCatalog.map((track) => [buildTrackKey(track), track]));
  const normalized = (data || []).map((track, index) => normalizeTrackRow(track, index, fallbackCatalog, fallbackByKey));
  const trustedSupabaseTracks = normalized
    .filter((track) => isFeaturedArtist(track.artist_id, track.artist_name))
    .filter((track) => (filter?.onlyVideo ? isCuratedClipTitle(track) : isCuratedTrackTitle(track)));

  if (filter?.onlyVideo) {
    return uniqueTracks([
      ...CATALOG_FEATURED_CLIP_TRACKS,
      ...trustedSupabaseTracks.filter((track) => isRutubeCatalogVideoSource(track.vk_video_id)),
    ]);
  }

  const mergedCatalog = uniqueTracks([...fallbackCatalog, ...trustedSupabaseTracks]);
  return filterTracksByArtistId(mergedCatalog, filter?.artistId);
}

export function useTracks() {
  return useQuery({
    queryKey: ['tracks'],
    placeholderData: CURATED_FALLBACK_TRACKS,
    queryFn: async (): Promise<DbTrack[]> => {
      const tracks = await fetchTracksFromSupabase();
      return tracks.length > 0 ? tracks : loadCuratedTracks();
    },
  });
}

export function useArtists() {
  return useQuery({
    queryKey: ['artists'],
    queryFn: async () => CURATED_ARTISTS,
  });
}

export function useArtistById(artistId?: string) {
  return useQuery({
    queryKey: ['artist', artistId],
    enabled: Boolean(artistId),
    queryFn: async () => CURATED_ARTISTS.find((artist) => artist.id === artistId) ?? null,
  });
}

export function useTracksByArtist(artistId?: string) {
  return useQuery({
    queryKey: ['artist-tracks', artistId],
    enabled: Boolean(artistId),
    placeholderData: filterTracksByArtistId(CURATED_FALLBACK_TRACKS, artistId),
    queryFn: async (): Promise<DbTrack[]> => {
      const tracks = await fetchTracksFromSupabase({ artistId });
      if (tracks.length > 0) return tracks;
      const fallbackCatalog = await loadCuratedTracks();
      return filterTracksByArtistId(fallbackCatalog, artistId);
    },
  });
}

export function useVideoClips() {
  const { user } = useAuth();
  const { clipTracks: userClipTracks } = useUserVideos(user?.id);

  const query = useQuery({
    queryKey: ['video-clips'],
    queryFn: async (): Promise<DbTrack[]> => {
      const tracks = await fetchTracksFromSupabase({ onlyVideo: true });
      return tracks.filter((track) => isRutubeCatalogVideoSource(track.vk_video_id));
    },
  });

  const data = useMemo(
    () => uniqueTracks([...(query.data || []), ...CATALOG_FEATURED_CLIP_TRACKS, ...userClipTracks]),
    [query.data, userClipTracks],
  );

  return {
    ...query,
    data,
  };
}

export function toPlayerTrack(t: DbTrack) {
  return {
    id: t.id,
    title: t.title,
    artist: t.artist_name,
    artistId: t.artist_id || undefined,
    album: t.album_title || '',
    cover: t.cover_url || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300',
    duration: t.duration,
    genre: t.genre || '',
    audioUrl: t.audio_url || undefined,
    audioFallbackUrl: t.audio_fallback_url || undefined,
    vkVideoId: t.vk_video_id || undefined,
    playbackMode: t.playback_mode || 'full',
  };
}
