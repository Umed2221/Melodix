import { useCallback, useEffect, useMemo, useState } from 'react';
import { getVideoThumbnail, resolveVideoSource } from '@/lib/video-utils';
import type { DbTrack } from './use-tracks';

export interface UserVideoInput {
  title: string;
  artist: string;
  videoUrl: string;
}

export interface UserVideoRecord extends UserVideoInput {
  id: string;
  videoId: string;
  provider: 'youtube' | 'rutube';
  coverUrl: string;
  createdAt: string;
}

const DEFAULT_USER_VIDEO_COVER =
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80';

function getStorageKey(userId?: string) {
  return `melodix:user-videos:${userId || 'guest'}`;
}

function normalizeStoredVideo(raw: any): UserVideoRecord | null {
  const videoUrl = String(raw?.videoUrl || raw?.youtubeUrl || '').trim();
  const sourceValue = String(raw?.videoId || raw?.youtubeId || videoUrl).trim();
  const resolved = resolveVideoSource(sourceValue || videoUrl);

  if (!resolved || resolved.provider !== 'rutube') {
    return null;
  }

  return {
    id: String(raw?.id || `user-video-${Date.now()}`),
    title: String(raw?.title || '').trim(),
    artist: String(raw?.artist || 'Без автора').trim(),
    videoUrl: videoUrl || sourceValue,
    videoId: resolved.id,
    provider: resolved.provider,
    coverUrl: String(raw?.coverUrl || getVideoThumbnail(videoUrl || sourceValue, DEFAULT_USER_VIDEO_COVER)).trim() || DEFAULT_USER_VIDEO_COVER,
    createdAt: String(raw?.createdAt || new Date().toISOString()),
  };
}

function readVideos(userId?: string) {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((video) => normalizeStoredVideo(video))
      .filter((video): video is UserVideoRecord => Boolean(video));
  } catch {
    return [];
  }
}

export function convertUserVideoToTrack(video: UserVideoRecord): DbTrack {
  return {
    id: video.id,
    title: video.title,
    artist_id: `user-video-${video.id}`,
    album_id: null,
    cover_url: video.coverUrl,
    duration: 0,
    genre: 'Клипы',
    audio_url: null,
    vk_video_id: video.videoUrl,
    play_count: 0,
    artist_name: video.artist,
    album_title: 'Пользовательский клип',
  };
}

export function useUserVideos(userId?: string) {
  const [videos, setVideos] = useState<UserVideoRecord[]>([]);

  useEffect(() => {
    setVideos(readVideos(userId));
  }, [userId]);

  const persist = useCallback((next: UserVideoRecord[]) => {
    setVideos(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(getStorageKey(userId), JSON.stringify(next));
    }
  }, [userId]);

  const addVideo = useCallback((input: UserVideoInput) => {
    const resolved = resolveVideoSource(input.videoUrl);
    if (!resolved || resolved.provider !== 'rutube') {
      throw new Error('Нужна корректная ссылка на RuTube клип');
    }

    const nextVideo: UserVideoRecord = {
      id: `user-video-${Date.now()}`,
      title: input.title.trim(),
      artist: input.artist.trim() || 'Без автора',
      videoUrl: input.videoUrl.trim(),
      videoId: resolved.id,
      provider: resolved.provider,
      coverUrl: getVideoThumbnail(input.videoUrl, DEFAULT_USER_VIDEO_COVER),
      createdAt: new Date().toISOString(),
    };

    persist([nextVideo, ...videos]);
    return nextVideo;
  }, [persist, videos]);

  const removeVideo = useCallback((videoId: string) => {
    persist(videos.filter((video) => video.id !== videoId));
  }, [persist, videos]);

  const clipTracks = useMemo(() => videos.map(convertUserVideoToTrack), [videos]);

  return {
    videos,
    clipTracks,
    addVideo,
    removeVideo,
  };
}
