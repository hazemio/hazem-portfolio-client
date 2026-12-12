import { useEffect, useState, useMemo } from 'react';
import { FiMapPin, FiClock, FiCompass } from 'react-icons/fi';
import { useRamadan } from '../../context/RamadanContext';

interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

const PRAYER_LIST: Array<{ key: keyof PrayerTimings; label: string; ar: string }> = [
  { key: 'Fajr', label: 'Fajr', ar: 'الفجر' },
  { key: 'Sunrise', label: 'Sunrise', ar: 'الشروق' },
  { key: 'Dhuhr', label: 'Dhuhr', ar: 'الظهر' },
  { key: 'Asr', label: 'Asr', ar: 'العصر' },
  { key: 'Maghrib', label: 'Maghrib', ar: 'المغرب' },
  { key: 'Isha', label: 'Isha', ar: 'العشاء' },
];

export default function PrayerTimesSection() {
  const { isRamadanActive, settings } = useRamadan();
  const [timings, setTimings] = useState<PrayerTimings | null>(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [hijriDate, setHijriDate] = useState('');

  useEffect(() => {
    if (!isRamadanActive || !settings?.prayerTimesEnabled) return;

    let cancelled = false;
    const method = settings.prayerMethod || 5;
    const city = settings.prayerCity || 'Cairo';
    const country = settings.prayerCountry || 'Egypt';

    const fetchByCity = async () => {
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(
            city,
          )}&country=${encodeURIComponent(country)}&method=${method}`,
        );
        const json = await res.json();
        if (!cancelled && json?.data?.timings) {
          setTimings(json.data.timings);
          setLocationLabel(`${city}, ${country}`);
          const h = json.data.date?.hijri;
          if (h) setHijriDate(`${h.day} ${h.month?.en} ${h.year} AH`);
        }
      } catch {
        // fail gracefully
      }
    };

    const fetchByCoords = async (lat: number, lon: number) => {
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=${method}`,
        );
        const json = await res.json();
        if (!cancelled && json?.data?.timings) {
          setTimings(json.data.timings);
          setLocationLabel(json.data.meta?.timezone || `${city}, ${country}`);
          const h = json.data.date?.hijri;
          if (h) setHijriDate(`${h.day} ${h.month?.en} ${h.year} AH`);
        }
      } catch {
        fetchByCity();
      }
    };

    if (settings.prayerAutoDetect && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchByCoords(pos.coords.latitude, pos.coords.longitude),
        () => fetchByCity(),
        { timeout: 4000 },
      );
    } else {
      fetchByCity();
    }

    return () => {
      cancelled = true;
    };
  }, [
    isRamadanActive,
    settings?.prayerTimesEnabled,
    settings?.prayerAutoDetect,
    settings?.prayerCity,
    settings?.prayerCountry,
    settings?.prayerMethod,
  ]);

  const nextPrayerKey = useMemo(() => {
    if (!timings) return null;
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    for (const p of PRAYER_LIST) {
      const raw = timings[p.key]?.split(' ')[0];
      if (!raw) continue;
      const [hh, mm] = raw.split(':').map(Number);
      if (!isNaN(hh) && !isNaN(mm) && hh * 60 + mm > nowMin) {
        return p.key;
      }
    }
    return 'Fajr';
  }, [timings]);

  if (!isRamadanActive || !settings?.prayerTimesEnabled || !timings) return null;

  return (
    <section
      id="ramadan-prayer-times"
      aria-label="Daily Prayer Times"
      className="py-12 sm:py-16 relative"
    >
      <div className="container-custom">
        <div className="glass-light rounded-3xl border border-amber-500/30 p-6 sm:p-8 shadow-glass">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-500 dark:text-amber-300 mb-1">
                <FiCompass size={13} />
                <span>Prayer Schedule • مواقيت الصلاة</span>
              </div>
              <h3 className="font-display font-bold text-2xl text-[var(--text-primary)]">
                Daily Prayer Times
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
              {locationLabel && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-overlay)] border border-[var(--border)]">
                  <FiMapPin size={12} className="text-amber-400" />
                  <span>{locationLabel}</span>
                </span>
              )}
              {hijriDate && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-500 dark:text-amber-300 font-medium">
                  <FiClock size={12} />
                  <span>{hijriDate}</span>
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {PRAYER_LIST.map((p) => {
              const isNext = nextPrayerKey === p.key;
              const timeVal = timings[p.key]?.split(' ')[0] || '--:--';
              return (
                <div
                  key={p.key}
                  className={`rounded-2xl p-4 text-center border transition-all ${
                    isNext
                      ? 'bg-gradient-to-b from-amber-500/20 to-emerald-900/20 border-amber-400/60 shadow-[0_0_25px_rgba(245,158,11,0.2)]'
                      : 'bg-[var(--bg-overlay)]/65 border-[var(--border)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-[var(--text-secondary)]">{p.label}</span>
                    <span className="font-arabic-sans text-amber-500 dark:text-amber-300">
                      {p.ar}
                    </span>
                  </div>
                  <div className="font-mono font-bold text-xl sm:text-2xl text-[var(--text-primary)] my-1">
                    {timeVal}
                  </div>
                  {isNext && (
                    <span className="inline-block text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold">
                      Next
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
