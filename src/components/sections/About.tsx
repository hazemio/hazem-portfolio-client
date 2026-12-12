import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FiMapPin, FiMail, FiPhone, FiCalendar, FiShield, FiCheckCircle } from 'react-icons/fi';
import { useScrollReveal, useApi } from '../../hooks';
import { profileApi } from '../../api';
import { Profile } from '../../types';
import { useLocalized } from '../../utils/localized';

export default function AboutSection() {
  const { t } = useTranslation();
  const { loc } = useLocalized();
  const sectionRef = useScrollReveal({ stagger: 0.15 });
  const { data: profile, loading } = useApi<Profile>(() => profileApi.get());

  const infoItems = [
    { icon: FiMapPin,    label: t('about.location'), value: profile?.location || 'Benisuef, Egypt' },
    { icon: FiMail,      label: t('about.email'),    value: profile?.email    || 'hazemgmall45@gmail.com' },
    { icon: FiPhone,     label: t('about.phone'),    value: profile?.phone    || '+20 102 554 7663' },
    { icon: FiCalendar,  label: t('about.focus'),    value: t('about.focusValue') },
  ];

  const highlights = [
    t('about.highlight1'),
    t('about.highlight2'),
    t('about.highlight3'),
    t('about.highlight4'),
  ];

  const bioContent = loc(profile, 'bio') || t('about.defaultBio');

  return (
    <section id="about" className="section-padding relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-accent-violet/5 rounded-full filter blur-3xl pointer-events-none" />

      <div className="container-custom" ref={sectionRef as any}>
        {/* Section header */}
        <div className="mb-12 sm:mb-16 text-center" data-reveal>
          <span className="font-mono text-sm text-brand-500 flex items-center justify-center gap-2 mb-3">
            <span className="w-6 h-px bg-brand-500" />
            {t('about.tagline')}
            <span className="w-6 h-px bg-brand-500" />
          </span>
          <h2 className="font-display font-bold text-3xl xs:text-4xl sm:text-5xl text-[var(--text-primary)] leading-tight">
            {t('about.titlePrefix')} <span className="gradient-text">{t('about.titleHighlight')}</span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Left — image with decorative elements */}
          <div className="lg:col-span-5 relative" data-reveal>
            <div className="relative rounded-3xl overflow-hidden aspect-[4/5] max-w-sm sm:max-w-md mx-auto">
              {loading ? (
                <div className="skeleton w-full h-full" />
              ) : profile?.imageUrl ? (
                <img src={profile.imageUrl} alt={profile?.name || 'Hazem Gamal'} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-brand-600 to-accent-violet flex items-center justify-center">
                  <span className="font-display font-bold text-7xl sm:text-8xl text-white/20">
                    {(profile?.name || 'HG').split(' ').map((n) => n[0]).join('')}
                  </span>
                </div>
              )}
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/60 via-transparent to-transparent" />
            </div>

            {/* Decorative border */}
            <div className="absolute -bottom-3 -right-3 sm:-bottom-4 sm:-right-4 w-full h-full max-w-sm sm:max-w-md rounded-3xl border-2 border-brand-500/20 -z-10 mx-auto pointer-events-none" />

            {/* Floating card: Years Exp */}
            <motion.div
              className="absolute top-4 right-1 sm:-right-6 glass-light rounded-2xl p-3 sm:p-4 shadow-glass border border-[var(--border)]"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="text-xl sm:text-2xl font-display font-bold gradient-text">{profile?.yearsExperience || '3+'}</div>
              <div className="text-[11px] sm:text-xs text-[var(--text-muted)]">{t('about.yearsExp')}</div>
            </motion.div>

            {/* Floating card: Security First */}
            <motion.div
              className="absolute -bottom-3 left-1 sm:-left-6 glass-light rounded-2xl p-2.5 sm:p-3.5 shadow-glass border border-[var(--border)] flex items-center gap-2 sm:gap-2.5"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-accent-cyan/15 text-accent-cyan flex items-center justify-center shrink-0">
                <FiShield size={16} />
              </div>
              <div>
                <div className="text-[11px] sm:text-xs font-semibold text-[var(--text-primary)]">{t('about.securityFirst')}</div>
                <div className="text-[9px] sm:text-[10px] text-[var(--text-muted)]">{t('about.securityBadge')}</div>
              </div>
            </motion.div>
          </div>

          {/* Right — Bio & Details */}
          <div className="lg:col-span-7 space-y-6" data-reveal>
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed">
                {bioContent}
              </p>
            </div>

            {/* Quick highlights list */}
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {highlights.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs sm:text-sm text-[var(--text-primary)]">
                  <FiCheckCircle className="text-brand-500 shrink-0" size={15} />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* Contact & Location Details Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[var(--border)]/60">
              {infoItems.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 p-3 rounded-xl glass-light border border-[var(--border)]">
                  <div className="w-9 h-9 rounded-lg bg-brand-500/10 text-brand-400 flex items-center justify-center shrink-0">
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-[var(--text-muted)] font-mono">{label}</div>
                    <div className="text-xs sm:text-sm font-medium text-[var(--text-primary)] truncate">{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
