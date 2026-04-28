import { useVideoClips, toPlayerTrack, DbTrack } from '@/hooks/use-tracks';
import { VideoCard } from '@/components/VideoCard';
import { FullScreenVideo } from '@/components/FullScreenVideo';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Film } from 'lucide-react';

export default function ClipsPage() {
  const { data: clips = [], isLoading } = useVideoClips();
  const [selectedClip, setSelectedClip] = useState<DbTrack | null>(null);

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 pb-32 space-y-6 relative">
      {/* Decorative background */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-purple-900/20 to-transparent pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative">
        <div className="flex items-center gap-3 mb-2">
          <Film className="h-8 w-8 text-primary" />
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Клипы</h1>
        </div>
        <p className="text-sm sm:text-base text-muted-foreground">Смотри подборки клипов и свои добавленные ролики прямо на платформе</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 relative">
        {clips.map((clip, i) => (
          <motion.div key={clip.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <VideoCard
              clip={{ ...toPlayerTrack(clip), vkVideoId: clip.vk_video_id! }}
              onClick={() => setSelectedClip(clip)}
            />
          </motion.div>
        ))}
      </div>

      {clips.length === 0 && (
        <div className="text-center py-12">
          <Film className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Клипов пока нет</p>
          <p className="text-sm text-muted-foreground mt-2">Добавьте клип в профиле, и он сразу появится здесь.</p>
        </div>
      )}

      <FullScreenVideo clip={selectedClip} onClose={() => setSelectedClip(null)} />
    </div>
  );
}
