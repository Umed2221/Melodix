import { useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Send, Bot, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { useIsMobile } from '@/hooks/use-mobile';
import { CURATED_REAL_TRACKS, FEATURED_ARTISTS, FEATURED_YOUTUBE_CLIPS } from '@/lib/demo-media';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  'Что послушать вечером?',
  'Подбери клипы Rihanna',
  'Собери плейлист в дорогу',
  'Что включить у Eminem?',
];

const ASSISTANT_NAME = 'AI-помощник Melodix';
const CATALOG_TRACK_COUNT = CURATED_REAL_TRACKS.length;
const CATALOG_CLIP_COUNT = FEATURED_YOUTUBE_CLIPS.length;
const CATALOG_ARTIST_COUNT = FEATURED_ARTISTS.length;

const ARTIST_ALIASES: Record<string, string[]> = {
  'artist-eminem': ['eminem', 'эминем'],
  'artist-rihanna': ['rihanna', 'рианна'],
  'artist-selena-gomez': ['selena', 'selena gomez', 'селена', 'селена гомес'],
  'artist-justin-bieber': ['justin', 'justin bieber', 'джастин', 'джастин бибер'],
  'artist-snoop-dogg': ['snoop', 'snoop dogg', 'снуп', 'снуп дог'],
  'artist-timati': ['timati', 'тимати'],
  'artist-macan': ['macan', 'макан'],
  'artist-basta': ['basta', 'баста'],
  'artist-egor-krid': ['egor krid', 'егор крид', 'крид'],
  'artist-maksim': ['maksim', 'максим', 'максим ', 'макsим'],
  'artist-hammali-navai': ['hammali', 'navai', 'hammali navai', 'хаммали', 'наваи', 'хаммали наваи'],
  'artist-philipp-kirkorov': ['киркоров', 'филипп киркоров', 'philipp kirkorov'],
};

const GENRE_KEYWORDS: Record<string, string[]> = {
  'Поп': ['поп'],
  'Хип-хоп': ['хип', 'рэп', 'хип-хоп'],
  'R&B': ['r&b', 'rnb', 'рнб'],
  'Рок': ['рок'],
  'Электроника': ['электро', 'edm', 'электроника'],
  'Классика': ['классика', 'пианино'],
  'Инди': ['инди'],
};

const GREETING_KEYWORDS = ['привет', 'здравствуй', 'здравствуйте', 'добрый день', 'добрый вечер', 'доброе утро', 'hello', 'hi'];

function normalizeText(value: string) {
  return value.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}

function containsAny(query: string, patterns: string[]) {
  return patterns.some((pattern) => query.includes(pattern));
}

function uniqueStrings(items: string[]) {
  return Array.from(new Set(items));
}

function buildBulletList(items: string[]) {
  return items.map((item) => `- ${item}`).join('\n');
}

function pickTracks(options: { artistId?: string; genre?: string; limit?: number }) {
  const { artistId, genre, limit = 4 } = options;

  return CURATED_REAL_TRACKS
    .filter((track) => (artistId ? track.artistId === artistId : true))
    .filter((track) => (genre ? normalizeText(track.genre) === normalizeText(genre) : true))
    .slice(0, limit)
    .map((track) => `${track.artist} — ${track.title}`);
}

function pickClips(artistId?: string, limit = 4) {
  return FEATURED_YOUTUBE_CLIPS
    .filter((clip) => (artistId ? clip.artistId === artistId : true))
    .slice(0, limit)
    .map((clip) => `${clip.artist} — ${clip.title}`);
}

function findArtist(query: string) {
  return FEATURED_ARTISTS.find((artist) =>
    (ARTIST_ALIASES[artist.id] || [normalizeText(artist.name)]).some((alias) => query.includes(normalizeText(alias))),
  );
}

function findGenre(query: string) {
  return Object.entries(GENRE_KEYWORDS).find(([, keywords]) => keywords.some((keyword) => query.includes(keyword)))?.[0];
}

function findTrack(query: string) {
  return CURATED_REAL_TRACKS.find((track) => query.includes(normalizeText(track.title)));
}

function buildMoodReply(query: string) {
  if (query.includes('вечер') || query.includes('ноч')) {
    const tracks = uniqueStrings([
      ...pickTracks({ artistId: 'artist-rihanna', limit: 1 }),
      ...pickTracks({ artistId: 'artist-selena-gomez', limit: 1 }),
      ...pickTracks({ artistId: 'artist-maksim', limit: 1 }),
      ...pickTracks({ artistId: 'artist-basta', limit: 1 }),
    ]);

    return `Для вечера подойдёт мягкий поток с точными треками из каталога:\n${buildBulletList(tracks)}\n\nЕсли хотите, я могу сразу собрать ещё более спокойную или романтичную подборку.`;
  }

  if (query.includes('дорог') || query.includes('машин') || query.includes('поезд')) {
    const tracks = uniqueStrings([
      ...pickTracks({ artistId: 'artist-eminem', limit: 1 }),
      ...pickTracks({ artistId: 'artist-snoop-dogg', limit: 1 }),
      ...pickTracks({ artistId: 'artist-macan', limit: 1 }),
      ...pickTracks({ artistId: 'artist-timati', limit: 1 }),
    ]);

    return `Для дороги можно стартовать с такого набора:\n${buildBulletList(tracks)}\n\nЕсли хотите, сделаю ещё более бодрую или ночную дорожную подборку.`;
  }

  if (query.includes('фокус') || query.includes('работ') || query.includes('учеб')) {
    const tracks = uniqueStrings([
      ...pickTracks({ genre: 'Электроника', limit: 2 }),
      ...pickTracks({ genre: 'Классика', limit: 2 }),
    ]);

    return `Для фокуса лучше всего зайдёт ровный и спокойный поток:\n${buildBulletList(tracks)}\n\nМогу ещё отдельно собрать подборку без вокала.`;
  }

  if (query.includes('энерг') || query.includes('тренир') || query.includes('спорт')) {
    const tracks = uniqueStrings([
      ...pickTracks({ artistId: 'artist-eminem', limit: 2 }),
      ...pickTracks({ artistId: 'artist-macan', limit: 1 }),
      ...pickTracks({ artistId: 'artist-egor-krid', limit: 1 }),
    ]);

    return `Если нужен заряд, попробуйте такой набор:\n${buildBulletList(tracks)}\n\nЕсли хотите, соберу ещё более жёсткий хип-хоп или поп-энергию.`;
  }

  return null;
}

function createAssistantReply(prompt: string) {
  const query = normalizeText(prompt);

  if (!query) {
    return 'Напишите артиста, настроение, жанр или слово "клипы", и я соберу точную подборку.';
  }

  if (GREETING_KEYWORDS.some((keyword) => query === keyword || query.startsWith(`${keyword} `))) {
    return `Привет! Я ${ASSISTANT_NAME}. Помогаю находить треки, клипы, артистов и готовые подборки без путаницы в названиях.\n\nМогу помочь так:\n- треки по артисту\n- клипы по артисту\n- плейлист под настроение\n- подборка по жанру\n- короткий ответ по самой платформе\n\nНапример: "клипы Rihanna", "что послушать у Eminem", "как тебя зовут" или "вечерний плейлист".`;
  }

  if (containsAny(query, ['как тебя зовут', 'твое имя', 'твое имя', 'твоё имя', 'как зовут', 'кто ты'])) {
    return `Меня зовут ${ASSISTANT_NAME}. Я встроен прямо в платформу и помогаю быстро сориентироваться по артистам, трекам, клипам, жанрам и настроению.`;
  }

  if (containsAny(query, ['как дела', 'как ты', 'что делаешь', 'чем занимаешься'])) {
    return `У меня всё в ритме. Сейчас я готов быстро подобрать музыку, клипы или просто подсказать, что есть на платформе и с чего лучше начать.`;
  }

  if (query.includes('спасибо')) {
    return 'Всегда пожалуйста. Напишите артиста, настроение или жанр, и я сразу соберу следующую подборку.';
  }

  if (containsAny(query, ['что за платформа', 'что это за платформа', 'что такое melodix', 'что есть на платформе', 'что здесь есть'])) {
    return `Melodix собирает музыку, клипы, рекомендации, артистов, медиатеку и профиль в одном потоке. Сейчас в каталоге ${CATALOG_ARTIST_COUNT} артистов, ${CATALOG_TRACK_COUNT} треков и ${CATALOG_CLIP_COUNT} клипов, а я помогаю быстро пройти по этому каталогу без лишних экранов.`;
  }

  if (query.includes('сколько') && /трек|песн/.test(query)) {
    return `Сейчас в каталоге платформы ${CATALOG_TRACK_COUNT} треков. Если хотите, я могу сразу сузить их по артисту, жанру или настроению.`;
  }

  if (query.includes('сколько') && query.includes('клип')) {
    return `Сейчас на платформе ${CATALOG_CLIP_COUNT} клипов из встроенного каталога. Могу сразу показать клипы по конкретному артисту или собрать только русскую либо только зарубежную подборку.`;
  }

  if (query.includes('сколько') && query.includes('артист')) {
    return `Сейчас в подборке платформы ${CATALOG_ARTIST_COUNT} артистов. Если хотите, я могу сразу перечислить основных или подобрать по жанру.`;
  }

  if (query.includes('что умеешь') || query.includes('помощ') || query.includes('алгоритм')) {
    return `Я умею:\n- подбирать точные треки по артисту\n- показывать клипы из каталога\n- собирать плейлист под вечер, дорогу, фокус или энергию\n- предлагать подборки по жанрам\n- отвечать на простые вопросы о платформе и обо мне\n\nРаботаю по каталогу платформы, поэтому названия треков и артистов не перевожу и не меняю.`;
  }

  const artist = findArtist(query);
  const asksForClips = /клип|видео|посмотреть/.test(query);
  const asksForPlaylist = /плейлист|подборк|собери|микс/.test(query);
  const asksForTracks = /трек|песн|музык|слушать/.test(query) || (!asksForClips && !asksForPlaylist);

  if (artist && asksForClips) {
    const clips = pickClips(artist.id, 5);
    if (clips.length > 0) {
      return `По ${artist.name} доступны такие клипы:\n${buildBulletList(clips)}\n\nЕсли хотите, следующим сообщением соберу ещё и треки этого артиста.`;
    }
  }

  if (artist && (asksForTracks || asksForPlaylist)) {
    const tracks = pickTracks({ artistId: artist.id, limit: asksForPlaylist ? 5 : 4 });
    if (tracks.length > 0) {
      return `${asksForPlaylist ? `Мини-плейлист по ${artist.name}:` : `По ${artist.name} можно начать с этих треков:`}\n${buildBulletList(tracks)}\n\nЕсли хотите, потом добавлю к ним клипы или сделаю более спокойную подборку.`;
    }
  }

  const directTrack = findTrack(query);
  if (directTrack) {
    return `В каталоге есть точный трек ${directTrack.artist} — ${directTrack.title}.\n\nЕсли хотите, я могу подобрать ещё 3-4 песни рядом по настроению или по тому же артисту.`;
  }

  const moodReply = buildMoodReply(query);
  if (moodReply) {
    return moodReply;
  }

  const genre = findGenre(query);
  if (genre) {
    const tracks = pickTracks({ genre, limit: 5 });
    if (tracks.length > 0) {
      return `По жанру ${genre} можно включить вот это:\n${buildBulletList(tracks)}\n\nЕсли хотите, я ещё сузлю подборку под вечер, драйв или спокойный режим.`;
    }
  }

  if (query.includes('клип')) {
    const clips = uniqueStrings([
      ...pickClips('artist-eminem', 1),
      ...pickClips('artist-rihanna', 1),
      ...pickClips('artist-egor-krid', 1),
      ...pickClips('artist-maksim', 1),
    ]);

    return `Если хочется посмотреть клипы прямо сейчас, начните с этих позиций:\n${buildBulletList(clips)}\n\nМогу ещё сделать отдельную подборку только по русским или только по зарубежным артистам.`;
  }

  const starterTracks = uniqueStrings([
    ...pickTracks({ artistId: 'artist-eminem', limit: 1 }),
    ...pickTracks({ artistId: 'artist-rihanna', limit: 1 }),
    ...pickTracks({ artistId: 'artist-egor-krid', limit: 1 }),
    ...pickTracks({ artistId: 'artist-philipp-kirkorov', limit: 1 }),
  ]);

  return `Я отвечаю как ${ASSISTANT_NAME}: могу поддержать короткий разговор, подсказать по платформе и лучше всего работаю с музыкой, клипами, артистами, жанрами и настроением.\n\nДля старта попробуйте:\n${buildBulletList(starterTracks)}\n\nМожно писать и так: "как тебя зовут", "что есть на платформе", "клипы Rihanna" или "что послушать вечером".`;
}

export function AIChatWidget() {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content:
        `Привет! Я ${ASSISTANT_NAME}. Отвечаю на вопросы о платформе и быстро подбираю треки, клипы, артистов и настроение с точными названиями песен.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    await new Promise((resolve) => window.setTimeout(resolve, 320));

    setMessages((prev) => [
      ...prev,
      {
        id: `local-${Date.now()}`,
        role: 'assistant',
        content: createAssistantReply(text),
      },
    ]);
    setLoading(false);
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className={`fixed ${isMobile ? 'bottom-32 right-3' : 'bottom-36 md:bottom-24 right-4 md:right-6'} z-50`}
          >
            <motion.div
              animate={{ scale: [1, 1.16, 1], opacity: [0.25, 0.08, 0.25] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-full bg-primary blur-xl"
            />
            <motion.button
              whileHover={{ scale: 1.08, rotate: -4 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setOpen(true)}
              className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-primary via-emerald-400 to-cyan-400 flex items-center justify-center shadow-2xl border border-white/10"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-1 rounded-full border border-white/15"
              />
              <MessageCircle className="h-6 w-6 sm:h-7 sm:w-7 text-primary-foreground" />
            </motion.button>
            {!isMobile && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="absolute -top-2 -left-16 rounded-full bg-card/90 backdrop-blur px-3 py-1 text-[11px] font-medium text-foreground border border-border/70"
              >
                AI онлайн
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 22, scale: 0.96 }}
            className={`fixed ${isMobile ? 'bottom-32 right-2' : 'bottom-36 md:bottom-24 right-3 md:right-6'} w-[min(410px,calc(100vw-1rem))] h-[min(540px,calc(100vh-8rem))] bg-card/95 backdrop-blur-xl rounded-[24px] sm:rounded-[28px] border border-border/70 shadow-2xl z-50 flex flex-col overflow-hidden`}
          >
            <div className="relative border-b border-border/60 px-5 py-4 overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(16,185,129,0.18),rgba(34,211,238,0.08),rgba(15,23,42,0.1))]" />
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.05, 1] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center shadow-lg"
                  >
                    <Bot className="h-5 w-5 text-primary-foreground" />
                  </motion.div>
                  <div>
                    <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                      AI Помощник <Sparkles className="h-3.5 w-3.5 text-primary" />
                    </p>
                    <p className="text-xs text-muted-foreground">Точные треки, клипы и подборки</p>
                  </div>
                </div>
                <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div ref={scrollRef} className="relative flex-1 overflow-y-auto p-4 space-y-3">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.08),transparent_30%)] pointer-events-none" />

              {messages.map((msg, index) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.03, 0.2) }}
                  className={`relative flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-2xl bg-primary/15 flex items-center justify-center shrink-0 mt-1 border border-primary/10">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  <div
                    className={`max-w-[84%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-gradient-to-br from-secondary to-secondary/70 text-secondary-foreground border border-border/50'
                    }`}
                  >
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </motion.div>
              ))}

              {loading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
                  <div className="w-8 h-8 rounded-2xl bg-primary/15 flex items-center justify-center shrink-0 border border-primary/10">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="bg-secondary rounded-2xl px-4 py-3 border border-border/50">
                    <div className="flex gap-1.5">
                      <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {messages.length <= 1 && (
              <div className="px-4 pb-2 flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion, index) => (
                  <motion.button
                    key={suggestion}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 * index }}
                    onClick={() => void send(suggestion)}
                    className="text-xs bg-secondary/90 text-secondary-foreground px-3 py-2 rounded-full hover:bg-accent transition-colors border border-border/50"
                  >
                    {suggestion}
                  </motion.button>
                ))}
              </div>
            )}

            <div className="p-3 border-t border-border/60 bg-background/40">
              <form onSubmit={(e) => { e.preventDefault(); void send(input); }} className="flex gap-2">
                <div className="flex-1 rounded-full bg-secondary/90 border border-border/60 px-4 py-2.5 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary shrink-0" />
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Спроси про треки, клипы или жанр..."
                    className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.96 }}
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="w-11 h-11 rounded-full bg-primary flex items-center justify-center disabled:opacity-50 shadow-lg"
                >
                  <Send className="h-4 w-4 text-primary-foreground" />
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
