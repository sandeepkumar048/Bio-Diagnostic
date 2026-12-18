import { useEffect } from 'react';
import {
  ArrowRight,
  Clock,
  Dna,
  Droplets,
  HeartPulse,
  Microscope,
  ShieldAlert,
  Syringe,
  X,
} from 'lucide-react';
import { SERVICES, type DiagnosticService } from '../data/labData';

interface ServicesSectionProps {
  activeService: DiagnosticService | null;
  onSelectService: (service: DiagnosticService | null) => void;
  onBookService: (serviceName: string) => void;
}

const SERVICE_ICONS = {
  droplet: Droplets,
  heart: HeartPulse,
  syringe: Syringe,
  dna: Dna,
  shield: ShieldAlert,
  microscope: Microscope,
} as const;

export function ServicesSection({
  activeService,
  onSelectService,
  onBookService,
}: ServicesSectionProps) {
  useEffect(() => {
    if (!activeService) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeService, onSelectService]);

  return (
    <section
      id="services"
      className="scroll-mt-20 bg-[#F7F9FD] dark:bg-[#09102B] py-20 lg:py-24 transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-2.5">
            Our Services
          </p>
          <h2
            className="font-display text-3xl sm:text-[38px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-4"
            style={{ textWrap: 'balance' }}
          >
            Comprehensive Diagnostic &amp; Laboratory Services
          </h2>
          <p className="text-[15px] sm:text-base text-[#647087] dark:text-[#CBD5E1] leading-relaxed">
            Accurate, reproducible pathology and clinical testing powered by automated analyzers and
            senior medical professionals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {SERVICES.map((service) => {
            const Icon = SERVICE_ICONS[service.iconKey];
            return (
              <article
                key={service.id}
                className="group relative rounded-2xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_12px_36px_rgba(14,29,92,0.06)] hover:shadow-[0_18px_46px_rgba(14,29,92,0.12)] hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col"
              >
                <div className="h-1.5 w-full accent-bar-gradient" aria-hidden="true" />

                <div className="p-7 flex flex-col flex-1">
                  <div className="w-12 h-12 rounded-xl icon-box-gradient text-white flex items-center justify-center mb-5 shadow-[0_8px_18px_rgba(14,29,92,0.22)]">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>

                  <h3 className="font-display text-xl font-semibold text-[#111629] dark:text-white mb-2.5">
                    {service.name}
                  </h3>

                  <p className="text-[15px] leading-relaxed text-[#647087] dark:text-[#CBD5E1] mb-5 flex-1">
                    {service.shortDescription}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-[#24346B] gap-3">
                    <span className="text-xs text-[#647087] dark:text-slate-400 font-mono tabular-nums">
                      {service.turnaround} · Rs. {service.startingPrice.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectService(service)}
                      aria-label={`View details for ${service.name}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D63018] dark:text-[#FF624A] hover:text-[#0E1D5C] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920] rounded"
                    >
                      <span>Learn More</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Service Detail Modal */}
      {activeService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09102B]/70 backdrop-blur-sm overflow-y-auto"
          onClick={() => onSelectService(null)}
        >
          <div
            className="w-full max-w-xl my-auto rounded-3xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/15 dark:border-[#24346B] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-2 w-full accent-bar-gradient" aria-hidden="true" />
            <div className="p-7 sm:p-8">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-1">
                    Department Overview
                  </p>
                  <h3
                    id="service-modal-title"
                    className="font-display text-2xl font-bold text-[#0E1D5C] dark:text-white"
                  >
                    {activeService.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectService(null)}
                  aria-label="Close service details"
                  className="w-10 h-10 rounded-full bg-[#EEF2FB] dark:bg-[#09102B] text-[#0E1D5C] dark:text-slate-200 flex items-center justify-center hover:bg-[#dfe7f7] dark:hover:bg-[#1B2B63] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920]"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <p className="text-[15px] leading-relaxed text-[#647087] dark:text-[#CBD5E1] mb-6">
                {activeService.clinicalOverview}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                <div className="rounded-xl bg-[#EEF2FB] dark:bg-[#09102B] p-3.5">
                  <div className="text-xs text-[#647087] dark:text-slate-400 mb-0.5">
                    Turnaround
                  </div>
                  <div className="text-sm font-semibold text-[#0E1D5C] dark:text-white flex items-center gap-1.5">
                    <Clock
                      className="w-3.5 h-3.5 text-[#E63920] dark:text-[#FF624A]"
                      aria-hidden="true"
                    />
                    <span>{activeService.turnaround}</span>
                  </div>
                </div>
                <div className="rounded-xl bg-[#EEF2FB] dark:bg-[#09102B] p-3.5">
                  <div className="text-xs text-[#647087] dark:text-slate-400 mb-0.5">
                    Specimen
                  </div>
                  <div className="text-sm font-semibold text-[#0E1D5C] dark:text-white">
                    {activeService.sampleType}
                  </div>
                </div>
                <div className="rounded-xl bg-[#EEF2FB] dark:bg-[#09102B] p-3.5">
                  <div className="text-xs text-[#647087] dark:text-slate-400 mb-0.5">
                    Preparation
                  </div>
                  <div className="text-sm font-semibold text-[#0E1D5C] dark:text-white">
                    {activeService.fastingRequired}
                  </div>
                </div>
              </div>

              <div className="mb-7">
                <h4 className="text-sm font-semibold text-[#111629] dark:text-white mb-2.5">
                  Key Parameters Covered
                </h4>
                <ul className="space-y-2">
                  {activeService.parameters.map((param) => (
                    <li
                      key={param}
                      className="flex items-start gap-2.5 text-sm text-[#111629] dark:text-[#CBD5E1]"
                    >
                      <span
                        className="text-[#2ECC71] font-bold leading-5"
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                      <span>{param}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-100 dark:border-[#24346B]">
                <div>
                  <span className="text-xs text-[#647087] dark:text-slate-400 block">
                    Starting From
                  </span>
                  <span className="font-display text-2xl font-bold text-[#0E1D5C] dark:text-[#FF624A] tabular-nums">
                    Rs. {activeService.startingPrice.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectService(null)}
                    className="px-5 py-2.5 rounded-full text-sm font-semibold text-[#647087] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1B2B63] transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const name = activeService.name;
                      onSelectService(null);
                      onBookService(name);
                    }}
                    className="btn-primary-gradient text-white text-sm font-semibold px-6 py-2.5 rounded-full shadow-[0_8px_20px_rgba(14,29,92,0.25)] cursor-pointer whitespace-nowrap"
                  >
                    Book This Test
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
