import { Clock, ShieldCheck, ThermometerSnowflake, UserCheck } from 'lucide-react';
import { LAB_IMAGES } from '../data/labData';
import { SafeImage } from './SafeImage';

interface HomeCollectionSectionProps {
  onBookHomeCollection: () => void;
}

const HOME_PROTOCOLS = [
  {
    icon: UserCheck,
    title: 'Certified Phlebotomists',
    detail: 'Trained healthcare specialists following strict venipuncture hygiene.',
  },
  {
    icon: ShieldCheck,
    title: 'Single-Use Sterile Kits',
    detail: 'Factory-sealed needles, vacutainers, and barcoded tubes opened in front of you.',
  },
  {
    icon: ThermometerSnowflake,
    title: 'Cold-Chain Transport',
    detail: 'Insulated temperature-controlled carriers preserve sample integrity to the lab.',
  },
] as const;

export function HomeCollectionSection({ onBookHomeCollection }: HomeCollectionSectionProps) {
  return (
    <section
      id="home-collection"
      className="bg-white dark:bg-[#0D1536] py-20 lg:py-24 transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left column: Copy + 3 protocol points + CTA */}
        <div className="lg:col-span-6">
          <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-2.5">
            Home Collection
          </p>
          <h2
            className="font-display text-3xl sm:text-[38px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-4"
            style={{ textWrap: 'balance' }}
          >
            Safe &amp; Hygienic Sample Collection At Home
          </h2>
          <p className="text-[15px] sm:text-base leading-relaxed text-[#647087] dark:text-[#CBD5E1] mb-8">
            Our trained healthcare professionals dispatched from Sukedhara and Gwarko provide
            convenient doorstep blood and urine sample collection across Kathmandu and Lalitpur with
            complete safety and hygiene protocols.
          </p>

          <div className="space-y-4 mb-9">
            {HOME_PROTOCOLS.map(({ icon: Icon, title, detail }) => (
              <div
                key={title}
                className="flex items-start gap-4 rounded-2xl bg-[#F7F9FD] dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] p-4"
              >
                <span className="w-11 h-11 rounded-xl icon-box-gradient text-white flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-[15px] font-semibold text-[#111629] dark:text-white">
                    {title}
                  </h3>
                  <p className="text-sm text-[#647087] dark:text-[#CBD5E1]">{detail}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onBookHomeCollection}
            className="btn-primary-gradient text-white text-[15px] font-semibold px-8 py-3.5 rounded-full shadow-[0_12px_28px_rgba(14,29,92,0.24)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920]"
          >
            Book Home Collection
          </button>
        </div>

        {/* Right column: Branded diagnostic laboratory photograph + Same Day Booking overlay */}
        <div className="lg:col-span-6 relative">
          <div className="max-w-[440px] mx-auto lg:ml-auto lg:mr-0 relative">
            <div className="rounded-[28px] overflow-hidden bg-white dark:bg-[#131F4A] shadow-[0_20px_55px_rgba(14,29,92,0.14)] dark:shadow-[0_20px_55px_rgba(0,0,0,0.45)] border border-[#0E1D5C]/10 dark:border-[#24346B]">
              <SafeImage
                src={LAB_IMAGES.homeCollection}
                alt="Biodiagnostics Path Labs reference laboratory scientists processing barcoded blood samples with automated analyzers and microscopes"
                fallbackLabel="Biodiagnostics Reference Laboratory"
                className="w-full aspect-[2/3] object-cover object-[50%_18%]"
              />
            </div>

            <div className="sm:absolute sm:-bottom-5 sm:-left-6 mt-4 sm:mt-0 inline-flex items-center gap-3.5 rounded-2xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/12 dark:border-[#24346B] shadow-[0_16px_40px_rgba(14,29,92,0.15)] px-5 py-4">
              <span className="w-11 h-11 rounded-xl bg-[#FEF2F0] dark:bg-[#E63920]/20 text-[#E63920] dark:text-[#FF624A] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h4 className="font-display text-sm font-bold text-[#0E1D5C] dark:text-white">
                  Same Day Booking
                </h4>
                <p className="text-xs text-[#647087] dark:text-[#CBD5E1]">
                  Kathmandu &amp; Lalitpur · 6:00 AM – 6:00 PM
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
