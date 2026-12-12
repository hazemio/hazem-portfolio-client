import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiPlay, FiSkipForward } from 'react-icons/fi';
import { RamadanVideo } from '../../types';

interface VideoPlayerModalProps {
  video: RamadanVideo | null;
  relatedVideos: RamadanVideo[];
  autoNext: boolean;
  onToggleAutoNext: () => void;
  onSelectVideo: (video: RamadanVideo) => void;
  onClose: () => void;
}

export function getYoutubeEmbedUrl(url?: string | null): string | null {
  if (!url) return null;
  let videoId = '';
  if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
  } else if (url.includes('youtube.com/watch')) {
    videoId = new URLSearchParams(url.split('?')[1] || '').get('v') || '';
  } else if (url.includes('youtube.com/embed/')) {
    videoId = url.split('youtube.com/embed/')[1]?.split('?')[0] || '';
  }
  return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?rel=0` : null;
}

export default function VideoPlayerModal({
  video,
  relatedVideos,
  autoNext,
  onToggleAutoNext,
  onSelectVideo,
  onClose,
}: VideoPlayerModalProps) {
  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [video, onClose]);

  if (!video) return null;

  const isYoutube = video.sourceType === 'YOUTUBE';
  const ytEmbed = isYoutube ? getYoutubeEmbedUrl(video.youtubeUrl) : null;

  const handleEnded = () => {
    if (!autoNext || relatedVideos.length === 0) return;
    const idx = relatedVideos.findIndex((v) => v.id === video.id);
    const next = relatedVideos[(idx + 1) % relatedVideos.length];
    if (next && next.id !== video.id) onSelectVideo(next);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={video.title}
        className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="w-full max-w-6xl glass-light rounded-3xl border border-amber-500/35 overflow-hidden shadow-2xl my-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-amber-500/20">
            <div className="min-w-0">
              <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-primary)] truncate">
                {video.title}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {video.category} {video.duration ? `• ${video.duration}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleAutoNext}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                  autoNext
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-400'
                    : 'border-[var(--border)] text-[var(--text-muted)]'
                }`}
              >
                <FiSkipForward size={13} />
                <span>Auto Next: {autoNext ? 'ON' : 'OFF'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close video player"
                className="p-2 rounded-full bg-[var(--bg-overlay)] hover:bg-amber-500/20 text-[var(--text-primary)] cursor-pointer"
              >
                <FiX size={18} />
              </button>
            </div>
          </div>

          {/* Body: Player + Related */}
          <div className="grid lg:grid-cols-3">
            <div className="lg:col-span-2 p-4 sm:p-5">
              <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black">
                {isYoutube && ytEmbed ? (
                  <iframe
                    src={ytEmbed}
                    title={video.title}
                    className="w-full h-full"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : video.videoUrl ? (
                  <video
                    key={video.id}
                    src={video.videoUrl}
                    poster={video.thumbnailUrl || undefined}
                    controls
                    playsInline
                    onEnded={handleEnded}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
                    Video source unavailable
                  </div>
                )}
              </div>
              {video.description && (
                <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {video.description}
                </p>
              )}
            </div>

            {/* Related Playlist */}
            <div className="border-t lg:border-t-0 lg:border-l border-amber-500/20 p-4 max-h-[420px] lg:max-h-[520px] overflow-y-auto space-y-2.5">
              <h4 className="font-display font-semibold text-sm text-amber-400 mb-2">
                Related Videos ({relatedVideos.length})
              </h4>
              {relatedVideos.map((rv) => {
                const active = rv.id === video.id;
                return (
                  <button
                    key={rv.id}
                    type="button"
                    onClick={() => onSelectVideo(rv)}
                    className={`w-full text-left flex items-center gap-3 p-2.5 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-500/15 border-amber-400/50'
                        : 'bg-[var(--bg-overlay)]/50 border-transparent hover:border-amber-500/30'
                    }`}
                  >
                    <div className="w-20 h-12 rounded-lg overflow-hidden bg-black/50 shrink-0 relative flex items-center justify-center">
                      {rv.thumbnailUrl ? (
                        <img
                          src={rv.thumbnailUrl}
                          alt={rv.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FiPlay className="text-amber-400" size={16} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[var(--text-primary)] line-clamp-2">
                        {rv.title}
                      </p>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        {rv.category} {rv.duration ? `• ${rv.duration}` : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
