import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiClock } from 'react-icons/fi';
import { useRamadan } from '../../context/RamadanContext';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimezoneNowMs(tz?: string): number {
  if (!tz) return Date.now();
  try {
    const nowStr = new Date().toLocaleString('en-US', { timeZone: tz });
    return new Date(nowStr).getTime();
  } catch {
    return Date.now();
  }
}

export default function RamadanCountdown() {
  const { isRamadanActive, settings, shouldAnimate } = useRamadan();
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    if (!isRamadanActive || !settings?.countdownEnabled) {
      setTimeLeft(null);
      return;
    }

    const targetStr =
      settings.countdownTargetDate || settings.startDate || '2027-02-08T00:00:00';
    const targetMs = new Date(targetStr).getTime();
    if (isNaN(targetMs)) {
      setTimeLeft(null);
      return;
    }

    const tick = () => {
      const nowMs = getTimezoneNowMs(settings.countdownTimezone);
      const diff = targetMs - nowMs;
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [
    isRamadanActive,
    settings?.countdownEnabled,
    settings?.countdownTargetDate,
    settings?.countdownTimezone,
    settings?.startDate,
  ]);

  const units = useMemo(() => {
    if (!timeLeft) return [];
    return [
      { label: 'Days', value: timeLeft.days, max: 365 },
      { label: 'Hours', value: timeLeft.hours, max: 24 },
      { label: 'Minutes', value: timeLeft.minutes, max: 60 },
      { label: 'Seconds', value: timeLeft.seconds, max: 60 },
    ];
  }, [timeLeft]);

  if (!isRamadanActive || !settings?.countdownEnabled || !timeLeft) return null;

  const style = settings.countdownStyle || 'circular';

  return (
    <div
      className={`mt-7 rounded-2xl p-4 sm:p-5 border backdrop-blur-xl transition-all ${
        style === 'glow'
          ? 'glass-light border-amber-400/50 shadow-[0_0_35px_rgba(245,158,11,0.22)]'
          : 'glass-light border-amber-500/30 shadow-glass'
      }`}
      aria-label="Ramadan Countdown"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-500 dark:text-amber-300">
          <FiClock size={14} />
          <span>{settings.countdownTitle || 'Countdown to Ramadan'}</span>
        </div>
        {settings.countdownTitleAr && (
          <span className="font-arabic text-sm text-amber-600 dark:text-amber-200/90">
            {settings.countdownTitleAr}
          </span>
        )}
      </div>

      {style === 'minimal' ? (
        <div className="flex items-center justify-center sm:justify-start gap-3 font-mono text-lg sm:text-2xl font-bold text-[var(--text-primary)]">
          {units.map((u, i) => (
            <div key={u.label} className="flex items-center gap-2">
              <span className="text-amber-500 dark:text-amber-300">
                {String(u.value).padStart(2, '0')}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                {u.label.slice(0, 1)}
              </span>
              {i < units.length - 1 && <span className="text-amber-500/40">:</span>}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {units.map((u) => {
            const radius = 26;
            const circumference = 2 * Math.PI * radius;
            const progress = Math.min(1, Math.max(0, u.value / u.max));
            const dashOffset = circumference * (1 - progress);

            return (
              <div
                key={u.label}
                className="relative flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl bg-[var(--bg-overlay)]/60 border border-amber-500/20"
              >
                {style === 'circular' && (
                  <svg
                    className="w-14 h-14 sm:w-16 sm:h-16 -rotate-90 mb-1"
                    viewBox="0 0 64 64"
                    aria-hidden="true"
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r={radius}
                      fill="none"
                      stroke="rgba(245, 158, 11, 0.14)"
                      strokeWidth="3.5"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r={radius}
                      fill="none"
                      stroke="url(#ramadanCountdownGrad)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      style={{ transition: shouldAnimate ? 'stroke-dashoffset 0.6s ease' : 'none' }}
                    />
                    <defs>
                      <linearGradient id="ramadanCountdownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fbbf24" />
                        <stop offset="100%" stopColor="#ea580c" />
                      </linearGradient>
                    </defs>
                  </svg>
                )}

                <div
                  className={
                    style === 'circular'
                      ? 'absolute top-2.5 h-14 sm:h-16 flex items-center justify-center'
                      : 'mb-1'
                  }
                >
                  <AnimatePresence mode="popLayout">
                    <motion.span
                      key={u.value}
                      initial={shouldAnimate ? { y: -6, opacity: 0 } : false}
                      animate={{ y: 0, opacity: 1 }}
                      exit={shouldAnimate ? { y: 6, opacity: 0 } : undefined}
                      transition={{ duration: 0.2 }}
                      className="font-mono font-bold text-base sm:text-xl text-[var(--text-primary)]"
                    >
                      {String(u.value).padStart(2, '0')}
                    </motion.span>
                  </AnimatePresence>
                </div>

                <span className="text-[10px] sm:text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                  {u.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
