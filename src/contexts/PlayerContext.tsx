import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { Track } from '@/lib/mock-data';
import { useAuth } from '@/contexts/AuthContext';
import { addHistoryTrack } from '@/lib/user-library-store';

interface PlayerState {
  currentTrack: Track | null;
  isPlaying: boolean;
  queue: Track[];
  progress: number;
  volume: number;
  shuffle: boolean;
  repeat: 'off' | 'all' | 'one';
}

interface PlayerContextType extends PlayerState {
  play: (track: Track) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  setProgress: (p: number) => void;
  setVolume: (v: number) => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  playPlaylist: (tracks: Track[], startIndex?: number) => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrackRef = useRef<Track | null>(null);
  const loadedTrackIdRef = useRef<string | null>(null);
  const activeSourceRef = useRef<string | null>(null);
  const sourceIndexRef = useRef(0);
  const previewLoopCountRef = useRef(0);
  const previewLoopDurationRef = useRef(0);
  const trackAdvanceLockRef = useRef(false);
  const loggedHistoryTrackIdRef = useRef<string | null>(null);

  const [state, setState] = useState<PlayerState>({
    currentTrack: null,
    isPlaying: false,
    queue: [],
    progress: 0,
    volume: 70,
    shuffle: false,
    repeat: 'off',
  });
  const stateRef = useRef(state);

  const resetLoopTracking = useCallback(() => {
    previewLoopCountRef.current = 0;
    previewLoopDurationRef.current = 0;
    trackAdvanceLockRef.current = false;
  }, []);

  const getTrackSources = useCallback((track: Track | null) => {
    if (!track) return [];

    return Array.from(
      new Set([track.audioUrl, track.audioFallbackUrl].filter((value): value is string => Boolean(value))),
    );
  }, []);

  const isFallbackSourceActive = useCallback((track: Track | null) => {
    if (!track?.audioFallbackUrl || !activeSourceRef.current) return false;
    return activeSourceRef.current === track.audioFallbackUrl && track.audioFallbackUrl !== track.audioUrl;
  }, []);

  const getTargetDuration = useCallback((track: Track | null, audio?: HTMLAudioElement | null) => {
    if (!track) return 0;
    if (track.playbackMode === 'looped-preview' || isFallbackSourceActive(track)) return track.duration;
    const sourceDuration = audio?.duration;
    if (sourceDuration && Number.isFinite(sourceDuration) && sourceDuration > 0) {
      return Math.round(sourceDuration);
    }
    return track.duration;
  }, [isFallbackSourceActive]);

  const getElapsedTime = useCallback((track: Track | null, audio?: HTMLAudioElement | null) => {
    if (!track || !audio) return 0;

    if (track.playbackMode === 'looped-preview') {
      const loopDuration = previewLoopDurationRef.current || audio.duration || Math.min(track.duration, 30);
      if (loopDuration > 0) {
        previewLoopDurationRef.current = loopDuration;
      }

      const elapsed = previewLoopCountRef.current * loopDuration + audio.currentTime;
      return Math.min(elapsed, track.duration);
    }

    return Math.min(audio.currentTime, getTargetDuration(track, audio));
  }, [getTargetDuration]);

  useEffect(() => {
    currentTrackRef.current = state.currentTrack;
  }, [state.currentTrack]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!state.currentTrack) {
      loggedHistoryTrackIdRef.current = null;
      return;
    }

    if (!state.isPlaying) return;
    if (loggedHistoryTrackIdRef.current === state.currentTrack.id) return;

    addHistoryTrack(user?.id, state.currentTrack);
    loggedHistoryTrackIdRef.current = state.currentTrack.id;
  }, [state.currentTrack, state.isPlaying, user?.id]);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = 0.7;
    audioRef.current = audio;

    const loadSource = (source: string, autoplay: boolean, forceReload = false) => {
      if (forceReload || audio.getAttribute('src') !== source || activeSourceRef.current !== source) {
        resetLoopTracking();
        activeSourceRef.current = source;
        audio.pause();
        audio.setAttribute('src', source);
        audio.load();
      } else {
        activeSourceRef.current = source;
      }

      if (autoplay) {
        void audio.play().catch(() => {
          setState((s) => ({ ...s, isPlaying: false }));
        });
      } else {
        audio.pause();
      }
    };

    const advanceAfterTrackEnded = () => {
      if (trackAdvanceLockRef.current) {
        return;
      }

      trackAdvanceLockRef.current = true;

      setState((s) => {
        if (!s.currentTrack) return s;

        if (s.repeat === 'one') {
          resetLoopTracking();
          audio.currentTime = 0;
          void audio.play().catch(() => {
            setState((inner) => ({ ...inner, isPlaying: false }));
          });
          return { ...s, isPlaying: true, progress: 0 };
        }

        if (s.queue.length === 0) {
          return { ...s, isPlaying: false, progress: 100 };
        }

        if (s.shuffle && s.queue.length > 1) {
          const available = s.queue.filter((track) => track.id !== s.currentTrack?.id);
          const nextTrack = available[Math.floor(Math.random() * available.length)] ?? s.queue[0];
          return { ...s, currentTrack: nextTrack, isPlaying: true, progress: 0 };
        }

        const currentIndex = s.queue.findIndex((track) => track.id === s.currentTrack?.id);
        const nextIndex = currentIndex + 1;

        if (nextIndex < s.queue.length) {
          return { ...s, currentTrack: s.queue[nextIndex], isPlaying: true, progress: 0 };
        }

        if (s.repeat === 'all') {
          return { ...s, currentTrack: s.queue[0], isPlaying: true, progress: 0 };
        }

        return { ...s, isPlaying: false, progress: 100 };
      });
    };

    const continueLoopedPreview = () => {
      const track = currentTrackRef.current;
      if (!track || track.playbackMode !== 'looped-preview') return false;

      const loopDuration = previewLoopDurationRef.current || audio.duration;
      if (!loopDuration || !Number.isFinite(loopDuration)) return false;

      const nextElapsed = (previewLoopCountRef.current + 1) * loopDuration;
      if (nextElapsed >= track.duration - 0.5) {
        return false;
      }

      previewLoopCountRef.current += 1;
      audio.currentTime = 0;
      void audio.play().catch(() => {
        setState((inner) => ({ ...inner, isPlaying: false }));
      });
      setState((inner) => ({
        ...inner,
        isPlaying: true,
        progress: Math.min((nextElapsed / track.duration) * 100, 100),
      }));
      return true;
    };

    const syncProgress = () => {
      const activeTrack = currentTrackRef.current;
      if (activeTrack) {
        const targetDuration = getTargetDuration(activeTrack, audio);
        if (
          targetDuration &&
          Number.isFinite(targetDuration) &&
          isFallbackSourceActive(activeTrack) &&
          stateRef.current.isPlaying &&
          audio.currentTime >= targetDuration - 0.15
        ) {
          audio.pause();
          advanceAfterTrackEnded();
          return;
        }
      }

      setState((s) => {
        if (!s.currentTrack) return s;

        const targetDuration = getTargetDuration(s.currentTrack, audio);
        if (!targetDuration || !Number.isFinite(targetDuration)) {
          return s.progress === 0 ? s : { ...s, progress: 0 };
        }

        const elapsed = getElapsedTime(s.currentTrack, audio);
        const nextProgress = Math.min((elapsed / targetDuration) * 100, 100);

        if (Math.abs(nextProgress - s.progress) < 0.35) {
          return s;
        }

        return { ...s, progress: nextProgress };
      });
    };

    const handleLoadedMetadata = () => {
      if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
        previewLoopDurationRef.current = audio.duration;
      }
      syncProgress();
    };

    const handleEnded = () => {
      if (continueLoopedPreview()) {
        return;
      }

      advanceAfterTrackEnded();
    };

    const handleError = () => {
      const track = currentTrackRef.current;
      if (!track) return;

      const sources = getTrackSources(track);
      const nextSourceIndex = sourceIndexRef.current + 1;

      if (nextSourceIndex < sources.length) {
        sourceIndexRef.current = nextSourceIndex;
        loadSource(sources[nextSourceIndex], stateRef.current.isPlaying, true);
        return;
      }

      setState((s) => ({ ...s, isPlaying: false }));
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', syncProgress);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', syncProgress);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audioRef.current = null;
      activeSourceRef.current = null;
    };
  }, [getElapsedTime, getTargetDuration, getTrackSources, isFallbackSourceActive, resetLoopTracking]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = state.volume / 100;
  }, [state.volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const track = state.currentTrack;
    if (!track) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      loadedTrackIdRef.current = null;
      activeSourceRef.current = null;
      sourceIndexRef.current = 0;
      resetLoopTracking();
      return;
    }

    const sources = getTrackSources(track);
    const trackChanged = loadedTrackIdRef.current !== track.id;

    if (trackChanged) {
      resetLoopTracking();
      loadedTrackIdRef.current = track.id;
      sourceIndexRef.current = 0;
      activeSourceRef.current = null;
    }

    if (sources.length === 0) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      activeSourceRef.current = null;

      if (state.isPlaying) {
        setState((s) => ({ ...s, isPlaying: false }));
      }

      return;
    }

    const nextSourceIndex = Math.min(sourceIndexRef.current, sources.length - 1);
    const source = sources[nextSourceIndex];
    sourceIndexRef.current = nextSourceIndex;

    if (trackChanged || audio.getAttribute('src') !== source || activeSourceRef.current !== source) {
      resetLoopTracking();
      activeSourceRef.current = source;
      audio.pause();
      audio.setAttribute('src', source);
      audio.load();
    }

    if (state.isPlaying) {
      void audio.play().catch(() => {
        setState((s) => ({ ...s, isPlaying: false }));
      });
    } else {
      audio.pause();
    }
  }, [getTrackSources, state.currentTrack, state.isPlaying, resetLoopTracking]);

  const play = useCallback((track: Track) => {
    setState((s) => {
      const queue = s.queue.some((queuedTrack) => queuedTrack.id === track.id) ? s.queue : [track];
      return { ...s, currentTrack: track, queue, isPlaying: true, progress: 0 };
    });
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setState((s) => ({ ...s, isPlaying: false }));
  }, []);

  const resume = useCallback(() => {
    const audio = audioRef.current;
    const track = currentTrackRef.current;
    if (audio && track) {
      const elapsed = getElapsedTime(track, audio);
      if (elapsed >= getTargetDuration(track, audio)) {
        resetLoopTracking();
        audio.currentTime = 0;
      }
    }

    setState((s) => ({ ...s, isPlaying: true }));
  }, [getElapsedTime, getTargetDuration, resetLoopTracking]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }

    loadedTrackIdRef.current = null;
    activeSourceRef.current = null;
    sourceIndexRef.current = 0;
    resetLoopTracking();
    setState((s) => ({
      ...s,
      currentTrack: null,
      queue: [],
      isPlaying: false,
      progress: 0,
    }));
  }, [resetLoopTracking]);

  const next = useCallback(() => {
    setState((s) => {
      if (s.queue.length === 0) return s;

      if (s.shuffle && s.queue.length > 1) {
        const available = s.queue.filter((track) => track.id !== s.currentTrack?.id);
        const nextTrack = available[Math.floor(Math.random() * available.length)] ?? s.queue[0];
        return { ...s, currentTrack: nextTrack, isPlaying: true, progress: 0 };
      }

      if (!s.currentTrack) {
        return { ...s, currentTrack: s.queue[0], isPlaying: true, progress: 0 };
      }

      const idx = s.queue.findIndex((track) => track.id === s.currentTrack.id);
      const nextIdx = idx < 0 ? 0 : (idx + 1) % s.queue.length;
      return { ...s, currentTrack: s.queue[nextIdx], isPlaying: true, progress: 0 };
    });
  }, []);

  const previous = useCallback(() => {
    const audio = audioRef.current;
    const track = currentTrackRef.current;

    if (audio && track && getElapsedTime(track, audio) > 3) {
      resetLoopTracking();
      audio.currentTime = 0;
      setState((s) => ({ ...s, progress: 0 }));
      return;
    }

    setState((s) => {
      if (s.queue.length === 0) return s;
      if (!s.currentTrack) {
        return { ...s, currentTrack: s.queue[0], isPlaying: true, progress: 0 };
      }

      const idx = s.queue.findIndex((trackItem) => trackItem.id === s.currentTrack?.id);
      const prevIdx = idx <= 0 ? s.queue.length - 1 : idx - 1;
      return { ...s, currentTrack: s.queue[prevIdx], isPlaying: true, progress: 0 };
    });
  }, [getElapsedTime, resetLoopTracking]);

  const setProgress = useCallback((p: number) => {
    const audio = audioRef.current;
    const track = currentTrackRef.current;
    if (audio && track) {
      const targetDuration = getTargetDuration(track, audio);
      if (track.playbackMode === 'looped-preview') {
        const loopDuration = previewLoopDurationRef.current || audio.duration || Math.min(track.duration, 30);
        const targetElapsed = (p / 100) * targetDuration;

        if (loopDuration > 0) {
          previewLoopDurationRef.current = loopDuration;
          previewLoopCountRef.current = Math.floor(targetElapsed / loopDuration);
          audio.currentTime = targetElapsed % loopDuration;
        }
      } else if (Number.isFinite(audio.duration) && audio.duration > 0) {
        const seekDuration = isFallbackSourceActive(track) ? Math.min(audio.duration, targetDuration) : audio.duration;
        audio.currentTime = (p / 100) * seekDuration;
      }
    }

    setState((s) => ({ ...s, progress: p }));
  }, [getTargetDuration, isFallbackSourceActive]);

  const setVolume = useCallback((v: number) => {
    const nextVolume = Math.max(0, Math.min(v, 100));
    if (audioRef.current) {
      audioRef.current.volume = nextVolume / 100;
    }

    setState((s) => ({ ...s, volume: nextVolume }));
  }, []);

  const toggleShuffle = useCallback(() => setState((s) => ({ ...s, shuffle: !s.shuffle })), []);

  const toggleRepeat = useCallback(() => {
    setState((s) => ({
      ...s,
      repeat: s.repeat === 'off' ? 'all' : s.repeat === 'all' ? 'one' : 'off',
    }));
  }, []);

  const playPlaylist = useCallback((tracks: Track[], startIndex = 0) => {
    if (tracks.length === 0) return;

    const nextIndex = Math.min(Math.max(startIndex, 0), tracks.length - 1);
    setState((s) => ({
      ...s,
      queue: tracks,
      currentTrack: tracks[nextIndex],
      isPlaying: true,
      progress: 0,
    }));
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        ...state,
        play,
        pause,
        resume,
        stop,
        next,
        previous,
        setProgress,
        setVolume,
        toggleShuffle,
        toggleRepeat,
        playPlaylist,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
