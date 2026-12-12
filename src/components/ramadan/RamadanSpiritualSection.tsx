import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  FiBookOpen,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiVolume2,
  FiPause,
  FiFeather,
  FiHeart,
  FiSun,
} from 'react-icons/fi';
import { useRamadan } from '../../context/RamadanContext';

function pickDailyIndex(length: number): number {
  if (length <= 0) return 0;
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000,
  );
  return dayOfYear % length;
}

export default function RamadanSpiritualSection() {
  const { i18n } = useTranslation();
  const {
    isRamadanActive,
    settings,
    verses,
    hadiths,
    duas,
    quotes,
    shouldAnimate,
  } = useRamadan();
  const lang = i18n.language || 'en';
  const isTr = lang.startsWith('tr');

  // ── Verse state ────────────────────────────────────────────────────────────
  const [verseCat, setVerseCat] = useState('All');
  const [verseIdx, setVerseIdx] = useState(0);
  const [showTafsir, setShowTafsir] = useState(false);
  const [playingAudioUrl, setPlayingAudioUrl] = useState<string | null>(null);
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null);

  const filteredVerses = useMemo(() => {
    if (verseCat === 'All') return verses;
    return verses.filter((v) => v.category === verseCat);
  }, [verses, verseCat]);

  const verseCategories = useMemo(
    () => ['All', ...Array.from(new Set(verses.map((v) => v.category)))],
    [verses],
  );

  useEffect(() => {
    if (filteredVerses.length === 0) return;
    if (settings?.verseMode === 'daily') {
      setVerseIdx(pickDailyIndex(filteredVerses.length));
    } else if (settings?.verseMode === 'random') {
      setVerseIdx(Math.floor(Math.random() * filteredVerses.length));
    } else {
      setVerseIdx(0);
    }
  }, [filteredVerses.length, settings?.verseMode]);

  useEffect(() => {
    if (settings?.verseMode !== 'auto-rotate' || filteredVerses.length <= 1) return;
    const sec = Math.max(5, settings.verseAutoRotateSec || 30);
    const id = setInterval(() => {
      setVerseIdx((prev) => (prev + 1) % filteredVerses.length);
    }, sec * 1000);
    return () => clearInterval(id);
  }, [settings?.verseMode, settings?.verseAutoRotateSec, filteredVerses.length]);

  // ── Hadith state ───────────────────────────────────────────────────────────
  const [hadithIdx, setHadithIdx] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    if (hadiths.length === 0) return;
    if (settings?.hadithMode === 'daily') {
      setHadithIdx(pickDailyIndex(hadiths.length));
    } else if (settings?.hadithMode === 'random') {
      setHadithIdx(Math.floor(Math.random() * hadiths.length));
    } else {
      setHadithIdx(0);
    }
  }, [hadiths.length, settings?.hadithMode]);

  useEffect(() => {
    if (settings?.hadithMode !== 'auto-rotate' || hadiths.length <= 1) return;
    const sec = Math.max(5, settings.hadithAutoRotateSec || 35);
    const id = setInterval(() => {
      setHadithIdx((prev) => (prev + 1) % hadiths.length);
    }, sec * 1000);
    return () => clearInterval(id);
  }, [settings?.hadithMode, settings?.hadithAutoRotateSec, hadiths.length]);

  // ── Dua state ──────────────────────────────────────────────────────────────
  const [duaCat, setDuaCat] = useState<string>('all');
  const duaTabs = [
    { key: 'all', label: 'All' },
    { key: 'morning', label: 'Morning' },
    { key: 'evening', label: 'Evening' },
    { key: 'ramadan', label: 'Ramadan Dua' },
    { key: 'iftar', label: 'Breaking Fast' },
    { key: 'night', label: 'Night Dua' },
  ];
  const filteredDuas = useMemo(() => {
    if (duaCat === 'all') return duas;
    return duas.filter((d) => d.category === duaCat);
  }, [duas, duaCat]);

  // ── Quotes state ───────────────────────────────────────────────────────────
  const [quoteCat, setQuoteCat] = useState('All');
  const [quoteIdx, setQuoteIdx] = useState(0);
  const quoteCategories = useMemo(
    () => ['All', ...Array.from(new Set(quotes.map((q) => q.category)))],
    [quotes],
  );
  const filteredQuotes = useMemo(() => {
    if (quoteCat === 'All') return quotes;
    return quotes.filter((q) => q.category === quoteCat);
  }, [quotes, quoteCat]);

  useEffect(() => {
    if (filteredQuotes.length > 0) {
      setQuoteIdx((prev) => prev % filteredQuotes.length);
    }
  }, [filteredQuotes.length]);

  // Audio playback helper
  const toggleAudio = (url?: string | null) => {
    if (!url) return;
    if (playingAudioUrl === url && audioEl) {
      audioEl.pause();
      setPlayingAudioUrl(null);
      return;
    }
    if (audioEl) {
      audioEl.pause();
    }
    const nextAudio = new Audio(url);
    nextAudio.onended = () => setPlayingAudioUrl(null);
    nextAudio.play().catch(() => setPlayingAudioUrl(null));
    setAudioEl(nextAudio);
    setPlayingAudioUrl(url);
  };

  useEffect(() => {
    return () => {
      if (audioEl) audioEl.pause();
    };
  }, [audioEl]);

  if (!isRamadanActive || !settings) return null;

  const hasAny =
    (settings.verseSectionEnabled && verses.length > 0) ||
    (settings.hadithSectionEnabled && hadiths.length > 0) ||
    (settings.duaSectionEnabled && duas.length > 0) ||
    (settings.quotesSectionEnabled && quotes.length > 0);

  if (!hasAny) return null;

  const currentVerse = filteredVerses[verseIdx % Math.max(1, filteredVerses.length)];
  const currentHadith = hadiths[hadithIdx % Math.max(1, hadiths.length)];
  const currentQuote = filteredQuotes[quoteIdx % Math.max(1, filteredQuotes.length)];

  return (
    <section
      id="ramadan-experience"
      aria-label="Ramadan Spiritual Reflections"
      className="section-padding relative overflow-hidden"
    >
      <div className="container-custom relative z-10 space-y-12">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-light border border-amber-500/35 text-amber-500 dark:text-amber-300 font-mono text-xs font-semibold mb-4">
            <span>🌙</span>
            <span>Ramadan Reflections • نفحات رمضانية</span>
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl text-[var(--text-primary)]">
            Spiritual <span className="gradient-text">Guidance &amp; Light</span>
          </h2>
          <p className="text-[var(--text-secondary)] mt-3 text-sm sm:text-base">
            Daily Quranic verses, Prophetic traditions, authentic supplications, and reflections curated for the blessed month.
          </p>
        </div>

        {/* 1. Daily Quran Verse & Daily Hadith Grid */}
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Daily Quran Verse */}
          {settings.verseSectionEnabled && currentVerse && (
            <motion.article
              initial={shouldAnimate ? { opacity: 0, y: 24 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden glass-light border border-amber-500/30 p-6 sm:p-8 flex flex-col justify-between shadow-glass"
            >
              {currentVerse.backgroundImageUrl && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-cover bg-center opacity-15 pointer-events-none"
                  style={{ backgroundImage: `url(${currentVerse.backgroundImageUrl})` }}
                />
              )}

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                      <FiBookOpen size={16} />
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
                        Daily Quran Verse
                      </h3>
                      <p className="text-xs text-amber-500 dark:text-amber-300">
                        {currentVerse.surahName} {currentVerse.surahNameAr ? `• ${currentVerse.surahNameAr}` : ''} ({currentVerse.ayahNumber})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {verseCategories.length > 2 && (
                      <select
                        value={verseCat}
                        onChange={(e) => {
                          setVerseCat(e.target.value);
                          setVerseIdx(0);
                        }}
                        aria-label="Filter verse category"
                        className="text-xs rounded-lg px-2 py-1 bg-[var(--bg-overlay)] border border-[var(--border)] text-[var(--text-secondary)]"
                      >
                        {verseCategories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    )}
                    {currentVerse.audioUrl && (
                      <button
                        type="button"
                        onClick={() => toggleAudio(currentVerse.audioUrl)}
                        aria-label="Listen to verse audio"
                        className="p-2 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 transition-colors cursor-pointer"
                      >
                        {playingAudioUrl === currentVerse.audioUrl ? (
                          <FiPause size={14} />
                        ) : (
                          <FiVolume2 size={14} />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentVerse.id}
                    initial={shouldAnimate ? { opacity: 0, y: 10 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldAnimate ? { opacity: 0, y: -10 } : undefined}
                    transition={{ duration: 0.25 }}
                  >
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-xl sm:text-2xl md:text-[26px] text-amber-600 dark:text-amber-200 text-right leading-[2.1] mb-4"
                    >
                      ﴿ {currentVerse.arabicText} ﴾
                    </p>
                    <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed mb-3">
                      “{isTr && currentVerse.translationTr ? currentVerse.translationTr : currentVerse.translation}”
                    </p>
                  </motion.div>
                </AnimatePresence>

                {(currentVerse.tafsir || currentVerse.tafsirTr) && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setShowTafsir((s) => !s)}
                      className="text-xs font-semibold text-amber-500 dark:text-amber-300 hover:underline cursor-pointer"
                    >
                      {showTafsir ? 'Hide Tafsir' : 'Read Tafsir'}
                    </button>
                    {showTafsir && (
                      <p className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)] p-3 rounded-xl bg-[var(--bg-overlay)]/70 border border-amber-500/15">
                        {isTr && currentVerse.tafsirTr ? currentVerse.tafsirTr : currentVerse.tafsir}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {filteredVerses.length > 1 && (
                <div className="relative z-10 flex items-center justify-between pt-5 mt-5 border-t border-amber-500/15">
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {(verseIdx % filteredVerses.length) + 1} / {filteredVerses.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setVerseIdx((i) => (i - 1 + filteredVerses.length) % filteredVerses.length)
                      }
                      aria-label="Previous verse"
                      className="p-1.5 rounded-lg border border-[var(--border)] hover:border-amber-400/50 text-[var(--text-secondary)] cursor-pointer"
                    >
                      <FiChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setVerseIdx(Math.floor(Math.random() * filteredVerses.length))
                      }
                      aria-label="Random verse"
                      className="p-1.5 rounded-lg border border-[var(--border)] hover:border-amber-400/50 text-[var(--text-secondary)] cursor-pointer"
                    >
                      <FiRefreshCw size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setVerseIdx((i) => (i + 1) % filteredVerses.length)}
                      aria-label="Next verse"
                      className="p-1.5 rounded-lg border border-[var(--border)] hover:border-amber-400/50 text-[var(--text-secondary)] cursor-pointer"
                    >
                      <FiChevronRight size={15} />
                    </button>
                  </div>
                </div>
              )}
            </motion.article>
          )}

          {/* Daily Hadith */}
          {settings.hadithSectionEnabled && currentHadith && (
            <motion.article
              initial={shouldAnimate ? { opacity: 0, y: 24 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden glass-light border border-amber-500/30 p-6 sm:p-8 flex flex-col justify-between shadow-glass"
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                      <FiFeather size={16} />
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
                        Daily Hadith
                      </h3>
                      <p className="text-xs text-emerald-500 dark:text-emerald-300">
                        {currentHadith.narrator} • {currentHadith.source}
                      </p>
                    </div>
                  </div>
                  <span className="tag text-[11px]">{currentHadith.category}</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentHadith.id}
                    initial={shouldAnimate ? { opacity: 0, y: 10 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldAnimate ? { opacity: 0, y: -10 } : undefined}
                    transition={{ duration: 0.25 }}
                  >
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-lg sm:text-xl text-amber-600 dark:text-amber-200 text-right leading-[2] mb-4"
                    >
                      {currentHadith.arabicText}
                    </p>
                    <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed mb-3">
                      “{isTr && currentHadith.translationTr ? currentHadith.translationTr : currentHadith.translation}”
                    </p>
                  </motion.div>
                </AnimatePresence>

                {(currentHadith.explanation || currentHadith.explanationTr) && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setShowExplanation((s) => !s)}
                      className="text-xs font-semibold text-emerald-500 dark:text-emerald-300 hover:underline cursor-pointer"
                    >
                      {showExplanation ? 'Hide Commentary' : 'Read Commentary'}
                    </button>
                    {showExplanation && (
                      <p className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)] p-3 rounded-xl bg-[var(--bg-overlay)]/70 border border-emerald-500/15">
                        {isTr && currentHadith.explanationTr
                          ? currentHadith.explanationTr
                          : currentHadith.explanation}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {hadiths.length > 1 && (
                <div className="relative z-10 flex items-center justify-between pt-5 mt-5 border-t border-amber-500/15">
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {(hadithIdx % hadiths.length) + 1} / {hadiths.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setHadithIdx((i) => (i - 1 + hadiths.length) % hadiths.length)
                      }
                      aria-label="Previous hadith"
                      className="p-1.5 rounded-lg border border-[var(--border)] hover:border-amber-400/50 text-[var(--text-secondary)] cursor-pointer"
                    >
                      <FiChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHadithIdx(Math.floor(Math.random() * hadiths.length))}
                      aria-label="Random hadith"
                      className="p-1.5 rounded-lg border border-[var(--border)] hover:border-amber-400/50 text-[var(--text-secondary)] cursor-pointer"
                    >
                      <FiRefreshCw size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHadithIdx((i) => (i + 1) % hadiths.length)}
                      aria-label="Next hadith"
                      className="p-1.5 rounded-lg border border-[var(--border)] hover:border-amber-400/50 text-[var(--text-secondary)] cursor-pointer"
                    >
                      <FiChevronRight size={15} />
                    </button>
                  </div>
                </div>
              )}
            </motion.article>
          )}
        </div>

        {/* 2. Daily Dua Section */}
        {settings.duaSectionEnabled && duas.length > 0 && (
          <div className="glass-light rounded-3xl border border-amber-500/30 p-6 sm:p-8 shadow-glass">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
                  <FiHeart size={17} />
                </span>
                <div>
                  <h3 className="font-display font-bold text-xl text-[var(--text-primary)]">
                    Daily Duas &amp; Supplications
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Morning, Evening, Ramadan, Breaking Fast &amp; Night Duas
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Dua categories">
                {duaTabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={duaCat === tab.key}
                    onClick={() => setDuaCat(tab.key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      duaCat === tab.key
                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-semibold shadow-sm'
                        : 'bg-[var(--bg-overlay)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {filteredDuas.map((dua) => (
                <div
                  key={dua.id}
                  className="rounded-2xl p-5 bg-[var(--bg-overlay)]/65 border border-amber-500/20 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h4 className="font-display font-semibold text-sm sm:text-base text-[var(--text-primary)]">
                        {isTr && dua.titleTr ? dua.titleTr : dua.title}
                      </h4>
                      <span className="tag text-[10px] uppercase">{dua.category}</span>
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-lg sm:text-xl text-amber-600 dark:text-amber-200 text-right leading-[2] mb-2"
                    >
                      {dua.arabicText}
                    </p>
                    {dua.transliteration && (
                      <p className="text-xs italic text-[var(--text-muted)] mb-1.5">
                        {dua.transliteration}
                      </p>
                    )}
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                      {isTr && dua.translationTr ? dua.translationTr : dua.translation}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-amber-500/10 text-[11px] text-[var(--text-muted)]">
                    <span>{dua.reference || 'Authentic Supplication'}</span>
                    {dua.audioUrl && (
                      <button
                        type="button"
                        onClick={() => toggleAudio(dua.audioUrl)}
                        className="inline-flex items-center gap-1 text-amber-400 hover:underline cursor-pointer"
                      >
                        {playingAudioUrl === dua.audioUrl ? <FiPause size={12} /> : <FiVolume2 size={12} />}
                        <span>Listen</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Islamic Quotes Banner */}
        {settings.quotesSectionEnabled && currentQuote && (
          <div className="glass-light rounded-3xl border border-amber-500/30 p-6 sm:p-8 text-center relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-500 dark:text-amber-300">
                <FiSun size={14} />
                <span>Islamic Inspiration • {currentQuote.category}</span>
              </div>
              <div className="flex items-center gap-2">
                {quoteCategories.length > 2 && (
                  <select
                    value={quoteCat}
                    onChange={(e) => {
                      setQuoteCat(e.target.value);
                      setQuoteIdx(0);
                    }}
                    aria-label="Quote category"
                    className="text-xs rounded-lg px-2 py-1 bg-[var(--bg-overlay)] border border-[var(--border)] text-[var(--text-secondary)]"
                  >
                    {quoteCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                )}
                {filteredQuotes.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setQuoteIdx((i) => (i + 1) % filteredQuotes.length)
                    }
                    className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-amber-500/15 text-amber-500 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 cursor-pointer"
                  >
                    <FiRefreshCw size={12} />
                    <span>Next Quote</span>
                  </button>
                )}
              </div>
            </div>

            <blockquote className="max-w-3xl mx-auto">
              <p className="font-display text-lg sm:text-2xl font-semibold text-[var(--text-primary)] leading-relaxed">
                “{isTr && currentQuote.quoteTr ? currentQuote.quoteTr : currentQuote.quote}”
              </p>
              {currentQuote.quoteAr && (
                <p dir="rtl" lang="ar" className="font-arabic text-lg text-amber-500 dark:text-amber-300 mt-2">
                  {currentQuote.quoteAr}
                </p>
              )}
              {currentQuote.author && (
                <footer className="mt-3 text-xs sm:text-sm font-mono text-[var(--text-muted)]">
                  — {currentQuote.author}
                </footer>
              )}
            </blockquote>
          </div>
        )}
      </div>
    </section>
  );
}
