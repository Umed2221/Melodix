export interface CuratedTrackSeed {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string;
  genre: string;
  fallbackCover: string;
  fallbackAudioUrl: string;
  fallbackDuration: number;
  searchTerm: string;
  youtubeId?: string;
}

export interface CuratedArtistProfile {
  id: string;
  name: string;
  genre: string;
  bio: string;
  avatarUrl: string;
}

export interface FeaturedClipSeed {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  youtubeId: string;
  genre: string;
  coverUrl?: string;
}

interface ArtistTrackSeed {
  title: string;
  album: string;
  genre: string;
  duration: number;
  youtubeId?: string;
}

interface ArtistClipSeed {
  title: string;
  youtubeId: string;
  genre?: string;
  artistLabel?: string;
}

const AUDIO_POOL = [
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3',
];

function getAudioFromPool(index: number) {
  return AUDIO_POOL[index % AUDIO_POOL.length];
}

function getYouTubeThumb(videoId: string) {
  if (videoId.startsWith('search:')) {
    return '';
  }
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

function buildRutubeSearch(artist: string, title: string) {
  return `search:${artist} ${title} клип`;
}

const RUTUBE_CLIP_IDS: Record<string, string> = {
  'artist-eminem::Love The Way You Lie': 'b854acc529f298f3dca043ee968e3d08',
  'artist-eminem::Without Me': 'c8ec225dd573fb66180b1f42f5bad01a',
  'artist-eminem::Mockingbird': '81d19c6ef8e0d6343344c278542a368b',
  "artist-eminem::When I'm Gone": '5150fce6a58c236ced1ffb884df6f349',
  'artist-eminem::Like Toy Soldiers': '839482d918fc0b49493717152ecd024f',

  'artist-rihanna::Diamonds': 'b2244d5776fdabb1822991f771b62c87',
  'artist-rihanna::Umbrella': '5f934f95c110a692989ef78ec65b8941',
  'artist-rihanna::We Found Love': '579c948741ccb1ce2e98af8e75f107c9',
  'artist-rihanna::Love on the Brain': '112c29afe40f8acb15a39b1f3d2682e3',
  'artist-rihanna::Only Girl (In The World)': '91a17eb28b59e36520062a7f6a3bc9d5',
  'artist-rihanna::Unfaithful': 'fec6a2b3ea2073b4f25a432add8e2d71',

  'artist-selena-gomez::Single Soon': '943468d05d7802d20ce2a043d1e76a9f',
  'artist-selena-gomez::Lose You To Love Me': 'df59ab1fb7a8c4d7795cf08b68097e7d',
  'artist-selena-gomez::Same Old Love': '0a4956a6450078cf68e5accf6a7d6a95',
  'artist-selena-gomez::Hands To Myself': 'b94ab37d7bd1dacd163407c597b003fa',
  'artist-selena-gomez::Come & Get It': '84e8b2f5e6428f83cc1f0c0440d22d54',
  'artist-selena-gomez::Back To You': 'ac251319da147b8ca5586401551583a3',

  'artist-justin-bieber::Sorry': '8366c334101e86352cc10c919dbb0218',
  'artist-justin-bieber::Love Yourself': '0499710708e5dc68fab1d5f5c54cf221',
  'artist-justin-bieber::What Do You Mean?': '33bff15a62702a048cb10d679f220e1f',
  'artist-justin-bieber::Peaches': 'c321bc1f218d999808c102226d336a1f',
  'artist-justin-bieber::Baby': 'faa2b3204e7a079261c41617d11ec9e6',
  'artist-justin-bieber::Ghost': 'de061bab884656dd78393573fb01fdf9',

  "artist-snoop-dogg::Drop It Like It's Hot": '69bcc4008ca2f437204ce2e6a9eb45bf',
  'artist-snoop-dogg::Beautiful': 'e0316746b72e1fdc7ff7f445a48c86a4',
  'artist-snoop-dogg::Young, Wild & Free': '1d541d58d5b960e39c3437b547103fa4',
  'artist-snoop-dogg::Sensual Seduction': '0fab1afd7b56eb91c8830dedf28f7f0b',
  'artist-snoop-dogg::Signs': '1a815a8f83e868f4599a5e04f9015613',
  'artist-snoop-dogg::Gin and Juice': '6c6c73f26fe15578ac2b1e426a1c4873',

  'artist-timati::Welcome to St. Tropez': 'f2e81bec6672df85d7d5f1692167b10b',
  'artist-timati::Лада Седан': 'b9cc46b53165f98baa8897f55ad227fb',
  'artist-timati::Не сходи с ума': '0f7183139474ecc29130d65194e1829c',
  'artist-timati::Понты': '29f39450d3523036e5030df9d4d16071',
  'artist-timati::Баклажан': '92d71ac01f9bf9a2dfab547b3f5163a6',
  'artist-timati::Ключи от рая': 'db54eb757cbf604693b9d2cf8d6ea443',

  'artist-macan::ASPHALT 8': '941da13658b6acfbc0ea8da2a2c0113d',
  'artist-macan::IVL': '7ebf78bb92d2dcad9247116b3f8c5a6b',
  'artist-macan::Бенз': 'ff24a5fb250d4a92b702017e3f4e90c4',
  'artist-macan::Hollywood': 'f6d29919b3bb4fe8b9424609dedad532',
  'artist-macan::Кино': 'd8e5be7268068cc0bf0b18c8b41ad9b6',
  'artist-macan::На меня': '51f39a399415b41a649406af91607481',

  'artist-basta::Зажигать (Live Acoustic)': '6871d37f904f6765f09b86a3b74c58f0',
  'artist-basta::Сансара': '7b042459e6047d264ee0b6d7e9d8ad29',
  'artist-basta::Медлячок': '23ec433255dfa1da87becfb119f7749d',
  'artist-basta::Выпускной': 'a94910789b4d253e2c151142bc3ec59b',
  'artist-basta::Моя игра': 'ec0ce669dbb776cbd48b913c27da3727',
  'artist-basta::Ты была права': 'de5c999b2afa77260db9f03e7e78bbfc',

  'artist-egor-krid::Самая Самая': '378ace8ffb2dcc0dda5c6dd6bfbb0658',
  'artist-egor-krid::Невеста': 'a85ddcce381698ebf370560c880fa6ba',
  'artist-egor-krid::Сердцеедка': '633ad3017d89b86fefdda328fc47b380',
  'artist-egor-krid::Будильник': 'ffb93b31fa864efb2c156fe06a3c4a0d',
  'artist-egor-krid::Мне нравится': '92e13503d49fa3638a27a21b53d6f6c5',

  'artist-maksim::Знаешь ли ты': '043053d931e0d7f7e10838d4a7e6813b',
  'artist-maksim::Мой рай': 'a86da156add68ee9837a94ff530ab13f',
  'artist-maksim::Нежность': 'a78d6c1a73a510012bf80e6ebdd8818d',
  'artist-maksim::Научусь летать': '79eb04bb09d7a56b084b610832cf9d8f',
  'artist-maksim::Трудный возраст': 'd8f2469db695ddcb2b6cd66c71e29792',

  'artist-hammali-navai::Птичка': '0fa79fadfe8e729f279625bf5bf0ec8c',
  'artist-hammali-navai::Девочка-война': 'fda702f3a64bce641a1e7307ac5cb0d6',
  'artist-hammali-navai::А если это любовь?': 'ef35c729ec2b653e778eec4b7819fe0d',
  'artist-hammali-navai::Прятки': 'a069f0e17906fb918b3167afd46fbc69',
  'artist-hammali-navai::Без тебя я не я': '032015fcc5bc07a96c6825671a9a3674',
  'artist-hammali-navai::Ноты': 'a00d64ff44eb49b00796440d4dcd0ad8',

  'artist-philipp-kirkorov::Цвет настроения синий': 'a93bc9db119c8a8396fb13972ba210d5',
  'artist-philipp-kirkorov::Снег': '350b92b41fc9f05b196a5cb0c6643553',
  'artist-philipp-kirkorov::Жестокая любовь': 'b8daa5a7fde8867c06f043987393cf8b',
  'artist-philipp-kirkorov::Ибица': '01e542e6041ca8d245db436a5574443a',
  'artist-philipp-kirkorov::Романы': '932179fbc129cf3320c570a136770cca',
  'artist-philipp-kirkorov::Немного жаль': 'da072a98d3282f6c4b77f274ec0d367a',
};

function getCatalogClipSource(artistId: string, title: string, artist: string) {
  const exactId = RUTUBE_CLIP_IDS[`${artistId}::${title}`];
  if (exactId) {
    return `rutube:${exactId}`;
  }

  return buildRutubeSearch(artist, title);
}

export const FEATURED_ARTISTS: CuratedArtistProfile[] = [
  {
    id: 'artist-eminem',
    name: 'Eminem',
    genre: 'Хип-хоп',
    bio: 'Легендарный рэп-каталог с клипами, быстрыми подборками и плотным вечерним вайбом.',
    avatarUrl: getYouTubeThumb('YVkUvmDQ3HY'),
  },
  {
    id: 'artist-rihanna',
    name: 'Rihanna',
    genre: 'Поп / R&B',
    bio: 'Поп и R&B-треки с яркими клипами, клубной динамикой и мягкими балладами.',
    avatarUrl: getYouTubeThumb('lWA2pjMjpBs'),
  },
  {
    id: 'artist-selena-gomez',
    name: 'Selena Gomez',
    genre: 'Поп',
    bio: 'Современный поп-каталог для лёгких подборок, романтики и мягкого вечернего звучания.',
    avatarUrl: getYouTubeThumb('Ro7XEGA6E4I'),
  },
  {
    id: 'artist-justin-bieber',
    name: 'Justin Bieber',
    genre: 'Поп / R&B',
    bio: 'Мелодичные поп-хиты, эмоциональные треки и удобные подборки под настроение.',
    avatarUrl: getYouTubeThumb('fRh_vgS2dFE'),
  },
  {
    id: 'artist-snoop-dogg',
    name: 'Snoop Dogg',
    genre: 'Хип-хоп',
    bio: 'Классический западный хип-хоп с фирменным грувом, клипами и плотным качем.',
    avatarUrl: getYouTubeThumb('GtUVQei3nX4'),
  },
  {
    id: 'artist-timati',
    name: 'Timati',
    genre: 'Поп / Хип-хоп',
    bio: 'Русскоязычные хиты с клубной энергетикой, громкими коллабами и клипами.',
    avatarUrl: getYouTubeThumb('m2TVXMu4aNA'),
  },
  {
    id: 'artist-macan',
    name: 'MACAN',
    genre: 'Хип-хоп',
    bio: 'Ночной урбан-вайб, тяжёлый бит и быстрый доступ к трекам и клипам артиста.',
    avatarUrl: getYouTubeThumb('RuI96FlFU54'),
  },
  {
    id: 'artist-basta',
    name: 'Баста',
    genre: 'Хип-хоп',
    bio: 'Лирика, большие хиты и живые версии для спокойных и сильных подборок.',
    avatarUrl: getYouTubeThumb('zfgpv-uzFjI'),
  },
  {
    id: 'artist-egor-krid',
    name: 'Егор Крид',
    genre: 'Поп',
    bio: 'Поп-подборки, яркие припевы, клипы и быстрый запуск хитов с одного экрана.',
    avatarUrl: getYouTubeThumb('7ALBL6bqIE0'),
  },
  {
    id: 'artist-maksim',
    name: 'МакSим',
    genre: 'Поп',
    bio: 'Ностальгичный поп-каталог с эмоциональными треками и узнаваемыми клипами.',
    avatarUrl: getYouTubeThumb('Q8WJz-DmPVg'),
  },
  {
    id: 'artist-hammali-navai',
    name: 'HammAli & Navai',
    genre: 'Поп / Хип-хоп',
    bio: 'Современный русский поп-рэп с клипами, мягкими припевами и атмосферными треками.',
    avatarUrl: getYouTubeThumb('x105Z3X-NK0'),
  },
  {
    id: 'artist-philipp-kirkorov',
    name: 'Филипп Киркоров',
    genre: 'Поп',
    bio: 'Большие поп-шоу, яркие клипы и узнаваемые хиты для широкой витрины на платформе.',
    avatarUrl: getYouTubeThumb('6POmVDIdDLw'),
  },
];

const ARTIST_TRACKS: Record<string, ArtistTrackSeed[]> = {
  'artist-eminem': [
    { title: 'Without Me', album: 'The Eminem Show', genre: 'Хип-хоп', duration: 290, youtubeId: 'YVkUvmDQ3HY' },
    { title: 'Mockingbird', album: 'Encore', genre: 'Хип-хоп', duration: 251 },
    { title: 'Lose Yourself', album: '8 Mile', genre: 'Хип-хоп', duration: 326 },
    { title: 'The Real Slim Shady', album: 'The Marshall Mathers LP', genre: 'Хип-хоп', duration: 284 },
    { title: 'Stan', album: 'The Marshall Mathers LP', genre: 'Хип-хоп', duration: 404 },
    { title: 'Not Afraid', album: 'Recovery', genre: 'Хип-хоп', duration: 248 },
  ],
  'artist-rihanna': [
    { title: 'Diamonds', album: 'Unapologetic', genre: 'Поп', duration: 225, youtubeId: 'lWA2pjMjpBs' },
    { title: 'Umbrella', album: 'Good Girl Gone Bad', genre: 'R&B', duration: 276 },
    { title: 'We Found Love', album: 'Talk That Talk', genre: 'Поп', duration: 215 },
    { title: 'Love on the Brain', album: 'ANTI', genre: 'R&B', duration: 224 },
    { title: 'Stay', album: 'Unapologetic', genre: 'R&B', duration: 240 },
    { title: 'Only Girl (In The World)', album: 'Loud', genre: 'Поп', duration: 235 },
  ],
  'artist-selena-gomez': [
    { title: 'Single Soon', album: 'Single Soon', genre: 'Поп', duration: 190, youtubeId: 'Ro7XEGA6E4I' },
    { title: 'Lose You To Love Me', album: 'Rare', genre: 'Поп', duration: 206 },
    { title: 'Same Old Love', album: 'Revival', genre: 'Поп', duration: 229 },
    { title: 'Come & Get It', album: 'Stars Dance', genre: 'Поп', duration: 231 },
    { title: 'Hands To Myself', album: 'Revival', genre: 'Поп', duration: 201 },
    { title: 'Back To You', album: '13 Reasons Why', genre: 'Поп', duration: 210 },
  ],
  'artist-justin-bieber': [
    { title: 'Sorry', album: 'Purpose', genre: 'Поп', duration: 230, youtubeId: 'fRh_vgS2dFE' },
    { title: 'Love Yourself', album: 'Purpose', genre: 'Поп', duration: 233 },
    { title: 'What Do You Mean?', album: 'Purpose', genre: 'Поп', duration: 206 },
    { title: 'Peaches', album: 'Justice', genre: 'R&B', duration: 198 },
    { title: 'Ghost', album: 'Justice', genre: 'Поп', duration: 153 },
    { title: 'Baby', album: 'My World 2.0', genre: 'Поп', duration: 216 },
  ],
  'artist-snoop-dogg': [
    { title: 'Drop It Like It\'s Hot', album: 'R&G (Rhythm & Gangsta)', genre: 'Хип-хоп', duration: 265, youtubeId: 'GtUVQei3nX4' },
    { title: 'Young, Wild & Free', album: 'Mac & Devin Go to High School', genre: 'Хип-хоп', duration: 208 },
    { title: 'Beautiful', album: 'Paid tha Cost to Be da Boss', genre: 'Хип-хоп', duration: 299 },
    { title: 'Gin and Juice', album: 'Doggystyle', genre: 'Хип-хоп', duration: 211 },
    { title: 'Sensual Seduction', album: 'Ego Trippin\'', genre: 'Хип-хоп', duration: 238 },
    { title: 'Signs', album: 'Tha Blue Carpet Treatment', genre: 'Хип-хоп', duration: 236 },
  ],
  'artist-timati': [
    { title: 'Welcome to St. Tropez', album: 'The Boss', genre: 'Поп', duration: 198, youtubeId: 'm2TVXMu4aNA' },
    { title: 'Баклажан', album: 'Олимп', genre: 'Поп', duration: 236 },
    { title: 'Понты', album: 'The Boss', genre: 'Хип-хоп', duration: 214 },
    { title: 'Не сходи с ума', album: 'Black Star', genre: 'Поп', duration: 228 },
    { title: 'Ключи от рая', album: 'Олимп', genre: 'Поп', duration: 229 },
    { title: 'Лада Седан', album: 'Олимп', genre: 'Поп', duration: 241 },
  ],
  'artist-macan': [
    { title: 'ASPHALT 8', album: 'ASPHALT 8', genre: 'Хип-хоп', duration: 216, youtubeId: 'RuI96FlFU54' },
    { title: 'IVL', album: '12', genre: 'Хип-хоп', duration: 210 },
    { title: 'Бенз', album: 'Бенз', genre: 'Хип-хоп', duration: 204 },
    { title: 'Hollywood', album: '2002+18', genre: 'Хип-хоп', duration: 231 },
    { title: 'Кино', album: '12', genre: 'Хип-хоп', duration: 217 },
    { title: 'На меня', album: 'I AM', genre: 'Хип-хоп', duration: 214 },
  ],
  'artist-basta': [
    { title: 'Медлячок', album: 'Баста 5, часть 1', genre: 'Хип-хоп', duration: 264, youtubeId: 'zfgpv-uzFjI' },
    { title: 'Сансара', album: 'Сансара', genre: 'Хип-хоп', duration: 235 },
    { title: 'Моя игра', album: 'Баста 1', genre: 'Хип-хоп', duration: 274 },
    { title: 'Выпускной', album: 'Баста 5, часть 1', genre: 'Хип-хоп', duration: 213 },
    { title: 'Ты была права', album: 'Баста 40', genre: 'Хип-хоп', duration: 219 },
    { title: 'Мама', album: 'Баста 2', genre: 'Хип-хоп', duration: 252 },
  ],
  'artist-egor-krid': [
    { title: 'Самая Самая', album: 'Холостяк', genre: 'Поп', duration: 220, youtubeId: '7ALBL6bqIE0' },
    { title: 'Невеста', album: 'Холостяк', genre: 'Поп', duration: 215 },
    { title: 'Потрачу', album: '58', genre: 'Поп', duration: 214 },
    { title: 'Сердцеедка', album: '58', genre: 'Поп', duration: 199 },
    { title: 'Будильник', album: 'Что они знают?', genre: 'Поп', duration: 216 },
    { title: 'Мне нравится', album: 'Что они знают?', genre: 'Поп', duration: 240 },
  ],
  'artist-maksim': [
    { title: 'Знаешь ли ты', album: 'Трудный возраст', genre: 'Поп', duration: 230, youtubeId: 'Q8WJz-DmPVg' },
    { title: 'Отпускаю', album: 'Мой рай', genre: 'Поп', duration: 241 },
    { title: 'Мой рай', album: 'Мой рай', genre: 'Поп', duration: 220 },
    { title: 'Научусь летать', album: 'Одиночка', genre: 'Поп', duration: 236 },
    { title: 'Нежность', album: 'Мой рай', genre: 'Поп', duration: 232 },
    { title: 'Трудный возраст', album: 'Трудный возраст', genre: 'Поп', duration: 227 },
  ],
  'artist-hammali-navai': [
    { title: 'Птичка', album: 'Птичка', genre: 'Поп', duration: 221, youtubeId: 'x105Z3X-NK0' },
    { title: 'Если мир справедлив', album: 'Когда хорошему человеку плохо', genre: 'Поп', duration: 209 },
    { title: 'А если это любовь?', album: 'А если это любовь?', genre: 'Поп', duration: 241 },
    { title: 'Девочка-война', album: 'Janavi', genre: 'Хип-хоп', duration: 226 },
    { title: 'Прятки', album: 'Janavi', genre: 'Поп', duration: 204 },
    { title: 'Ноты', album: 'Когда хорошему человеку плохо', genre: 'Поп', duration: 238 },
  ],
  'artist-philipp-kirkorov': [
    { title: 'Цвет настроения синий', album: 'Цвет настроения синий', genre: 'Поп', duration: 228, youtubeId: '6POmVDIdDLw' },
    { title: 'Снег', album: 'ДруGOY', genre: 'Поп', duration: 242 },
    { title: 'Жестокая любовь', album: 'Незнакомка', genre: 'Поп', duration: 238 },
    { title: 'Ибица', album: 'Ибица', genre: 'Поп', duration: 214 },
    { title: 'Романы', album: 'Romany', genre: 'Поп', duration: 236 },
    { title: 'Немного жаль', album: 'Для тебя', genre: 'Поп', duration: 239 },
  ],
};

const GENRE_DISCOVERY_TRACKS: CuratedTrackSeed[] = [
  { id: 'genre-track-1', title: 'City Lights', artist: 'Melodix Sessions', artistId: '', album: 'Urban Pop', genre: 'Поп', fallbackCover: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(0), fallbackDuration: 216, searchTerm: 'City Lights pop instrumental' },
  { id: 'genre-track-2', title: 'Velvet Waves', artist: 'Melodix Sessions', artistId: '', album: 'Velvet R&B', genre: 'R&B', fallbackCover: 'https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(1), fallbackDuration: 232, searchTerm: 'Velvet Waves R&B instrumental' },
  { id: 'genre-track-3', title: 'Afterglow Drive', artist: 'Melodix Sessions', artistId: '', album: 'Neon Highway', genre: 'Электроника', fallbackCover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(2), fallbackDuration: 224, searchTerm: 'Afterglow Drive electronic instrumental' },
  { id: 'genre-track-4', title: 'Focus Lab', artist: 'Melodix Sessions', artistId: '', album: 'Studio Flow', genre: 'Электроника', fallbackCover: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(3), fallbackDuration: 240, searchTerm: 'Focus Lab electronic instrumental' },
  { id: 'genre-track-5', title: 'Midnight Avenue', artist: 'Melodix Sessions', artistId: '', album: 'Night Rock', genre: 'Рок', fallbackCover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(4), fallbackDuration: 234, searchTerm: 'Midnight Avenue rock instrumental' },
  { id: 'genre-track-6', title: 'Skyline Guitars', artist: 'Melodix Sessions', artistId: '', album: 'Night Rock', genre: 'Рок', fallbackCover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(5), fallbackDuration: 245, searchTerm: 'Skyline Guitars rock instrumental' },
  { id: 'genre-track-7', title: 'Blue Room', artist: 'Melodix Sessions', artistId: '', album: 'Late Jazz', genre: 'Джаз', fallbackCover: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(6), fallbackDuration: 248, searchTerm: 'Blue Room jazz instrumental' },
  { id: 'genre-track-8', title: 'Satin Groove', artist: 'Melodix Sessions', artistId: '', album: 'Late Jazz', genre: 'Джаз', fallbackCover: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(7), fallbackDuration: 236, searchTerm: 'Satin Groove jazz instrumental' },
  { id: 'genre-track-9', title: 'Quiet Study', artist: 'Melodix Sessions', artistId: '', album: 'Focus Classical', genre: 'Классика', fallbackCover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(8), fallbackDuration: 252, searchTerm: 'Quiet Study classical instrumental' },
  { id: 'genre-track-10', title: 'Glass Piano', artist: 'Melodix Sessions', artistId: '', album: 'Focus Classical', genre: 'Классика', fallbackCover: 'https://images.unsplash.com/photo-1496293455970-f8581aae0e3b?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(9), fallbackDuration: 258, searchTerm: 'Glass Piano classical instrumental' },
  { id: 'genre-track-11', title: 'Paper Planes', artist: 'Melodix Sessions', artistId: '', album: 'Indie Rooms', genre: 'Инди', fallbackCover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(10), fallbackDuration: 214, searchTerm: 'Paper Planes indie instrumental' },
  { id: 'genre-track-12', title: 'Golden Window', artist: 'Melodix Sessions', artistId: '', album: 'Indie Rooms', genre: 'Инди', fallbackCover: 'https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=800&auto=format&fit=crop&q=80', fallbackAudioUrl: getAudioFromPool(11), fallbackDuration: 226, searchTerm: 'Golden Window indie instrumental' },
];

const trackSeeds = FEATURED_ARTISTS.flatMap((artist) =>
  (ARTIST_TRACKS[artist.id] || []).map((track, index) => ({
    id: `${artist.id}-track-${index + 1}`,
    title: track.title,
    artist: artist.name,
    artistId: artist.id,
    album: track.album,
    genre: track.genre,
    fallbackCover: track.youtubeId ? getYouTubeThumb(track.youtubeId) : artist.avatarUrl,
    fallbackAudioUrl: getAudioFromPool(index + FEATURED_ARTISTS.findIndex((item) => item.id === artist.id) * 4),
    fallbackDuration: track.duration,
    searchTerm: `${artist.name} ${track.title}`,
    youtubeId: track.youtubeId,
  })),
);

export const CURATED_REAL_TRACKS: CuratedTrackSeed[] = [...trackSeeds, ...GENRE_DISCOVERY_TRACKS];

const ARTIST_CLIPS: Record<string, ArtistClipSeed[]> = {
  'artist-eminem': [
    { title: 'Love The Way You Lie', youtubeId: 'uelHwf8o7_U', artistLabel: 'Eminem ft. Rihanna' },
    { title: 'Without Me', youtubeId: 'YVkUvmDQ3HY' },
    { title: 'Mockingbird', youtubeId: 'S9bCLPwzSC0' },
    { title: 'When I\'m Gone', youtubeId: '1wYNFfgrXTI' },
    { title: 'Like Toy Soldiers', youtubeId: 'lexLAjh8fPA' },
  ],
  'artist-rihanna': [
    { title: 'Diamonds', youtubeId: 'lWA2pjMjpBs', genre: 'Поп' },
    { title: 'Umbrella', youtubeId: 'search:Rihanna Umbrella official video', genre: 'R&B' },
    { title: 'We Found Love', youtubeId: 'search:Rihanna We Found Love official video', genre: 'Поп' },
    { title: 'Love on the Brain', youtubeId: 'search:Rihanna Love On The Brain official video', genre: 'R&B' },
    { title: 'Only Girl (In The World)', youtubeId: 'search:Rihanna Only Girl official video', genre: 'Поп' },
    { title: 'Unfaithful', youtubeId: 'search:Rihanna Unfaithful official video', genre: 'R&B' },
  ],
  'artist-selena-gomez': [
    { title: 'Single Soon', youtubeId: 'Ro7XEGA6E4I' },
    { title: 'Lose You To Love Me', youtubeId: 'search:Selena Gomez Lose You To Love Me official video' },
    { title: 'Same Old Love', youtubeId: 'search:Selena Gomez Same Old Love official video' },
    { title: 'Hands To Myself', youtubeId: 'search:Selena Gomez Hands To Myself official video' },
    { title: 'Come & Get It', youtubeId: 'search:Selena Gomez Come and Get It official video' },
    { title: 'Back To You', youtubeId: 'search:Selena Gomez Back To You official video' },
  ],
  'artist-justin-bieber': [
    { title: 'Sorry', youtubeId: 'fRh_vgS2dFE' },
    { title: 'Love Yourself', youtubeId: 'search:Justin Bieber Love Yourself official video' },
    { title: 'What Do You Mean?', youtubeId: 'search:Justin Bieber What Do You Mean official video' },
    { title: 'Peaches', youtubeId: 'search:Justin Bieber Peaches official video', genre: 'R&B' },
    { title: 'Baby', youtubeId: 'search:Justin Bieber Baby official video' },
    { title: 'Ghost', youtubeId: 'search:Justin Bieber Ghost official video' },
  ],
  'artist-snoop-dogg': [
    { title: 'Drop It Like It\'s Hot', youtubeId: 'GtUVQei3nX4', artistLabel: 'Snoop Dogg ft. Pharrell Williams' },
    { title: 'Beautiful', youtubeId: 'search:Snoop Dogg Beautiful official video' },
    { title: 'Young, Wild & Free', youtubeId: 'search:Snoop Dogg Young Wild and Free official video' },
    { title: 'Sensual Seduction', youtubeId: 'search:Snoop Dogg Sensual Seduction official video' },
    { title: 'Signs', youtubeId: 'search:Snoop Dogg Signs official video' },
    { title: 'Gin and Juice', youtubeId: 'search:Snoop Dogg Gin and Juice official video' },
  ],
  'artist-timati': [
    { title: 'Welcome to St. Tropez', youtubeId: 'm2TVXMu4aNA', artistLabel: 'DJ Antoine vs Timati feat. Kalenna' },
    { title: 'Лада Седан', youtubeId: 'search:Тимати Лада Седан официальный клип' },
    { title: 'Не сходи с ума', youtubeId: 'search:Тимати Не сходи с ума официальный клип' },
    { title: 'Понты', youtubeId: 'search:Тимати Понты официальный клип' },
    { title: 'Баклажан', youtubeId: 'search:Тимати Баклажан официальный клип' },
    { title: 'Ключи от рая', youtubeId: 'search:Тимати Ключи от рая официальный клип' },
  ],
  'artist-macan': [
    { title: 'ASPHALT 8', youtubeId: 'RuI96FlFU54' },
    { title: 'IVL', youtubeId: 'search:MACAN IVL official video' },
    { title: 'Бенз', youtubeId: 'search:MACAN Бенз official video' },
    { title: 'Hollywood', youtubeId: 'search:MACAN Hollywood official video' },
    { title: 'Кино', youtubeId: 'search:MACAN Кино official video' },
    { title: 'На меня', youtubeId: 'search:MACAN На меня official video' },
  ],
  'artist-basta': [
    { title: 'Зажигать (Live Acoustic)', youtubeId: 'zfgpv-uzFjI', artistLabel: 'Баста ft. Venera' },
    { title: 'Сансара', youtubeId: 'search:Баста Сансара официальный клип' },
    { title: 'Медлячок', youtubeId: 'search:Баста Медлячок официальный клип' },
    { title: 'Выпускной', youtubeId: 'search:Баста Выпускной официальный клип' },
    { title: 'Моя игра', youtubeId: 'search:Баста Моя игра официальный клип' },
    { title: 'Ты была права', youtubeId: 'search:Баста Ты была права официальный клип' },
  ],
  'artist-egor-krid': [
    { title: 'Самая Самая', youtubeId: '7ALBL6bqIE0' },
    { title: 'Невеста', youtubeId: 'Jg3gwyoUrhE' },
    { title: 'Сердцеедка', youtubeId: '6uHHWgJ6dsk' },
    { title: 'Будильник', youtubeId: 'UwxTUXB8peI' },
    { title: 'Мне нравится', youtubeId: '64BE0uqeMFw' },
  ],
  'artist-maksim': [
    { title: 'Знаешь ли ты', youtubeId: 'Q8WJz-DmPVg' },
    { title: 'Мой рай', youtubeId: 'MsvUscdzkAc' },
    { title: 'Нежность', youtubeId: 'oORegHpp2EY' },
    { title: 'Научусь летать', youtubeId: 'R5Kfkgdoo3k' },
    { title: 'Трудный возраст', youtubeId: 'xRuspDJoOEI' },
  ],
  'artist-hammali-navai': [
    { title: 'Птичка', youtubeId: 'x105Z3X-NK0' },
    { title: 'Девочка-война', youtubeId: 'search:HammAli Navai Девочка-война официальный клип' },
    { title: 'А если это любовь?', youtubeId: 'search:HammAli Navai А если это любовь официальный клип' },
    { title: 'Прятки', youtubeId: 'search:HammAli Navai Прятки официальный клип' },
    { title: 'Без тебя я не я', youtubeId: 'search:HammAli Navai Без тебя я не я официальный клип' },
    { title: 'Ноты', youtubeId: 'search:HammAli Navai Ноты официальный клип' },
  ],
  'artist-philipp-kirkorov': [
    { title: 'Цвет настроения синий', youtubeId: '6POmVDIdDLw' },
    { title: 'Снег', youtubeId: 'search:Филипп Киркоров Снег официальный клип' },
    { title: 'Жестокая любовь', youtubeId: 'search:Филипп Киркоров Жестокая любовь официальный клип' },
    { title: 'Ибица', youtubeId: 'search:Филипп Киркоров Ибица официальный клип' },
    { title: 'Романы', youtubeId: 'search:Филипп Киркоров Романы официальный клип' },
    { title: 'Немного жаль', youtubeId: 'search:Филипп Киркоров Немного жаль официальный клип' },
  ],
};

export const FEATURED_YOUTUBE_CLIPS: FeaturedClipSeed[] = FEATURED_ARTISTS.flatMap((artist) =>
  (ARTIST_CLIPS[artist.id] || [])
    .map((clip, index) => ({
      id: `${artist.id}-clip-${index + 1}`,
      title: clip.title,
      artist: clip.artistLabel || artist.name,
      artistId: artist.id,
      youtubeId: getCatalogClipSource(artist.id, clip.title, clip.artistLabel || artist.name),
      genre: clip.genre || artist.genre.split(' / ')[0],
      coverUrl: artist.avatarUrl,
    })),
);
