import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AppointmentSection } from './components/AppointmentSection';
import { ContactAndFooter } from './components/ContactAndFooter';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HomeCollectionSection } from './components/HomeCollectionSection';
import { PackagesSection } from './components/PackagesSection';
import { ReportsSection } from './components/ReportsSection';
import { ServicesSection } from './components/ServicesSection';
import { TestimonialsAndFaqSection } from './components/TestimonialsAndFaqSection';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { WhyChooseSection } from './components/WhyChooseSection';
import { SERVICES, type DiagnosticService } from './data/labData';
import type { BookedAppointment } from './utils/labLogic';

const BOOKINGS_STORAGE_KEY = 'ebiodiagnostic_bookings_v1';
const THEME_STORAGE_KEY = 'ebiodiagnostic_theme_v1';

function loadStoredBookings(): BookedAppointment[] {
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredTheme(): boolean {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(loadStoredTheme);
  const [activeService, setActiveService] = useState<DiagnosticService | null>(null);
  const [preselectedTest, setPreselectedTest] = useState<string>('');
  const [preselectedHomeCollection, setPreselectedHomeCollection] = useState<boolean>(false);
  const [bookings, setBookings] = useState<BookedAppointment[]>(loadStoredBookings);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors in restricted environments
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore storage errors
    }
  }, [bookings]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookSpecificTest = (testName: string) => {
    setPreselectedTest(testName);
    scrollToSection('appointment');
  };

  const handleBookHomeCollection = () => {
    setPreselectedHomeCollection(true);
    scrollToSection('appointment');
  };

  const handleAddBooking = (booking: BookedAppointment) => {
    setBookings((prev) => [booking, ...prev]);
  };

  const handleCancelBooking = (bookingRef: string) => {
    setBookings((prev) => prev.filter((b) => b.bookingRef !== bookingRef));
  };

  const handleFooterServiceClick = (serviceName: string) => {
    const found = SERVICES.find((s) => s.name === serviceName);
    if (found) {
      setActiveService(found);
      scrollToSection('services');
    } else {
      handleBookSpecificTest(serviceName);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FD] text-[#111629] dark:bg-[#09102B] dark:text-[#F8FAFC] transition-colors duration-200">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Header
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onBookTestClick={() => scrollToSection('appointment')}
        bookingCount={bookings.length}
      />

      <main>
        <HeroSection
          onBookTest={() => scrollToSection('appointment')}
          onViewReports={() => scrollToSection('reports')}
        />

        <AboutSection />

        <ServicesSection
          activeService={activeService}
          onSelectService={setActiveService}
          onBookService={handleBookSpecificTest}
        />

        <PackagesSection onBookPackage={handleBookSpecificTest} />

        <WhyChooseSection />

        <ReportsSection />

        <AppointmentSection
          preselectedTest={preselectedTest}
          preselectedHomeCollection={preselectedHomeCollection}
          bookings={bookings}
          onAddBooking={handleAddBooking}
          onCancelBooking={handleCancelBooking}
        />

        <HomeCollectionSection onBookHomeCollection={handleBookHomeCollection} />

        <TestimonialsAndFaqSection />
      </main>

      <ContactAndFooter onSelectServiceLink={handleFooterServiceClick} />

      <WhatsAppWidget />
    </div>
  );
}
