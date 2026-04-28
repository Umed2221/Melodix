export interface Track {
  id: string;
  title: string;
  artist: string;
  artistId?: string;
  album: string;
  cover: string;
  duration: number; // seconds
  genre: string;
  audioUrl?: string;
  audioFallbackUrl?: string;
  vkVideoId?: string;
  playbackMode?: 'full' | 'looped-preview';
}

export interface Playlist {
  id: string;
  name: string;
  cover: string;
  description: string;
  tracks: Track[];
}

export const GENRES = ['Поп', 'Рок', 'Хип-хоп', 'Электроника', 'R&B', 'Джаз', 'Классика', 'Инди'];

export const MOODS = [
  { name: 'Энергия', emoji: '⚡', color: 'from-amber-800 via-orange-700 to-rose-800' },
  { name: 'Расслабление', emoji: '🌊', color: 'from-slate-800 via-cyan-900 to-sky-800' },
  { name: 'Радость', emoji: '☀️', color: 'from-amber-700 via-orange-700 to-red-800' },
  { name: 'Грусть', emoji: '🌧️', color: 'from-slate-800 via-indigo-900 to-violet-800' },
  { name: 'Фокус', emoji: '🎯', color: 'from-emerald-900 via-teal-800 to-cyan-800' },
  { name: 'Романтика', emoji: '💕', color: 'from-rose-900 via-fuchsia-800 to-pink-800' },
];

export const tracks: Track[] = [
  { id: '1', title: 'Нежность', artist: 'Алина Волкова', album: 'Мечты', cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300', duration: 234, genre: 'Поп' },
  { id: '2', title: 'Огонь внутри', artist: 'Макс Громов', album: 'Пламя', cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300', duration: 198, genre: 'Рок' },
  { id: '3', title: 'Ночной город', artist: 'DJ Neon', album: 'Электро', cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300', duration: 267, genre: 'Электроника' },
  { id: '4', title: 'Свобода', artist: 'Кирилл Светлов', album: 'Небо', cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300', duration: 312, genre: 'Инди' },
  { id: '5', title: 'Танцуй со мной', artist: 'Мария Луна', album: 'Ритм', cover: 'https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300', duration: 189, genre: 'Поп' },
  { id: '6', title: 'Дождь', artist: 'Тихий Океан', album: 'Вода', cover: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300', duration: 245, genre: 'R&B' },
  { id: '7', title: 'Рассвет', artist: 'Алина Волкова', album: 'Мечты', cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300', duration: 201, genre: 'Поп' },
  { id: '8', title: 'Битва', artist: 'Макс Громов', album: 'Пламя', cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300', duration: 278, genre: 'Рок' },
  { id: '9', title: 'Звёзды', artist: 'DJ Neon', album: 'Электро', cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300', duration: 223, genre: 'Электроника' },
  { id: '10', title: 'Мечтай', artist: 'Кирилл Светлов', album: 'Небо', cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300', duration: 195, genre: 'Инди' },
];

export const videoClips: (Track & { vkVideoId: string })[] = [
  { id: 'v1', title: 'Нежность (Клип)', artist: 'Алина Волкова', album: 'Мечты', cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300', duration: 234, genre: 'Поп', vkVideoId: '-227784068_456239344' },
  { id: 'v2', title: 'Огонь внутри (Клип)', artist: 'Макс Громов', album: 'Пламя', cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300', duration: 198, genre: 'Рок', vkVideoId: '-227784068_456239345' },
  { id: 'v3', title: 'Ночной город (Клип)', artist: 'DJ Neon', album: 'Электро', cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300', duration: 267, genre: 'Электроника', vkVideoId: '-227784068_456239346' },
];

export const playlists: Playlist[] = [
  { id: 'p1', name: 'Хиты недели', cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300', description: 'Самые популярные треки этой недели', tracks: tracks.slice(0, 5) },
  { id: 'p2', name: 'Вечерний вайб', cover: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300', description: 'Музыка для спокойного вечера', tracks: tracks.slice(3, 8) },
  { id: 'p3', name: 'Драйв', cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300', description: 'Энергичная музыка для тренировки', tracks: tracks.slice(1, 6) },
  { id: 'p4', name: 'Новинки', cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300', description: 'Свежие релизы', tracks: tracks.slice(5, 10) },
];

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
