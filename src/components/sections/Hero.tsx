import { useEffect, useRef, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import { FiMail, FiDownload, FiArrowDown } from 'react-icons/fi';
import { useApi, useMagneticButton } from '../../hooks';
import { profileApi } from '../../api';
import { Profile } from '../../types';
import { useLocalized } from '../../utils/localized';
import { useRamadan } from '../../context/RamadanContext';

const RamadanCountdown = lazy(() => import('../ramadan/RamadanCountdown'));

export default function HeroSection() {
  const { t } = useTranslation();
  const { loc } = useLocalized();
  const { isRamadanActive, shouldAnimate } = useRamadan();
  const containerRef  = useRef<HTMLElement>(null);
  const imageRef      = useRef<HTMLDivElement>(null);
  const taglineRef    = useRef<HTMLSpanElement>(null);
  const headingRef    = useRef<HTMLHeadingElement>(null);
  const roleRef       = useRef<HTMLParagraphElement>(null);
  const bioRef        = useRef<HTMLParagraphElement>(null);
  const buttonsRef    = useRef<HTMLDivElement>(null);
  const scrollRef     = useRef<HTMLDivElement>(null);
  const blob1Ref      = useRef<HTMLDivElement>(null);
  const blob2Ref      = useRef<HTMLDivElement>(null);
  const primaryBtnRef = useMagneticButton(0.3) as React.RefObject<HTMLButtonElement>;

  const { data: profile, loading } = useApi<Profile>(() => profileApi.get());

  const heroImage = profile?.heroImageUrl || profile?.imageUrl;

  // GSAP master timeline with scoped context & cleanup
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.3 });

      // Blobs
      const blobs = [blob1Ref.current, blob2Ref.current].filter(Boolean);
      if (blobs.length > 0) {
        tl.fromTo(
          blobs,
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1.2, stagger: 0.2, ease: 'power3.out' }
        );
      }

      // Tagline
      if (taglineRef.current) {
        tl.fromTo(
          taglineRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
          '-=0.8'
        );
      }

      // Heading letters
      if (headingRef.current) {
        const chars = headingRef.current.querySelectorAll('.char');
        if (chars.length > 0) {
          tl.fromTo(
            chars,
            { y: '110%', opacity: 0, rotateZ: 6 },
            { y: '0%', opacity: 1, rotateZ: 0, duration: 0.7, stagger: 0.025, ease: 'power3.out' },
            '-=0.4'
          );
        }
      }

      // Role + bio
      const textGroup = [roleRef.current, bioRef.current].filter(Boolean);
      if (textGroup.length > 0) {
        tl.fromTo(
          textGroup,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.15, ease: 'power3.out' },
          '-=0.3'
        );
      }

      // Buttons
      if (buttonsRef.current) {
        tl.fromTo(
          buttonsRef.current,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
          '-=0.3'
        );
      }

      // Image
      if (imageRef.current) {
        tl.fromTo(
          imageRef.current,
          { scale: 0.7, opacity: 0, rotate: -5 },
          { scale: 1, opacity: 1, rotate: 0, duration: 1, ease: 'elastic.out(1, 0.6)' },
          '-=1.2'
        );

        // Continuous floating for image
        gsap.to(imageRef.current, {
          y: -15,
          duration: 3,
          ease: 'power1.inOut',
          yoyo: true,
          repeat: -1,
        });
      }

      // Scroll indicator
      if (scrollRef.current) {
        tl.fromTo(
          scrollRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.5 },
          '-=0.2'
        );
      }
    }, root);

    return () => ctx.revert();
  }, [profile?.name]);

  // Split heading text into chars
  const splitText = (text: string) =>
    text.split('').map((c, i) => (
      <span key={i} className="char inline-block overflow-hidden" style={{ display: 'inline-block' }}>
        <span className="char inline-block">{c === ' ' ? '\u00A0' : c}</span>
      </span>
    ));

  const yearsExp = profile?.yearsExperience || '3+';
  const projectsDone =
    profile?.projectsCount !== undefined
      ? `${profile.projectsCount}+`
      : profile?.completedProjectsLabel || '50+';
  const clientSat = profile?.clientSatisfaction || '100%';

  const localizedRole = loc(profile, 'role') || t('hero.defaultRole');
  const localizedBio = loc(profile, 'bio') || t('hero.defaultBio');

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative min-h-screen flex items-center overflow-hidden"
    >
      {/* Mesh gradient background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          ref={blob1Ref as any}
          className="blob absolute -top-32 -left-32 w-[350px] sm:w-[600px] h-[350px] sm:h-[600px] bg-brand-500/10 dark:bg-brand-500/5 filter blur-3xl"
        />
        <div
          ref={blob2Ref as any}
          className="blob absolute -bottom-20 -right-20 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-accent-cyan/10 dark:bg-accent-cyan/5 filter blur-3xl"
        />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.04]"
          style={{
            backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="container-custom relative z-10 py-24 sm:py-32">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left — Text content */}
          <div>
            <span
              ref={taglineRef}
              className={`font-mono text-xs sm:text-sm font-semibold mb-4 flex items-center gap-2 tracking-wide uppercase ${
                isRamadanActive
                  ? 'text-amber-500 dark:text-amber-300'
                  : 'text-brand-500 dark:text-brand-400'
              }`}
            >
              <span
                className={`w-6 sm:w-8 h-px shrink-0 ${
                  isRamadanActive ? 'bg-amber-400' : 'bg-brand-500'
                }`}
              />
              <span className="truncate">
                {isRamadanActive ? `🌙 ${t('hero.tagline')}` : t('hero.tagline')}
              </span>
            </span>

            <h1
              ref={headingRef}
              className={`font-display font-bold text-4xl xs:text-5xl sm:text-6xl xl:text-7xl leading-[1.06] mb-5 overflow-hidden break-words ${
                isRamadanActive ? 'text-amber-950 dark:text-amber-50' : ''
              }`}
            >
              {profile?.name
                ? splitText(profile.name)
                : splitText(t('hero.defaultName'))}
            </h1>

            <p
              ref={roleRef}
              className="text-lg xs:text-xl sm:text-2xl font-semibold mb-5 gradient-text font-display leading-snug"
            >
              {loading ? (
                <span className="skeleton inline-block w-64 h-7 rounded" />
              ) : (
                localizedRole
              )}
            </p>

            <p
              ref={bioRef}
              className="text-[var(--text-secondary)] text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl mb-8 sm:mb-9 font-normal"
            >
              {loading ? (
                <>
                  <span className="skeleton inline-block w-full h-4 rounded mb-2" />
                  <span className="skeleton inline-block w-5/6 h-4 rounded" />
                </>
              ) : (
                localizedBio
              )}
            </p>

            <div ref={buttonsRef} className="flex flex-wrap items-center gap-3">
              <button
                ref={primaryBtnRef}
                onClick={() => document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' })}
                className="btn-primary magnetic-btn shadow-lg shadow-brand-500/25 px-5 py-3 text-sm font-medium rounded-xl flex items-center gap-2"
              >
                <FiMail size={16} />
                <span>{t('hero.getInTouch')}</span>
              </button>

              <button
                onClick={() => document.querySelector('#projects')?.scrollIntoView({ behavior: 'smooth' })}
                className="btn-outline border-[var(--border)] hover:border-brand-500/50 hover:bg-brand-500/10 text-[var(--text-primary)] px-5 py-3 text-sm font-medium rounded-xl"
              >
                <span>{t('hero.viewProjects')}</span>
              </button>

              {profile?.cvUrl && (
                <a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] px-3 py-2 rounded-xl"
                >
                  <FiDownload size={15} />
                  <span>{t('hero.resume')}</span>
                </a>
              )}
            </div>

            {/* Ramadan Countdown Widget when active */}
            {isRamadanActive && (
              <Suspense fallback={null}>
                <RamadanCountdown />
              </Suspense>
            )}

            {/* Stats row — fully responsive */}
            <div className="mt-10 sm:mt-14 grid grid-cols-3 gap-3 sm:gap-8 max-w-lg">
              {[
                { value: yearsExp, label: t('hero.yearsExperience') },
                { value: projectsDone, label: t('hero.projectsDone') },
                { value: clientSat, label: t('hero.clientSatisfaction') },
              ].map((stat) => (
                <div key={stat.label} className="min-w-0">
                  <div className="font-display font-bold text-xl xs:text-2xl sm:text-3xl gradient-text truncate">
                    {stat.value}
                  </div>
                  <div className="text-[var(--text-muted)] text-[11px] xs:text-xs sm:text-sm mt-0.5 leading-tight line-clamp-2">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Hero profile image with responsive scaling */}
          <div className="flex justify-center lg:justify-end mt-4 lg:mt-0" ref={imageRef}>
            <div className="relative">
              {/* Crescent Moon Halo behind profile when Ramadan active */}
              {isRamadanActive && (
                <>
                  <div
                    aria-hidden="true"
                    className="absolute -inset-8 sm:-inset-12 rounded-full bg-gradient-to-tr from-emerald-600/20 via-amber-400/25 to-orange-500/20 blur-2xl pointer-events-none"
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 120"
                    className={`absolute -top-8 -right-6 sm:-top-10 sm:-right-8 w-20 h-20 sm:w-28 sm:h-28 text-amber-400/80 drop-shadow-[0_0_24px_rgba(245,158,11,0.65)] pointer-events-none ${
                      shouldAnimate ? 'animate-float' : ''
                    }`}
                  >
                    <path
                      fill="currentColor"
                      d="M74 16A44 44 0 1 0 104 82A36 36 0 1 1 74 16Z"
                    />
                  </svg>
                </>
              )}

              {/* Outer rings with responsive offsets */}
              <div
                className={`absolute -inset-2.5 sm:-inset-4 rounded-full border animate-spin-slow pointer-events-none ${
                  isRamadanActive ? 'border-amber-400/35' : 'border-brand-500/20'
                }`}
              />
              <div
                className={`absolute -inset-5 sm:-inset-8 rounded-full border animate-spin-slow pointer-events-none ${
                  isRamadanActive ? 'border-emerald-400/25' : 'border-brand-500/10'
                }`}
                style={{ animationDirection: 'reverse', animationDuration: '12s' }}
              />

              {/* Glow */}
              <div
                className={`absolute inset-0 rounded-full filter blur-2xl scale-105 pointer-events-none animate-pulse-slow ${
                  isRamadanActive ? 'bg-amber-500/25' : 'bg-brand-500/20'
                }`}
              />

              {/* Image container */}
              <motion.div
                className={`relative w-52 h-52 xs:w-64 xs:h-64 sm:w-80 sm:h-80 rounded-full overflow-hidden border-2 shadow-brand-lg ${
                  isRamadanActive
                    ? 'border-amber-400/60 shadow-[0_0_50px_rgba(245,158,11,0.28)]'
                    : 'border-brand-500/30'
                }`}
                whileHover={{ scale: 1.03 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {loading ? (
                  <div className="skeleton w-full h-full" />
                ) : heroImage ? (
                  <img
                    src={heroImage}
                    alt={profile?.name || 'Hazem Gamal'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-brand-600 to-accent-violet flex items-center justify-center">
                    <span className="font-display font-bold text-6xl text-white/30">
                      {(profile?.name || 'HG').split(' ').map((n) => n[0]).join('')}
                    </span>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        ref={scrollRef}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 cursor-pointer z-10"
        onClick={() => document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' })}
      >
        <span className="text-[11px] text-[var(--text-muted)] font-mono tracking-wider uppercase">
          {t('hero.scrollDown', 'Scroll Down')}
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <FiArrowDown size={14} className="text-[var(--text-muted)]" />
        </motion.div>
      </div>
    </section>
  );
}
