import { BRAND_ASSETS, LAB_IMAGES, LAB_STATS } from '../data/labData';
import { SafeImage } from './SafeImage';

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-20 bg-white dark:bg-[#0D1536] py-20 lg:py-24 transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
        {/* Left: Branded clinical laboratory technician image */}
        <div className="lg:col-span-6 flex">
          <div className="w-full rounded-[24px] overflow-hidden bg-white dark:bg-[#131F4A] shadow-[0_18px_50px_rgba(14,29,92,0.12)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.45)] border border-[#0E1D5C]/10 dark:border-[#24346B]">
            <SafeImage
              src={LAB_IMAGES.about}
              alt="Biodiagnostics Path Labs clinical laboratory technician pipetting a blood sample beside a microscope and automated analyzer"
              fallbackLabel="Biodiagnostics Path Labs Reference Facility"
              className="w-full aspect-[7/8] lg:aspect-auto lg:h-full object-cover object-top"
            />
          </div>
        </div>

        {/* Right: Editorial overview + official accreditation strip + 2x2 stat grid */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-3">
            About Biodiagnostics Path Labs
          </p>
          <h2
            className="font-display text-3xl sm:text-[36px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-4"
            style={{ textWrap: 'balance' }}
          >
            Center for Advanced Laboratory Services
          </h2>
          <p className="text-[15px] sm:text-base leading-relaxed text-[#647087] dark:text-[#CBD5E1] mb-6">
            A Nepal Government Approved reference laboratory serving Kathmandu and Lalitpur with
            over 10 years of service excellence. Accredited under ISO 15189:2022, ilac-MRA, and QAI
            quality standards for dependable clinical pathology and molecular testing.
          </p>

          {/* Official Accreditation Seals from Letterhead */}
          <div className="mb-6 rounded-2xl bg-white border border-[#0E1D5C]/12 p-4 sm:px-5 shadow-[0_8px_24px_rgba(14,29,92,0.06)]">
            <p className="text-xs font-semibold text-[#0E1D5C] mb-2.5">
              Official Accreditations &amp; Recognition
            </p>
            <img
              src={BRAND_ASSETS.accreditations}
              alt="10 Years Service Excellence, ISO 15189:2022 Certified, ilac-MRA, and QAI accreditations"
              className="w-full max-w-[460px] h-auto object-contain"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            {LAB_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-[#EEF2FB] dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] p-5 text-center transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="font-display text-2xl sm:text-[30px] font-bold text-[#0E1D5C] dark:text-[#FF624A] tabular-nums mb-1">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-[#647087] dark:text-[#CBD5E1]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
