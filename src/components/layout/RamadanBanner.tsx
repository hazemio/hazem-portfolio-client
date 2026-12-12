import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiMoon, FiClock, FiExternalLink } from 'react-icons/fi';
import { useRamadan } from '../../context/RamadanContext';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function RamadanBanner() {
  const { i18n } = useTranslation();
  const { isRamadanActive, settings, shouldAnimate } = useRamadan();
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    if (!isRamadanActive || !settings?.countdownEnabled) {
      setTimeLeft(null);
      return;
    }
    const targetStr = settings.countdownTargetDate || settings.startDate || '2027-02-08T00:00:00';
    const targetMs = new Date(targetStr).getTime();
    if (isNaN(targetMs)) {
      setTimeLeft(null);
      return;
    }

    const update = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setTimeLeft(null);
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [isRamadanActive, settings?.countdownEnabled, settings?.countdownTargetDate, settings?.startDate]);

  if (!isRamadanActive || !settings?.bannerEnabled) return null;

  const lang = i18n.language || 'en';
  const bannerText =
    lang.startsWith('tr') && settings.bannerTextTr
      ? settings.bannerTextTr
      : lang.startsWith('ar') && settings.bannerTextAr
      ? settings.bannerTextAr
      : settings.bannerText || 'Ramadan Mubarak! 🌙 | رمضان مبارك';

  const mode = settings.bannerMode || 'glass';

  const motionProps = !shouldAnimate
    ? {}
    : mode === 'fade'
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.7 } }
    : mode === 'slide'
    ? { initial: { x: -40, opacity: 0 }, animate: { x: 0, opacity: 1 }, transition: { duration: 0.6, ease: 'easeOut' as const } }
    : { initial: { opacity: 0, y: -24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, ease: 'easeOut' as const } };

  const containerStyle =
    mode === 'glass'
      ? 'bg-gradient-to-r from-emerald-950/85 via-slate-900/90 to-amber-950/85 backdrop-blur-xl border-b border-amber-400/30'
      : 'bg-gradient-to-r from-[#064e3b]/95 via-[#0b132b]/95 to-[#78350f]/95 border-b border-amber-500/30';

  const content = (
    <div className="container-custom flex flex-wrap items-center justify-between gap-2.5">
      {mode === 'ticker' ? (
        <div className="flex-1 overflow-hidden min-w-[200px]">
          <div className="animate-ramadan-ticker gap-10 text-amber-200 font-medium tracking-wide">
            <span>🌙 {bannerText}</span>
            <span aria-hidden="true">✦ {settings.bannerTextAr || bannerText}</span>
            <span aria-hidden="true">🌙 {bannerText}</span>
            <span aria-hidden="true">✦ {settings.bannerTextAr || bannerText}</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 font-medium min-w-0">
          <span className="p-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 shrink-0">
            <FiMoon size={13} />
          </span>
          <span className="tracking-wide text-amber-100 truncate">{bannerText}</span>
          {settings.bannerLink && (
            <a
              href={settings.bannerLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 underline underline-offset-2 shrink-0"
            >
              <FiExternalLink size={12} />
            </a>
          )}
        </div>
      )}

      {settings.countdownEnabled && timeLeft && (
        <div
          aria-label="Ramadan countdown"
          className="flex items-center gap-2 font-mono text-[11px] bg-black/40 px-3 py-1 rounded-full border border-amber-500/30 text-amber-200 shrink-0"
        >
          <FiClock size={12} className="text-amber-400" />
          <div className="flex items-center gap-1.5">
            <span className="font-bold">{timeLeft.days}d</span>:
            <span className="font-bold">{String(timeLeft.hours).padStart(2, '0')}h</span>:
            <span className="font-bold">{String(timeLeft.minutes).padStart(2, '0')}m</span>:
            <span className="font-bold text-amber-400">{String(timeLeft.seconds).padStart(2, '0')}s</span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      <motion.div
        {...motionProps}
        role="region"
        aria-label="Ramadan announcement banner"
        className={`w-full text-amber-100 text-xs py-2 px-3 sm:px-4 shadow-lg relative z-[60] ${containerStyle}`}
      >
        {content}
      </motion.div>
    </AnimatePresence>
  );
}
