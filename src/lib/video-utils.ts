export interface ResolvedVideoSource {
  provider: 'youtube' | 'rutube' | 'vk' | 'search';
  id: string;
  embedUrl: string;
  externalUrl: string;
}

function extractYouTubeId(value: string) {
  const normalized = value.trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(normalized)) {
    return normalized;
  }

  const prefixed = normalized.match(/^(youtube:|yt:)([a-zA-Z0-9_-]{11})$/i);
  if (prefixed) {
    return prefixed[2];
  }

  const urlMatch = normalized.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );

  return urlMatch?.[1] ?? null;
}

function extractVkVideoIds(value: string) {
  const normalized = value.trim();

  if (/^-?\d+_\d+$/.test(normalized)) {
    const [oid, id] = normalized.split('_');
    return { oid, id };
  }

  const urlMatch = normalized.match(/vk\.com\/video(-?\d+_\d+)/);
  if (urlMatch?.[1]) {
    const [oid, id] = urlMatch[1].split('_');
    return { oid, id };
  }

  return null;
}

function extractRutubeId(value: string) {
  const normalized = value.trim();

  const prefixed = normalized.match(/^(rutube:|rt:)([a-f0-9]{16,64})$/i);
  if (prefixed?.[2]) {
    return prefixed[2];
  }

  if (/^[a-f0-9]{16,64}$/i.test(normalized)) {
    return normalized;
  }

  const urlMatch = normalized.match(
    /rutube\.ru\/(?:video\/(?:private\/)?|play\/embed\/|shorts\/)([a-f0-9]{16,64})/i,
  );

  return urlMatch?.[1] ?? null;
}

export function resolveVideoSource(rawValue?: string | null): ResolvedVideoSource | null {
  if (!rawValue?.trim()) return null;

  const normalized = rawValue.trim();

  if (normalized.startsWith('search:')) {
    const query = normalized.slice('search:'.length).trim();
    if (!query) return null;

    return {
      provider: 'search',
      id: query,
      embedUrl: '',
      externalUrl: `https://rutube.ru/search/?query=${encodeURIComponent(query)}`,
    };
  }

  const rutubeId = extractRutubeId(rawValue);
  if (rutubeId) {
    return {
      provider: 'rutube',
      id: rutubeId,
      embedUrl: `https://rutube.ru/play/embed/${rutubeId}`,
      externalUrl: `https://rutube.ru/video/${rutubeId}/`,
    };
  }

  const youtubeId = extractYouTubeId(rawValue);
  if (youtubeId) {
    return {
      provider: 'youtube',
      id: youtubeId,
      embedUrl: `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1`,
      externalUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
    };
  }

  const vkIds = extractVkVideoIds(rawValue);
  if (vkIds) {
    return {
      provider: 'vk',
      id: `${vkIds.oid}_${vkIds.id}`,
      embedUrl: `https://vk.com/video_ext.php?oid=${vkIds.oid}&id=${vkIds.id}&hd=2`,
      externalUrl: `https://vk.com/video${vkIds.oid}_${vkIds.id}`,
    };
  }

  return null;
}

export function getYouTubeThumbnail(videoId: string) {
  if (videoId.startsWith('search:')) {
    return '';
  }
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

export function getVideoThumbnail(videoSource?: string | null, fallback = '') {
  const resolved = resolveVideoSource(videoSource);

  if (resolved?.provider === 'youtube') {
    return getYouTubeThumbnail(resolved.id);
  }

  return fallback;
}

export function isEmbeddableVideoSource(rawValue?: string | null) {
  const resolved = resolveVideoSource(rawValue);
  return resolved?.provider === 'youtube' || resolved?.provider === 'rutube' || resolved?.provider === 'vk';
}
