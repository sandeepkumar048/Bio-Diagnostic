import { useEffect, useState } from 'react';
import { LogIn, Menu, Moon, Sun, UserCheck, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../data/labData';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onBookTestClick: () => void;
  onPatientPortalClick: () => void;
  signedInPatientName?: string | null;
  bookingCount: number;
}

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Packages', href: '#packages' },
  { label: 'Reports', href: '#reports' },
  { label: 'Contact', href: '#contact' },
] as const;

export function Header({
  isDark,
  onToggleTheme,
  onBookTestClick,
  onPatientPortalClick,
  signedInPatientName,
  bookingCount,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const firstName = signedInPatientName?.trim().split(/\s+/)[0] || null;

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 dark:bg-[#09102B]/95 shadow-[0_10px_30px_rgba(14,29,92,0.09)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]'
          : 'bg-white/90 dark:bg-[#09102B]/90'
      } backdrop-blur-md border-b border-[#0E1D5C]/10 dark:border-[#24346B]`}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-6">
        {/* Zone 1: Official Bio Diagnostics logo */}
        <a
          href="#home"
          aria-label="Biodiagnostics Path Labs — Home"
          className="inline-flex items-center shrink-0 rounded-xl dark:bg-white dark:px-2.5 dark:py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E63920]"
        >
          <img
            src={BRAND_ASSETS.logo}
            alt="BIO DIAGNOSTICS — A Reference Laboratory"
            className="h-11 sm:h-12 w-auto object-contain"
          />
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-8"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[15px] font-medium text-[#111629] dark:text-slate-200 hover:text-[#D63018] dark:hover:text-[#FF624A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E63920] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme switch + Patient Login + primary CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <motion.button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-pressed={isDark}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="relative overflow-hidden w-11 h-11 rounded-full bg-[#EEF2FB] dark:bg-[#131F4A] text-[#0E1D5C] dark:text-[#FF624A] border border-[#0E1D5C]/12 dark:border-[#E63920]/30 flex items-center justify-center hover:bg-[#e1e8f8] dark:hover:bg-[#1B2B63] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920] shrink-0"
          >
            {!prefersReducedMotion && (
              <AnimatePresence initial={false}>
                <motion.span
                  key={isDark ? 'halo-dark' : 'halo-light'}
                  aria-hidden="true"
                  initial={{ scale: 0.35, opacity: 0.45 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className={`pointer-events-none absolute inset-0 rounded-full ${
                    isDark ? 'bg-[#E63920]/35' : 'bg-[#0E1D5C]/20'
                  }`}
                />
              </AnimatePresence>
            )}

            <span className="relative w-5 h-5 flex items-center justify-center">
              <AnimatePresence initial={false}>
                {isDark ? (
                  <motion.span
                    key="sun-icon"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { rotate: -90, scale: 0.45, opacity: 0 }
                    }
                    animate={{
                      rotate: 0,
                      scale: 1,
                      opacity: 1,
                      transition: prefersReducedMotion
                        ? { duration: 0.15 }
                        : { type: 'spring', stiffness: 380, damping: 22 },
                    }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0, transition: { duration: 0.12 } }
                        : {
                            rotate: 90,
                            scale: 0.45,
                            opacity: 0,
                            transition: { duration: 0.2, ease: 'easeIn' },
                          }
                    }
                    className="absolute inset-0 flex items-center justify-center text-amber-400"
                  >
                    <Sun className="w-[19px] h-[19px]" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon-icon"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { rotate: 90, scale: 0.45, opacity: 0 }
                    }
                    animate={{
                      rotate: 0,
                      scale: 1,
                      opacity: 1,
                      transition: prefersReducedMotion
                        ? { duration: 0.15 }
                        : { type: 'spring', stiffness: 380, damping: 22 },
                    }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0, transition: { duration: 0.12 } }
                        : {
                            rotate: -90,
                            scale: 0.45,
                            opacity: 0,
                            transition: { duration: 0.2, ease: 'easeIn' },
                          }
                    }
                    className="absolute inset-0 flex items-center justify-center text-[#0E1D5C]"
                  >
                    <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </motion.button>

          <button
            type="button"
            onClick={onPatientPortalClick}
            className="hidden lg:inline-flex items-center gap-2 bg-[#EEF2FB] hover:bg-[#e1e8f8] dark:bg-[#131F4A] dark:hover:bg-[#1B2B63] text-[#0E1D5C] dark:text-slate-100 border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm font-semibold px-4 py-2.5 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920]"
          >
            {firstName ? (
              <>
                <UserCheck className="w-4 h-4 text-[#15803d] dark:text-[#2ECC71]" aria-hidden="true" />
                <span>{firstName}</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 text-[#E63920] dark:text-[#FF624A]" aria-hidden="true" />
                <span>Patient Login</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onBookTestClick}
            className="hidden sm:inline-flex items-center gap-2 bg-[#E63920] hover:bg-[#cc2e17] text-white text-sm font-semibold px-5 lg:px-6 py-2.5 rounded-full shadow-[0_8px_22px_rgba(230,57,32,0.28)] hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1D5C]"
          >
            <span>Book Test</span>
            {bookingCount > 0 && (
              <span
                className="font-mono text-xs bg-white/20 px-1.5 py-0.5 rounded-full tabular-nums"
                aria-label={`${bookingCount} scheduled bookings`}
              >
                {bookingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden w-11 h-11 rounded-xl bg-[#EEF2FB] dark:bg-[#131F4A] text-[#0E1D5C] dark:text-slate-100 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920]"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#0E1D5C]/10 dark:border-[#24346B] bg-white dark:bg-[#09102B] px-5 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-3 rounded-lg text-[15px] font-medium text-[#111629] dark:text-slate-200 hover:bg-[#EEF2FB] dark:hover:bg-[#131F4A] hover:text-[#0E1D5C] dark:hover:text-[#FF624A] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPatientPortalClick();
              }}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 bg-[#EEF2FB] dark:bg-[#131F4A] text-[#0E1D5C] dark:text-white border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm font-semibold py-2.5 px-5 rounded-full text-center cursor-pointer"
            >
              {firstName ? (
                <>
                  <UserCheck className="w-4 h-4 text-[#15803d] dark:text-[#2ECC71]" aria-hidden="true" />
                  <span>Patient Portal ({firstName})</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 text-[#E63920]" aria-hidden="true" />
                  <span>Patient Login</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookTestClick();
              }}
              className="mt-2 w-full bg-[#E63920] hover:bg-[#cc2e17] text-white text-sm font-semibold py-3 px-5 rounded-full text-center cursor-pointer"
            >
              Book Test{bookingCount > 0 ? ` (${bookingCount})` : ''}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
