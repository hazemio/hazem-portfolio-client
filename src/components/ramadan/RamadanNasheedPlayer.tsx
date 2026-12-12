import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMusic, FiPlay, FiPause, FiVolume2, FiVolumeX, FiX } from 'react-icons/fi';
import { useRamadan } from '../../context/RamadanContext';

function getYoutubeId(url?: string | null): string | null {
  if (!url) return null;
  if (url.includes('youtu.be/')) return url.split('youtu.be/')[1]?.split('?')[0] || null;
  if (url.includes('youtube.com/watch')) {
    return new URLSearchParams(url.split('?')[1] || '').get('v');
  }
  if (url.includes('youtube.com/embed/')) return url.split('youtube.com/embed/')[1]?.split('?')[0] || null;
  return null;
}

export default function RamadanNasheedPlayer() {
  const { isRamadanActive, settings } = useRamadan();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false); // Autoplay strictly disabled
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const [expanded, setExpanded] = useState(false);
  const [ytOpen, setYtOpen] = useState(false);

  useEffect(() => {
    if (settings?.nasheedDefaultVolume !== undefined) {
      setVolume(settings.nasheedDefaultVolume);
    }
  }, [settings?.nasheedDefaultVolume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  if (!isRamadanActive || !settings?.nasheedEnabled) return null;

  const isYoutube = settings.nasheedSourceType === 'YOUTUBE';
  const ytId = isYoutube ? getYoutubeId(settings.nasheedYoutubeUrl) : null;
  const audioSrc = !isYoutube ? settings.nasheedUrl : null;

  if (!ytId && !audioSrc) return null;

  const toggleAudio = async () => {
    if (isYoutube) {
      setYtOpen((v) => !v);
      return;
    }
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      try {
        await el.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2"
      role="region"
      aria-label="Ramadan Nasheed Audio Player"
    >
      {audioSrc && (
        <audio
          ref={audioRef}
          src={audioSrc}
          loop
          preload="none"
          onEnded={() => setPlaying(false)}
        />
      )}

      {/* Optional YouTube Mini Player (user-triggered only, never auto-played) */}
      <AnimatePresence>
        {ytOpen && ytId && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="w-72 sm:w-80 rounded-2xl overflow-hidden glass-light border border-amber-500/35 shadow-2xl"
          >
            <div className="flex items-center justify-between px-3 py-2 border-b border-amber-500/20 text-xs">
              <span className="font-semibold text-amber-400 truncate">
                {settings.nasheedTitle || 'Ramadan Nasheed'}
              </span>
              <button
                type="button"
                onClick={() => setYtOpen(false)}
                aria-label="Close Nasheed player"
                className="p-1 rounded hover:bg-amber-500/15 text-[var(--text-muted)]"
              >
                <FiX size={14} />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0&autoplay=0`}
                title={settings.nasheedTitle || 'Ramadan Nasheed'}
                className="w-full h-full"
                allow="encrypted-media"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Control Pill */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-full glass-light border border-amber-500/35 shadow-lg backdrop-blur-xl">
        <button
          type="button"
          onClick={toggleAudio}
          aria-label={playing || ytOpen ? 'Pause Nasheed' : 'Play Nasheed'}
          className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
        >
          {playing || ytOpen ? <FiPause size={14} /> : <FiPlay size={14} className="ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-left min-w-0 max-w-[140px] sm:max-w-[180px] cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] truncate">
            <FiMusic size={12} className="text-amber-400 shrink-0" />
            <span className="truncate">{settings.nasheedTitle || 'Ramadan Nasheed'}</span>
          </div>
          {settings.nasheedArtist && (
            <div className="text-[10px] text-[var(--text-muted)] truncate">
              {settings.nasheedArtist}
            </div>
          )}
        </button>

        {!isYoutube && expanded && (
          <div className="flex items-center gap-1.5 pl-2 border-l border-amber-500/20">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="text-[var(--text-secondary)] hover:text-amber-400 cursor-pointer"
            >
              {muted || volume === 0 ? <FiVolumeX size={14} /> : <FiVolume2 size={14} />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => {
                setMuted(false);
                setVolume(parseFloat(e.target.value));
              }}
              aria-label="Nasheed volume"
              className="w-16 accent-amber-500 cursor-pointer"
            />
          </div>
        )}
      </div>
    </div>
  );
}
