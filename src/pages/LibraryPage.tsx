import { useTracks, toPlayerTrack } from '@/hooks/use-tracks';
import { TrackRow } from '@/components/TrackRow';
import { Music, ListMusic, Clock, Heart } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import { useUserLibrary } from '@/hooks/use-user-library';

type Tab = 'tracks' | 'recent' | 'favorites';

export default function LibraryPage() {
  const { data: tracks = [] } = useTracks();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [tab, setTab] = useState<Tab>('tracks');
  const { favorites, history } = useUserLibrary(user?.id);

  const tabs: { id: Tab; label: string; icon: ReactNode; description: string }[] = [
    { id: 'tracks', label: 'Треки', icon: <Music className="h-4 w-4" />, description: 'Весь каталог платформы' },
    { id: 'favorites', label: 'Избранное', icon: <Heart className="h-4 w-4" />, description: 'Личные сохранённые позиции' },
    { id: 'recent', label: 'Недавние', icon: <Clock className="h-4 w-4" />, description: 'Последние прослушивания' },
  ];

  const openTab = (nextTab: Tab) => {
    if ((nextTab === 'favorites' || nextTab === 'recent') && !user) {
      navigate('/auth');
      return;
    }

    setTab(nextTab);
  };

  return (
    <div className="p-4 sm:p-6 pb-32 space-y-4 sm:space-y-5">
      <section className="relative overflow-hidden rounded-[1.25rem] bg-[linear-gradient(135deg,rgba(20,184,166,0.14),rgba(190,24,93,0.12),rgba(15,23,42,0.72))] px-4 py-3.5 sm:px-5 sm:py-3.5 shadow-[0_16px_44px_rgba(3,7,18,0.22)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_24%),radial-gradient(circle_at_82%_24%,rgba(244,63,94,0.14),transparent_28%)]" />
        <div className="relative flex items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.28em] text-primary/90">
              <ListMusic className="h-3.5 w-3.5" />
              Медиатека
            </div>
            <h1 className="mt-2.5 text-lg sm:text-[1.45rem] font-bold text-foreground">Медиатека в одном потоке</h1>
            <p className="mt-1 text-[12px] sm:text-sm text-foreground/66">Компактный каталог с быстрым доступом к трекам.</p>
          </div>
          <div className="flex min-w-[104px] flex-col rounded-[1rem] bg-black/10 px-3 py-2 text-right backdrop-blur-md">
            <span className="text-[10px] uppercase tracking-[0.24em] text-rose-300/90">Каталог</span>
            <span className="mt-1 text-lg font-semibold text-foreground">{tracks.length}</span>
            <span className="text-[11px] text-foreground/56">треков</span>
          </div>
        </div>
      </section>

      <section className="rounded-[1.25rem] bg-card/72 p-2 sm:p-2.5 backdrop-blur-xl shadow-[0_16px_42px_rgba(3,7,18,0.18)]">
        <div className={`flex ${isMobile ? 'gap-2 overflow-x-auto pb-1 snap-x snap-mandatory' : 'gap-2 flex-wrap'}`}>
          {tabs.map((tabItem) => (
            <button
              key={tabItem.id}
              onClick={() => openTab(tabItem.id)}
              title={tabItem.description}
              className={`flex min-w-fit items-center gap-2 rounded-[0.95rem] px-3.5 py-2.5 text-[13px] font-medium transition-all snap-start ${
                tab === tabItem.id
                  ? 'border border-white/10 bg-[linear-gradient(135deg,rgba(16,185,129,0.96),rgba(14,165,165,0.88),rgba(190,24,93,0.82))] text-white shadow-[0_14px_32px_rgba(16,185,129,0.18)]'
                  : 'bg-secondary/82 text-secondary-foreground hover:bg-accent'
              }`}
            >
              {tabItem.icon}
              <span>{tabItem.label}</span>
            </button>
          ))}
        </div>
      </section>

      {tab === 'tracks' && (
        <section className="rounded-[1.3rem] bg-card/76 p-2 sm:p-2.5 backdrop-blur-xl shadow-[0_22px_56px_rgba(3,7,18,0.22)]">
          <div className="flex items-center justify-between px-2.5 pb-2 sm:px-3">
            <div>
              <p className="text-sm font-semibold text-foreground">Все треки</p>
              <p className="text-[11px] text-muted-foreground">Стабильный список без плавающих платформ на мобильной версии</p>
            </div>
            <div className="rounded-full bg-black/10 px-2.5 py-1 text-[11px] text-foreground/70">
              {tracks.length} позиций
            </div>
          </div>
          <div className="space-y-1">
            {tracks.map((track, index) => (
              <TrackRow key={track.id} track={toPlayerTrack(track)} index={index} />
            ))}
          </div>
        </section>
      )}

      {tab === 'favorites' && (
        favorites.length > 0 ? (
          <section className="rounded-[1.3rem] bg-card/76 p-2 sm:p-2.5 backdrop-blur-xl shadow-[0_22px_56px_rgba(3,7,18,0.22)]">
            <div className="flex items-center justify-between px-2.5 pb-2 sm:px-3">
              <div>
                <p className="text-sm font-semibold text-foreground">Избранные треки</p>
                <p className="text-[11px] text-muted-foreground">Собраны из сердечек по всей платформе</p>
              </div>
              <div className="rounded-full bg-black/10 px-2.5 py-1 text-[11px] text-foreground/70">
                {favorites.length} позиций
              </div>
            </div>
            <div className="space-y-1">
              {favorites.map((track, index) => (
                <TrackRow key={track.id} track={track} index={index} />
              ))}
            </div>
          </section>
        ) : (
          <section className="rounded-[1.3rem] bg-card/76 p-5 text-center backdrop-blur-xl shadow-[0_22px_56px_rgba(3,7,18,0.22)]">
            <Heart className="h-12 w-12 text-primary/85 mx-auto mb-4" />
            <p className="text-base font-semibold text-foreground">Избранное пока пустое</p>
            <p className="mt-2 text-sm text-muted-foreground">Добавляйте треки через сердечко, и подборка сразу появится здесь.</p>
          </section>
        )
      )}

      {tab === 'recent' && (
        history.length > 0 ? (
          <section className="rounded-[1.3rem] bg-card/76 p-2 sm:p-2.5 backdrop-blur-xl shadow-[0_22px_56px_rgba(3,7,18,0.22)]">
            <div className="flex items-center justify-between px-2.5 pb-2 sm:px-3">
              <div>
                <p className="text-sm font-semibold text-foreground">Недавние прослушивания</p>
                <p className="text-[11px] text-muted-foreground">Последние треки из активного плеера</p>
              </div>
              <div className="rounded-full bg-black/10 px-2.5 py-1 text-[11px] text-foreground/70">
                {history.length} запусков
              </div>
            </div>
            <div className="space-y-1">
              {history.map((entry, index) => (
                <TrackRow key={entry.id} track={entry.track} index={index} />
              ))}
            </div>
          </section>
        ) : (
          <section className="rounded-[1.3rem] bg-card/76 p-5 text-center backdrop-blur-xl shadow-[0_22px_56px_rgba(3,7,18,0.22)]">
            <Clock className="h-12 w-12 text-primary/85 mx-auto mb-4" />
            <p className="text-base font-semibold text-foreground">История пока пустая</p>
            <p className="mt-2 text-sm text-muted-foreground">Как только вы начнёте слушать треки, эта вкладка покажет последние запуски.</p>
          </section>
        )
      )}
    </div>
  );
}
