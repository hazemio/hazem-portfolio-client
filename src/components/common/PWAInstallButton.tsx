import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiDownload, FiShare, FiCheck, FiX, FiSmartphone } from 'react-icons/fi';
import { AnimatePresence, motion } from 'framer-motion';
import { usePWA } from '../../hooks/usePWA';

interface PWAInstallButtonProps {
  className?: string;
  isMobileDrawer?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  isMobileDrawer = false,
}) => {
  const { t } = useTranslation();
  const { canInstall, hasNativePrompt, isInstalled, isIOS, promptInstall } = usePWA();
  const [showIOSModal, setShowIOSModal] = useState(false);

  // If already installed, or browser cannot install and is not iOS, do not show
  if (isInstalled || !canInstall) {
    return null;
  }

  const handleClick = async () => {
    if (hasNativePrompt) {
      await promptInstall();
    } else if (isIOS) {
      setShowIOSModal(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={`flex items-center gap-2 text-xs font-mono font-medium transition-all cursor-pointer ${
          isMobileDrawer
            ? 'w-full px-4 py-2.5 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 hover:bg-brand-500/20'
            : 'px-3 py-1.5 rounded-full glass-light border border-brand-500/30 text-brand-400 hover:text-white hover:bg-brand-500 shadow-xs'
        } ${className}`}
        title={t('pwa.installButton')}
        aria-label={t('pwa.installButton')}
      >
        <FiDownload className="w-3.5 h-3.5 text-accent-cyan shrink-0" />
        <span>{t('pwa.installButton')}</span>
      </button>

      {/* iOS Instructions Modal */}
      <AnimatePresence>
        {showIOSModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setShowIOSModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-sm glass-light rounded-2xl p-6 border border-brand-500/30 shadow-2xl z-10 text-center"
            >
              <button
                onClick={() => setShowIOSModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                aria-label="Close"
              >
                <FiX size={18} />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-brand-500/15 text-brand-400 flex items-center justify-center mx-auto mb-4 border border-brand-500/25">
                <FiSmartphone size={24} />
              </div>

              <h3 className="font-display font-bold text-lg text-[var(--text-primary)] mb-2">
                {t('pwa.iosTitle')}
              </h3>

              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
                {t('pwa.iosInstructions')}
              </p>

              <div className="flex items-center justify-center gap-3 p-3 rounded-xl bg-[var(--bg-overlay)] border border-[var(--border)] text-xs font-mono text-[var(--text-primary)] mb-6">
                <FiShare className="text-brand-400 shrink-0" size={16} />
                <span>Share → Add to Home Screen</span>
              </div>

              <button
                onClick={() => setShowIOSModal(false)}
                className="btn-primary w-full py-2.5 rounded-xl text-xs font-semibold"
              >
                {t('pwa.dismiss')}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
