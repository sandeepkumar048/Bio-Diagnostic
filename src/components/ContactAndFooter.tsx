import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, ExternalLink, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND_ASSETS, LAB_CONTACT, LAB_MAP_LOCATION } from '../data/labData';
import { validateNewsletterEmail } from '../utils/labLogic';
import { LabLocationMap } from './LabLocationMap';

interface ContactAndFooterProps {
  onSelectServiceLink: (serviceName: string) => void;
}

const FOOTER_SERVICES = [
  'Complete Blood Count',
  'Cardio Care Testing',
  'Diabetic Care',
  'Molecular Biology',
  'Histopathology',
] as const;

export function ContactAndFooter({ onSelectServiceLink }: ContactAndFooterProps) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    const res = validateNewsletterEmail(newsletterEmail);
    if (!res.ok) {
      setNewsletterError(res.error || 'Please enter a valid email address.');
      setNewsletterSubscribed(false);
      return;
    }
    setNewsletterError(null);
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <>
      {/* Contact Us Section */}
      <section
        id="contact"
        className="scroll-mt-20 bg-[#F7F9FD] dark:bg-[#09102B] py-20 lg:py-24 transition-colors duration-200"
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-2.5">
              Contact Us
            </p>
            <h2
              className="font-display text-3xl sm:text-[38px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-4"
              style={{ textWrap: 'balance' }}
            >
              Get In Touch With Our Healthcare Team
            </h2>
            <p className="text-[15px] sm:text-base text-[#647087] dark:text-[#CBD5E1]">
              Visit our Sukedhara (Kathmandu) or Gwarko (Lalitpur) reference centers, or call for
              test preparation advice and home sample collection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Locations Card */}
            <div className="rounded-2xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_12px_32px_rgba(14,29,92,0.06)] p-6 text-center flex flex-col items-center">
              <span className="w-12 h-12 rounded-xl icon-box-gradient text-white flex items-center justify-center mb-4 shadow-[0_8px_18px_rgba(14,29,92,0.2)]">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-base font-bold text-[#111629] dark:text-white mb-2.5">
                Our Locations
              </h3>
              <div className="space-y-1.5 text-sm text-[#647087] dark:text-[#CBD5E1] leading-relaxed">
                <p>3rd Floor, Oil Mill Building, Sukedhara, Kathmandu</p>
                <p>3rd Floor, Gwarko Complex, Gwarko Chowk, Lalitpur</p>
              </div>
            </div>

            {/* Phone Numbers Card */}
            <div className="rounded-2xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_12px_32px_rgba(14,29,92,0.06)] p-6 text-center flex flex-col items-center">
              <span className="w-12 h-12 rounded-xl icon-box-gradient text-white flex items-center justify-center mb-4 shadow-[0_8px_18px_rgba(14,29,92,0.2)]">
                <Phone className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-base font-bold text-[#111629] dark:text-white mb-2.5">
                Phone Numbers
              </h3>
              <div className="space-y-1.5 text-sm text-[#647087] dark:text-[#CBD5E1] leading-relaxed">
                <p>
                  <a
                    href="tel:014536400"
                    className="font-mono hover:text-[#D63018] dark:hover:text-[#FF624A] transition-colors"
                  >
                    01-4536400
                  </a>{' '}
                  (Sukedhara)
                </p>
                <p>
                  <a
                    href="tel:015200364"
                    className="font-mono hover:text-[#D63018] dark:hover:text-[#FF624A] transition-colors"
                  >
                    01-5200364
                  </a>{' '}
                  (Gwarko)
                </p>
              </div>
            </div>

            {/* Email & Website Card */}
            <div className="rounded-2xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_12px_32px_rgba(14,29,92,0.06)] px-5 py-6 text-center flex flex-col items-center">
              <span className="w-12 h-12 rounded-xl icon-box-gradient text-white flex items-center justify-center mb-4 shadow-[0_8px_18px_rgba(14,29,92,0.2)]">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-base font-bold text-[#111629] dark:text-white mb-2.5">
                Email &amp; Website
              </h3>
              <div className="space-y-1.5 text-[13px] text-[#647087] dark:text-[#CBD5E1] leading-relaxed break-words max-w-full">
                <p>
                  <a
                    href={`mailto:${LAB_CONTACT.email}`}
                    className="hover:text-[#D63018] dark:hover:text-[#FF624A] transition-colors"
                  >
                    {LAB_CONTACT.email}
                  </a>
                </p>
                <p>
                  <a
                    href={`https://${LAB_CONTACT.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#D63018] dark:hover:text-[#FF624A] transition-colors"
                  >
                    {LAB_CONTACT.website}
                  </a>
                </p>
              </div>
            </div>

            {/* Working Hours Card */}
            <div className="rounded-2xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_12px_32px_rgba(14,29,92,0.06)] p-6 text-center flex flex-col items-center">
              <span className="w-12 h-12 rounded-xl icon-box-gradient text-white flex items-center justify-center mb-4 shadow-[0_8px_18px_rgba(14,29,92,0.2)]">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-base font-bold text-[#111629] dark:text-white mb-2.5">
                Working Hours
              </h3>
              <div className="space-y-1.5 text-sm text-[#647087] dark:text-[#CBD5E1] leading-relaxed">
                <p>Sun - Sat : 6:00 AM - 8:00 PM</p>
                <p>Home Collection from 6:00 AM</p>
              </div>
            </div>
          </div>

          <LabLocationMap />
        </div>
      </section>

      {/* Deep Brand Navy Footer derived from Bio Diagnostics Logo */}
      <footer className="bg-[#09102B] text-white pt-20 pb-10 border-t border-[#24346B]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
            {/* Brand column with official logo + accreditations */}
            <div className="lg:col-span-4">
              <a
                href="#home"
                aria-label="Biodiagnostics Path Labs — Home"
                className="inline-block bg-white rounded-xl px-3.5 py-2 mb-4"
              >
                <img
                  src={BRAND_ASSETS.logo}
                  alt="BIO DIAGNOSTICS — A Reference Laboratory"
                  className="h-11 w-auto object-contain"
                />
              </a>
              <p className="font-display text-sm font-semibold text-[#FF624A] mb-2">
                {LAB_CONTACT.brandName}
              </p>
              <p className="text-sm leading-relaxed text-[#CBD5E1] max-w-sm mb-4">
                Nepal Government Approved · Center for Advanced Laboratory Services. ISO 15189:2022,
                ilac-MRA, and QAI accredited clinical reference laboratory.
              </p>
              <div className="inline-block bg-white rounded-xl px-3 py-2">
                <img
                  src={BRAND_ASSETS.accreditations}
                  alt="10 Years Service Excellence, ISO 15189:2022 Certified, ilac-MRA, and QAI"
                  className="h-9 w-auto object-contain"
                />
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-base font-semibold text-white mb-4">
                Quick Links
              </h3>
              <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
                {[
                  { label: 'Home', href: '#home' },
                  { label: 'About Us', href: '#about' },
                  { label: 'Health Packages', href: '#packages' },
                  { label: 'Online Reports', href: '#reports' },
                  { label: 'Book Appointment', href: '#appointment' },
                ].map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="hover:text-[#FF624A] transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Our Services */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-base font-semibold text-white mb-4">
                Our Services
              </h3>
              <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
                {FOOTER_SERVICES.map((svc) => (
                  <li key={svc}>
                    <button
                      type="button"
                      onClick={() => onSelectServiceLink(svc)}
                      className="hover:text-[#FF624A] transition-colors text-left cursor-pointer"
                    >
                      {svc}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div className="lg:col-span-4">
              <h3 className="font-display text-base font-semibold text-white mb-4">
                Contact Info
              </h3>
              <div className="space-y-3.5 text-sm text-[#CBD5E1]">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-xl bg-white/8 text-[#FF624A] flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <div>3rd Floor, Oil Mill Building, Sukedhara, Kathmandu</div>
                    <div>3rd Floor, Gwarko Complex, Gwarko Chowk, Lalitpur</div>
                    <a
                      href={LAB_MAP_LOCATION.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF624A] hover:underline pt-0.5"
                    >
                      <span>View Sukedhara Lab on Google Maps</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-white/8 text-[#FF624A] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono">
                    <a href="tel:014536400" className="hover:text-[#FF624A] transition-colors">
                      01-4536400
                    </a>{' '}
                    /{' '}
                    <a href="tel:015200364" className="hover:text-[#FF624A] transition-colors">
                      01-5200364
                    </a>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-white/8 text-[#FF624A] flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <a
                    href="https://www.biodiagnostic.com.np"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#FF624A] transition-colors"
                  >
                    www.biodiagnostic.com.np
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-white/8 text-[#FF624A] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <a
                    href="mailto:nepal.biodiagnostic.co.in@gmail.com"
                    className="break-words hover:text-[#FF624A] transition-colors"
                  >
                    nepal.biodiagnostic.co.in@gmail.com
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Newsletter banner */}
          <div className="my-12 rounded-[28px] bg-[#131F4A]/80 border border-[#24346B] p-7 sm:p-9 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl sm:text-[28px] font-bold text-white mb-1.5">
                Subscribe Our Newsletter
              </h3>
              <p className="text-sm text-[#CBD5E1]">
                Get preventive healthcare updates, seasonal screening offers, and diagnostic news.
              </p>
            </div>

            <div className="w-full lg:w-auto lg:min-w-[440px]">
              <form
                onSubmit={handleSubscribe}
                noValidate
                className="flex flex-col sm:flex-row gap-3"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address for newsletter
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterError) setNewsletterError(null);
                  }}
                  placeholder="Enter your email"
                  className="flex-1 px-5 py-3.5 rounded-2xl bg-white text-[#111629] placeholder:text-[#647087] text-sm focus:outline-none focus:ring-2 focus:ring-[#E63920]"
                />
                <button
                  type="submit"
                  className="bg-[#E63920] hover:bg-[#cc2e17] text-white text-sm font-semibold px-7 py-3.5 rounded-2xl whitespace-nowrap shrink-0 shadow-[0_8px_20px_rgba(230,57,32,0.3)] hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
              {newsletterError && (
                <p role="alert" className="mt-2 text-xs text-rose-400">
                  {newsletterError}
                </p>
              )}
              {newsletterSubscribed && (
                <p
                  role="status"
                  className="mt-2 text-xs text-[#2ECC71] flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    Thank you! You are subscribed to Biodiagnostics Path Labs health updates.
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="text-center pt-2">
            <p className="text-sm text-[#94A3B8]">
              © 2026 Biodiagnostics Path Labs. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
