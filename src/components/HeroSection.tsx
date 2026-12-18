import { Clock, FileCheck2, Home, UserCheck } from 'lucide-react';
import { LAB_IMAGES } from '../data/labData';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onBookTest: () => void;
  onViewReports: () => void;
}

const HERO_HIGHLIGHTS = [
  { label: 'Accurate Reports', icon: FileCheck2 },
  { label: 'Certified Experts', icon: UserCheck },
  { label: 'Home Collection', icon: Home },
  { label: 'Fast Results', icon: Clock },
] as const;

export function HeroSection({ onBookTest, onViewReports }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="bg-[#F7F9FD] dark:bg-[#09102B] pt-10 pb-20 lg:pt-14 lg:pb-24 transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
        {/* Left column: Value proposition, CTAs, and 2x2 highlight strip */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-4">
            Nepal Government Approved · ISO 15189:2022 Certified Reference Lab
          </p>

          <h1
            className="font-display text-[36px] sm:text-[46px] lg:text-[52px] font-bold leading-[1.14] tracking-tight text-[#0E1D5C] dark:text-white mb-5 max-w-xl"
            style={{ textWrap: 'balance' }}
          >
            Trusted Diagnostic &amp; Pathology Services for Better Healthcare
          </h1>

          <p className="text-base sm:text-[17px] leading-relaxed text-[#647087] dark:text-[#CBD5E1] mb-8 max-w-lg">
            Biodiagnostics Path Labs — Center for Advanced Laboratory Services across Sukedhara,
            Kathmandu and Gwarko, Lalitpur, delivering verified reports and hygienic home sample
            collection.
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-10">
            <button
              type="button"
              onClick={onBookTest}
              className="btn-primary-gradient text-white text-[15px] font-semibold px-7 py-3.5 rounded-full shadow-[0_12px_28px_rgba(14,29,92,0.24)] hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920]"
            >
              Book Test
            </button>
            <button
              type="button"
              onClick={onViewReports}
              className="border-2 border-[#E63920] text-[#D63018] dark:text-[#FF624A] dark:border-[#FF624A] hover:bg-[#E63920] hover:text-white dark:hover:bg-[#E63920] dark:hover:text-white text-[15px] font-semibold px-7 py-3 rounded-full transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920]"
            >
              View Reports
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {HERO_HIGHLIGHTS.map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center gap-3.5 px-5 py-4 rounded-2xl bg-white/95 dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_12px_32px_rgba(14,29,92,0.06)]"
              >
                <span className="w-10 h-10 rounded-xl bg-[#FEF2F0] dark:bg-[#E63920]/20 text-[#E63920] dark:text-[#FF624A] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-[15px] font-medium text-[#111629] dark:text-slate-100">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Branded Biodiagnostics sample collection image */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div className="w-full max-w-[540px] lg:max-w-none lg:h-full rounded-[28px] overflow-hidden shadow-[0_20px_60px_rgba(14,29,92,0.14)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.45)] border border-[#0E1D5C]/10 dark:border-[#24346B] bg-white dark:bg-[#131F4A]">
            <SafeImage
              src={LAB_IMAGES.hero}
              alt="Biodiagnostics Path Labs certified phlebotomist collecting a blood sample from a smiling patient with official ISO 15189:2022, ilac-MRA, and QAI accreditations"
              fallbackLabel="Biodiagnostics Path Labs — Sample Collection"
              className="w-full aspect-[4/5] lg:aspect-auto lg:h-full object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
