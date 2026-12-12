import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { FaGithub, FaLinkedin, FaWhatsapp } from 'react-icons/fa';
import { FiMail } from 'react-icons/fi';
import { useApi } from '../../hooks';
import { socialLinksApi, profileApi } from '../../api';
import { SocialLink, Profile } from '../../types';
import { DynamicIcon } from '../../utils/icons';

/**
 * SocialSidebar — An unobtrusive, ultra-minimal desktop quick-link bar.
 * Clean, deduplicated, and hidden on mobile/tablet to avoid cluttering screens.
 */
export default function SocialSidebar() {
  const location = useLocation();
  const { data: dbSocials } = useApi<SocialLink[]>(() => socialLinksApi.getAll());
  const { data: profile } = useApi<Profile>(() => profileApi.get());

  const cleanPhone = (profile?.phone || '+20 102 554 7663').replace(/[^0-9]/g, '');
  const displayEmail = profile?.email || 'hazemgmall45@gmail.com';

  const items = useMemo(() => {
    const list: Array<{ id: string; platform: string; url: string; iconNode?: React.ReactNode; iconName?: string }> = [];
    const seen = new Set<string>();

    const norm = (u: string) => u.trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '');

    if (Array.isArray(dbSocials)) {
      for (const s of dbSocials) {
        if (!s.url) continue;
        const n = norm(s.url);
        if (!seen.has(n)) {
          seen.add(n);
          list.push({ id: s.id, platform: s.platform, url: s.url, iconName: s.icon });
        }
      }
    }

    // Default essentials if not present in DB
    const defaults = [
      { id: 'def-github', platform: 'GitHub', url: 'https://github.com/hazemgamall', iconNode: <FaGithub size={15} /> },
      { id: 'def-linkedin', platform: 'LinkedIn', url: 'https://www.linkedin.com/in/%D8%A7hazemgamal/', iconNode: <FaLinkedin size={15} /> },
      { id: 'def-wa', platform: 'WhatsApp', url: `https://wa.me/${cleanPhone}`, iconNode: <FaWhatsapp size={15} /> },
      { id: 'def-mail', platform: 'Email', url: `mailto:${displayEmail}`, iconNode: <FiMail size={15} /> },
    ];

    for (const d of defaults) {
      const n = norm(d.url);
      if (!seen.has(n)) {
        seen.add(n);
        list.push(d);
      }
    }

    return list.slice(0, 4); // Limit to top 4 essentials to keep sidebar sleek
  }, [dbSocials, cleanPhone, displayEmail]);

  if (location.pathname.startsWith('/tech/mode1/dash/hg/admin')) return null;

  return (
    <aside
      aria-label="Quick social channels"
      className="fixed left-6 bottom-0 z-40 hidden xl:flex flex-col items-center gap-3.5 select-none pointer-events-auto"
    >
      <div className="flex flex-col items-center gap-2.5">
        {items.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target={s.url.startsWith('mailto:') ? undefined : '_blank'}
            rel={s.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
            aria-label={s.platform}
            title={s.platform}
            className="group relative flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-brand-400 hover:bg-brand-500/10 hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {s.iconNode ? s.iconNode : s.iconName ? <DynamicIcon name={s.iconName} size={15} /> : null}

            {/* Tooltip on right */}
            <span className="pointer-events-none absolute left-10 px-2 py-0.5 text-[10px] font-mono text-white bg-[var(--text-primary)] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
              {s.platform}
            </span>
          </a>
        ))}
      </div>

      {/* Elegant minimalist gradient divider line */}
      <div className="w-px h-16 bg-gradient-to-b from-brand-500/40 via-[var(--border)] to-transparent" />
    </aside>
  );
}
