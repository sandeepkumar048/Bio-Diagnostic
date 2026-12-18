import {
  Award,
  Clock,
  CloudDownload,
  Cpu,
  FileCheck2,
  Headphones,
  Home,
  ShieldCheck,
} from 'lucide-react';
import { WHY_CHOOSE_US } from '../data/labData';

const WHY_ICONS = {
  fileCheck: FileCheck2,
  award: Award,
  cpu: Cpu,
  cloudDownload: CloudDownload,
  home: Home,
  clock: Clock,
  shieldCheck: ShieldCheck,
  headphones: Headphones,
} as const;

export function WhyChooseSection() {
  return (
    <section
      id="why-us"
      className="bg-[#F7F9FD] dark:bg-[#09102B] py-20 lg:py-24 transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-2.5">
            Why Choose Us
          </p>
          <h2
            className="font-display text-3xl sm:text-[38px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-4"
            style={{ textWrap: 'balance' }}
          >
            Trusted Diagnostic Care With Advanced Medical Technology
          </h2>
          <p className="text-[15px] sm:text-base text-[#647087] dark:text-[#CBD5E1] leading-relaxed">
            We combine calibrated laboratory analyzers, certified pathologists, and patient-first
            digital access to deliver dependable clinical answers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {WHY_CHOOSE_US.map((item) => {
            const Icon = WHY_ICONS[item.iconKey];
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_12px_32px_rgba(14,29,92,0.06)] overflow-hidden text-center flex flex-col transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="h-1 w-full accent-bar-gradient" aria-hidden="true" />
                <div className="p-6 flex flex-col items-center flex-1">
                  <div className="w-12 h-12 rounded-xl icon-box-gradient text-white flex items-center justify-center mb-4 shadow-[0_8px_18px_rgba(14,29,92,0.2)]">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-[17px] font-semibold text-[#111629] dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#647087] dark:text-[#CBD5E1]">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
