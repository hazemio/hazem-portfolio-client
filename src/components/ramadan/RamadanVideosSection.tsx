import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiPlay, FiSearch, FiStar, FiList, FiVideo } from 'react-icons/fi';
import { useRamadan } from '../../context/RamadanContext';
import { RamadanVideo } from '../../types';
import VideoPlayerModal from './VideoPlayerModal';

function getYoutubeThumb(url?: string | null): string | null {
  if (!url) return null;
  let id = '';
  if (url.includes('youtu.be/')) id = url.split('youtu.be/')[1]?.split('?')[0] || '';
  else if (url.includes('youtube.com/watch'))
    id = new URLSearchParams(url.split('?')[1] || '').get('v') || '';
  else if (url.includes('youtube.com/embed/'))
    id = url.split('youtube.com/embed/')[1]?.split('?')[0] || '';
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export default function RamadanVideosSection() {
  const { i18n } = useTranslation();
  const { isRamadanActive, settings, videos, shouldAnimate } = useRamadan();
  const isTr = (i18n.language || 'en').startsWith('tr');

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [activeVideo, setActiveVideo] = useState<RamadanVideo | null>(null);
  const [autoNext, setAutoNext] = useState(true);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(videos.map((v) => v.category)))],
    [videos],
  );

  const filtered = useMemo(() => {
    return videos.filter((v) => {
      const matchCat = category === 'All' || v.category === category;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        v.title.toLowerCase().includes(q) ||
        (v.description || '').toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [videos, category, search]);

  const perPage = Math.max(1, settings?.videosPerPage || 6);
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = useMemo(
    () => filtered.slice((page - 1) * perPage, page * perPage),
    [filtered, page, perPage],
  );

  if (!isRamadanActive || !settings?.videosSectionEnabled || videos.length === 0) {
    return null;
  }

  return (
    <section
      id="ramadan-videos"
      aria-label="Ramadan Videos"
      className="section-padding relative"
    >
      <div className="container-custom">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-light border border-amber-500/35 text-amber-500 dark:text-amber-300 font-mono text-xs font-semibold mb-3">
              <FiVideo size={13} />
              <span>Ramadan Media • مرئيات رمضانية</span>
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[var(--text-primary)]">
              Curated <span className="gradient-text">Ramadan Videos</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search */}
            <div className="relative">
              <FiSearch
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search videos..."
                aria-label="Search Ramadan videos"
                className="input-field pl-9 py-2 text-xs w-48 sm:w-56"
              />
            </div>

            {/* Playlist Mode */}
            {filtered.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setAutoNext(true);
                  setActiveVideo(filtered[0]);
                }}
                className="btn-primary py-2 px-4 text-xs rounded-xl flex items-center gap-1.5"
              >
                <FiList size={14} />
                <span>Play All</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter */}
        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCategory(c);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  category === c
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-semibold'
                    : 'glass-light border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Video Grid */}
        {paginated.length === 0 ? (
          <div className="glass-light rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
            No videos matched your search.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginated.map((v) => {
              const thumb = v.thumbnailUrl || getYoutubeThumb(v.youtubeUrl);
              const title = isTr && v.titleTr ? v.titleTr : v.title;
              const desc = isTr && v.descriptionTr ? v.descriptionTr : v.description;

              return (
                <motion.article
                  key={v.id}
                  initial={shouldAnimate ? { opacity: 0, y: 20 } : false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="group glass-light rounded-2xl border border-amber-500/25 overflow-hidden card-hover flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setActiveVideo(v)}
                    aria-label={`Play ${title}`}
                    className="relative aspect-video w-full bg-slate-900 overflow-hidden cursor-pointer"
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-950 to-slate-950 text-amber-400">
                        <FiVideo size={32} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-amber-500/90 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <FiPlay size={20} className="ml-0.5" />
                      </span>
                    </div>
                    {v.featured && (
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold">
                        <FiStar size={10} /> Featured
                      </span>
                    )}
                    {v.duration && (
                      <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-white font-mono text-[10px]">
                        {v.duration}
                      </span>
                    )}
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-amber-500 dark:text-amber-300">
                        {v.category}
                      </span>
                      <h3 className="font-display font-semibold text-base text-[var(--text-primary)] mt-1 line-clamp-2">
                        {title}
                      </h3>
                      {desc && (
                        <p className="text-xs text-[var(--text-secondary)] mt-1.5 line-clamp-2">
                          {desc}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-mono font-semibold cursor-pointer ${
                  page === p
                    ? 'bg-amber-500 text-slate-950'
                    : 'glass-light border border-[var(--border)] text-[var(--text-secondary)]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      <VideoPlayerModal
        video={activeVideo}
        relatedVideos={filtered}
        autoNext={autoNext}
        onToggleAutoNext={() => setAutoNext((a) => !a)}
        onSelectVideo={(v) => setActiveVideo(v)}
        onClose={() => setActiveVideo(null)}
      />
    </section>
  );
}
