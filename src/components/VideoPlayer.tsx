import { resolveVideoSource } from '@/lib/video-utils';

interface VideoPlayerProps {
  vkVideoId: string;
  title: string;
}

export function VideoPlayer({ vkVideoId, title }: VideoPlayerProps) {
  const source = resolveVideoSource(vkVideoId);

  if (!source) {
    return (
      <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-card border border-border flex items-center justify-center p-6 text-center">
        <div>
          <p className="text-foreground font-semibold">Клип пока нельзя встроить</p>
          <p className="text-sm text-muted-foreground mt-2">
            Добавьте корректную ссылку на RuTube клип, и ролик откроется прямо на платформе.
          </p>
          <a
            href={`https://rutube.ru/search/?query=${encodeURIComponent(title)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center mt-4 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Найти на RuTube
          </a>
        </div>
      </div>
    );
  }

  if (source.provider === 'search') {
    return (
      <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-card border border-border flex items-center justify-center p-6 text-center">
        <div>
          <p className="text-foreground font-semibold">Клип ещё не привязан к прямому источнику</p>
          <p className="text-sm text-muted-foreground mt-2">
            Для этой позиции пока не найден прямой встроенный ролик RuTube. После обновления каталога он будет открываться прямо здесь, на сайте.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-card">
      <div className="absolute top-3 left-3 z-10 rounded-full bg-background/70 backdrop-blur px-3 py-1 text-xs font-medium text-foreground">
        Клип
      </div>
      <iframe
        src={source.embedUrl}
        width="100%"
        height="100%"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; screen-wake-lock; web-share"
        frameBorder="0"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
        title={title}
      />
    </div>
  );
}
