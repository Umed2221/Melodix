const MOOD_GENRE_MAP: Record<string, string[]> = {
  'Энергия': ['Рок', 'Электроника', 'Поп', 'Хип-хоп'],
  'Расслабление': ['Джаз', 'Классика', 'R&B', 'Инди'],
  'Радость': ['Поп', 'Электроника', 'Инди'],
  'Грусть': ['R&B', 'Инди', 'Классика'],
  'Фокус': ['Классика', 'Электроника', 'Инди', 'Джаз'],
  'Романтика': ['R&B', 'Поп', 'Джаз'],
};

const MOOD_DESCRIPTIONS: Record<string, string> = {
  'Энергия': 'Драйвовые треки для движения, спорта и бодрого настроя.',
  'Расслабление': 'Спокойная музыка, чтобы выдохнуть и замедлиться.',
  'Радость': 'Светлые и лёгкие треки, которые поднимают настроение.',
  'Грусть': 'Более мягкие и вдумчивые композиции на тихий вечер.',
  'Фокус': 'Музыка без лишнего шума для концентрации и работы.',
  'Романтика': 'Тёплые и чувственные песни для особого настроения.',
};

export function filterTracksByMood<T extends { genre?: string | null }>(tracks: T[], moodName: string | null) {
  if (!moodName) return tracks;

  const genres = MOOD_GENRE_MAP[moodName];
  if (!genres?.length) return tracks;

  return tracks.filter((track) => genres.includes(track.genre ?? ''));
}

export function getMoodDescription(moodName: string | null) {
  if (!moodName) return '';
  return MOOD_DESCRIPTIONS[moodName] ?? 'Музыкальная подборка под выбранное настроение.';
}
