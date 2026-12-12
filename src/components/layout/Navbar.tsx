import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { FiSun, FiMoon, FiMenu, FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeStore } from '../../store';
import { useRamadan } from '../../context/RamadanContext';
import { LanguageSelector } from '../common/LanguageSelector';
import { PWAInstallButton } from '../common/PWAInstallButton';

export default function Navbar() {
  const { t } = useTranslation();
  const navRef   = useRef<HTMLElement>(null);
  const { theme, toggleTheme } = useThemeStore();
  const { isRamadanActive, settings } = useRamadan();
  const [scrolled, setScrolled] = useState(false);
  const [open,     setOpen]     = useState(false);
  const [active,   setActive]   = useState('#hero');
  const location = useLocation();

  const navLinks = [
    { label: t('nav.home'),         href: '#hero' },
    { label: t('nav.about'),        href: '#about' },
    { label: t('nav.skills'),       href: '#skills' },
    { label: t('nav.services'),     href: '#services' },
    { label: t('nav.projects'),     href: '#projects' },
    ...(isRamadanActive ? [{ label: 'Ramadan 🌙', href: '#ramadan-experience' }] : []),
    { label: t('nav.certificates'), href: '#certificates' },
    { label: t('nav.experience'),   href: '#experience' },
    { label: t('nav.contact'),      href: '#contact' },
  ];

  // GSAP entrance animation
  useEffect(() => {
    if (!navRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        navRef.current,
        { y: -80, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, delay: 0.2, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, []);

  // Scroll detection
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Sync theme class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const handleNav = (href: string) => {
    setActive(href);
    setOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // Don't show on admin pages
  if (location.pathname.startsWith('/tech/mode1/dash/hg/admin')) return null;

  return (
    <header
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-2.5 sm:py-3 navbar-scrolled shadow-glass' : 'py-4 sm:py-5 bg-transparent'
      } ${isRamadanActive ? 'border-b border-amber-500/20' : ''}`}
    >
      {/* Subtle Islamic geometric ornament top line when Ramadan active */}
      {isRamadanActive && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/70 to-transparent pointer-events-none"
        />
      )}
      <div className="container-custom flex items-center justify-between gap-3">
        {/* Brand logo (with Ramadan logo variation) */}
        <a
          href="#hero"
          className="font-display font-bold text-xl tracking-tight text-[var(--text-primary)] flex items-center gap-1.5 group shrink-0"
        >
          {isRamadanActive && (
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-400 text-xs shadow-sm group-hover:scale-105 transition-transform"
            >
              {settings?.logoVariant === 'lantern'
                ? '🏮'
                : settings?.logoVariant === 'ornate'
                ? '✦'
                : '🌙'}
            </span>
          )}
          <span className="gradient-text">&lt;HG</span>
          <span
            className={`${
              isRamadanActive ? 'text-amber-400' : 'text-brand-500'
            } group-hover:translate-x-0.5 transition-transform inline-block`}
          >
            /&gt;
          </span>
        </a>

        {/* Desktop Nav links */}
        <nav
          aria-label="Primary navigation"
          className={`hidden lg:flex items-center gap-0.5 xl:gap-1 glass-light rounded-full px-3 xl:px-4 py-1.5 border max-w-3xl overflow-hidden ${
            isRamadanActive
              ? 'border-amber-500/30 shadow-[0_0_25px_rgba(245,158,11,0.12)]'
              : 'border-[var(--border)]'
          }`}
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleNav(link.href);
              }}
              className={`animated-underline px-2.5 xl:px-3 py-1.5 rounded-full text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
                active === link.href
                  ? isRamadanActive
                    ? 'text-amber-400 bg-amber-500/15 font-semibold'
                    : 'text-brand-500 bg-brand-500/10 dark:bg-brand-500/20 font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right tools */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* PWA Install Button (Desktop) */}
          <div className="hidden sm:block">
            <PWAInstallButton />
          </div>

          {/* Language Switcher (Desktop) */}
          <div className="hidden md:block">
            <LanguageSelector />
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full glass-light hover:bg-[var(--bg-overlay)] text-[var(--text-primary)] transition-colors border border-[var(--border)] cursor-pointer"
          >
            {theme === 'dark' ? <FiSun size={17} /> : <FiMoon size={17} />}
          </button>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full glass-light text-[var(--text-primary)] border border-[var(--border)] cursor-pointer"
          >
            {open ? <FiX size={19} /> : <FiMenu size={19} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden glass-light border-b border-[var(--border)] overflow-hidden shadow-2xl backdrop-blur-2xl"
          >
            <div className="container-custom py-4 flex flex-col gap-2.5 max-h-[85vh] overflow-y-auto">
              {/* Language Selector in Mobile Drawer */}
              <div className="pb-1">
                <LanguageSelector isMobileDrawer />
              </div>

              {/* Install App button in Mobile Drawer */}
              <div>
                <PWAInstallButton isMobileDrawer />
              </div>

              {/* Navigation Links */}
              <div className="flex flex-col gap-1 pt-1 border-t border-[var(--border)]/60">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(link.href);
                    }}
                    className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      active === link.href
                        ? 'text-brand-400 bg-brand-500/15 font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-brand-500 hover:bg-brand-500/10'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
