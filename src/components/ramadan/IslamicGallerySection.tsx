import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiImage, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useRamadan } from '../../context/RamadanContext';

export default function IslamicGallerySection() {
  const { i18n } = useTranslation();
  const { isRamadanActive, settings, gallery, shouldAnimate } = useRamadan();
  const isTr = (i18n.language || 'en').startsWith('tr');

  const [category, setCategory] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(gallery.map((g) => g.category)))],
    [gallery],
  );

  const filtered = useMemo(() => {
    if (category === 'all') return gallery;
    return gallery.filter((g) => g.category === category);
  }, [gallery, category]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight')
        setLightboxIdx((i) => (i === null ? null : (i + 1) % filtered.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + filtered.length) % filtered.length,
        );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  if (!isRamadanActive || !settings?.gallerySectionEnabled || gallery.length === 0) {
    return null;
  }

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <section
      id="ramadan-gallery"
      aria-label="Islamic Gallery"
      className="section-padding relative"
    >
      <div className="container-custom">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-light border border-amber-500/35 text-amber-500 dark:text-amber-300 font-mono text-xs font-semibold mb-3">
              <FiImage size={13} />
              <span>Islamic Gallery • معرض رمضان</span>
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[var(--text-primary)]">
              Lanterns, Mosques &amp; <span className="gradient-text">Ramadan Nights</span>
            </h2>
          </div>

          {categories.length > 2 && (
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-all cursor-pointer ${
                    category === c
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-semibold'
                      : 'glass-light border border-[var(--border)] text-[var(--text-secondary)]'
                  }`}
                >
                  {c.replace('-', ' ')}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((item, idx) => {
            const title = isTr && item.titleTr ? item.titleTr : item.title;
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={shouldAnimate ? { opacity: 0, scale: 0.96 } : false}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                onClick={() => setLightboxIdx(idx)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden glass-light border border-amber-500/25 cursor-pointer text-left"
              >
                <img
                  src={item.imageUrl}
                  alt={title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                  <span className="text-xs font-semibold text-white line-clamp-1">
                    {title}
                  </span>
                  {item.caption && (
                    <span className="text-[10px] text-amber-200/80 line-clamp-1">
                      {item.caption}
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            className="fixed inset-0 z-[85] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <FiX size={20} />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) =>
                      i === null ? 0 : (i - 1 + filtered.length) % filtered.length,
                    );
                  }}
                  aria-label="Previous image"
                  className="absolute left-3 sm:left-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <FiChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) =>
                      i === null ? 0 : (i + 1) % filtered.length,
                    );
                  }}
                  aria-label="Next image"
                  className="absolute right-3 sm:right-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                >
                  <FiChevronRight size={22} />
                </button>
              </>
            )}

            <div
              className="max-w-4xl w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-2xl"
              />
              <div className="mt-4 text-center">
                <h4 className="font-display font-bold text-lg text-white">
                  {isTr && activeItem.titleTr ? activeItem.titleTr : activeItem.title}
                </h4>
                {activeItem.caption && (
                  <p className="text-xs sm:text-sm text-amber-200/80 mt-1">
                    {activeItem.caption}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
