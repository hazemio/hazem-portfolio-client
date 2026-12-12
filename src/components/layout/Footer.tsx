import { useMemo } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FaGithub,
  FaLinkedin,
  FaInstagram,
  FaFacebook,
  FaWhatsapp,
  FaTwitter,
  FaYoutube,
} from 'react-icons/fa';
import { FiMail, FiPhone, FiGlobe, FiArrowUp } from 'react-icons/fi';
import { useApi } from '../../hooks';
import { socialLinksApi, profileApi } from '../../api';
import { SocialLink, Profile } from '../../types';
import { DynamicIcon } from '../../utils/icons';
import { useRamadan } from '../../context/RamadanContext';

interface CleanSocialItem {
  id: string;
  platform: string;
  url: string;
  iconNode?: React.ReactNode;
  iconName?: string;
  order: number;
}

export default function Footer() {
  const { t } = useTranslation();
  const location = useLocation();
  const currentYear = new Date().getFullYear();
  const { isRamadanActive } = useRamadan();

  const { data: dbSocials } = useApi<SocialLink[]>(() => socialLinksApi.getAll());
  const { data: profile } = useApi<Profile>(() => profileApi.get());

  const cleanPhone = (profile?.phone || '+20 102 554 7663').replace(/[^0-9]/g, '');
  const displayEmail = profile?.email || 'hazemgmall45@gmail.com';

  // Merge and deduplicate social links by normalized URL and platform name
  const socialItems = useMemo<CleanSocialItem[]>(() => {
    const list: CleanSocialItem[] = [];
    const seenUrls = new Set<string>();
    const seenPlatforms = new Set<string>();

    const normalizeUrl = (u: string) =>
      u.trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '');

    // 1. Process DB social links
    if (Array.isArray(dbSocials)) {
      const sorted = [...dbSocials].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      for (const item of sorted) {
        if (!item.url) continue;
        const norm = normalizeUrl(item.url);
        const normPlatform = (item.platform || '').trim().toLowerCase();
        if (seenUrls.has(norm) || (normPlatform && seenPlatforms.has(normPlatform))) {
          continue;
        }
        seenUrls.add(norm);
        if (normPlatform) seenPlatforms.add(normPlatform);
        list.push({
          id: item.id,
          platform: item.platform || 'Social Link',
          url: item.url,
          iconName: item.icon,
          order: item.order ?? 0,
        });
      }
    }

    // 2. Fallbacks/Defaults for primary verified accounts if not in DB
    const defaults: Array<{
      key: string;
      platform: string;
      url: string;
      iconNode: React.ReactNode;
      order: number;
    }> = [
      {
        key: 'github',
        platform: 'GitHub',
        url: 'https://github.com/hazemgamall',
        iconNode: <FaGithub size={16} />,
        order: 10,
      },
      {
        key: 'linkedin',
        platform: 'LinkedIn',
        url: 'https://www.linkedin.com/in/%D8%A7hazemgamal/',
        iconNode: <FaLinkedin size={16} />,
        order: 20,
      },
      {
        key: 'whatsapp',
        platform: 'WhatsApp',
        url: `https://wa.me/${cleanPhone}`,
        iconNode: <FaWhatsapp size={16} />,
        order: 30,
      },
      {
        key: 'email',
        platform: 'Email',
        url: `mailto:${displayEmail}`,
        iconNode: <FiMail size={16} />,
        order: 40,
      },
    ];

    for (const def of defaults) {
      const norm = normalizeUrl(def.url);
      if (!seenUrls.has(norm) && !seenPlatforms.has(def.key)) {
        seenUrls.add(norm);
        seenPlatforms.add(def.key);
        list.push({
          id: `default-${def.key}`,
          platform: def.platform,
          url: def.url,
          iconNode: def.iconNode,
          order: def.order,
        });
      }
    }

    return list;
  }, [dbSocials, cleanPhone, displayEmail]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Hide on admin routes
  if (location.pathname.startsWith('/tech/mode1/dash/hg/admin')) return null;

  return (
    <footer
      className={`relative mt-24 border-t bg-gradient-to-b from-transparent via-[var(--bg-overlay)]/30 to-[var(--bg-overlay)]/60 ${
        isRamadanActive ? 'border-amber-500/30' : 'border-[var(--border)]'
      }`}
    >
      {/* Subtle top ambient glow */}
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-1 blur-sm pointer-events-none ${
          isRamadanActive ? 'bg-amber-400/50' : 'bg-brand-500/20'
        }`}
      />

      {isRamadanActive && (
        <div className="container-custom pt-8 pb-2">
          <div className="ramadan-divider text-xs font-medium text-amber-500 dark:text-amber-300/90 tracking-wide">
            <span>🌙 Ramadan Mubarak — Wishing you peace, light &amp; blessings</span>
          </div>
        </div>
      )}

      <div className="container-custom py-10 sm:py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 md:gap-6">
          {/* Left: Brand Identity */}
          <div className="flex items-center gap-3">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                scrollToTop();
              }}
              className="group inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg p-1"
              aria-label="Hazem Gamal - Back to top"
            >
              <span className="font-display font-bold text-2xl tracking-tight gradient-text group-hover:opacity-90 transition-opacity">
                &lt;HG
              </span>
              <span className="text-brand-500 font-display font-bold text-2xl group-hover:translate-x-0.5 transition-transform">
                /&gt;
              </span>
            </a>
          </div>

          {/* Center: Social Links in one clean, horizontal row */}
          <nav
            aria-label={t('footer.socialLinks', 'Social links')}
            className="flex items-center justify-center flex-wrap gap-2.5 sm:gap-3"
          >
            {socialItems.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target={item.url.startsWith('mailto:') || item.url.startsWith('tel:') ? undefined : '_blank'}
                rel={item.url.startsWith('mailto:') || item.url.startsWith('tel:') ? undefined : 'noopener noreferrer'}
                aria-label={item.platform}
                title={item.platform}
                className="group relative flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--bg-overlay)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-brand-400 hover:border-brand-500/40 hover:bg-brand-500/10 hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 shadow-xs"
              >
                {item.iconNode ? (
                  item.iconNode
                ) : item.iconName ? (
                  <DynamicIcon name={item.iconName} size={16} />
                ) : (
                  <FiGlobe size={16} />
                )}

                {/* Accessible hover tooltip */}
                <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[10px] font-mono font-medium text-white bg-[var(--text-primary)] rounded opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                  {item.platform}
                </span>
              </a>
            ))}
          </nav>

          {/* Right: Copyright, Privacy & Scroll to Top */}
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-xs sm:text-sm text-[var(--text-muted)] text-center sm:text-right">
            <span>
              {t('footer.builtWith', 'Built with care by Hazem Gamal ©')} {currentYear}
            </span>

            <span className="hidden sm:inline text-[var(--border)]" aria-hidden="true">
              •
            </span>

            <div className="flex items-center gap-3">
              <Link
                to="/privacy"
                className="hover:text-brand-400 font-medium transition-colors underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
              >
                {t('footer.privacy', 'Privacy Policy')}
              </Link>

              <button
                type="button"
                onClick={scrollToTop}
                aria-label={t('footer.backToTop', 'Back to top')}
                title={t('footer.backToTop', 'Back to top')}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-brand-400 hover:bg-[var(--bg-overlay)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <FiArrowUp size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
