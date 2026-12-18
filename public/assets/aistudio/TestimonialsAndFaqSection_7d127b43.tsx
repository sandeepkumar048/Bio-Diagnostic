import { useState } from 'react';
import { ChevronDown, Star } from 'lucide-react';
import { FAQS, TESTIMONIALS } from '../data/labData';

export function TestimonialsAndFaqSection() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQS[0].id);

  return (
    <>
      {/* Patient Testimonials */}
      <section className="bg-[#F7F9FD] dark:bg-[#09102B] py-20 lg:py-24 transition-colors duration-200">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-2.5">
              Patient Testimonials
            </p>
            <h2
              className="font-display text-3xl sm:text-[38px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-4"
              style={{ textWrap: 'balance' }}
            >
              What Our Patients Say About Us
            </h2>
            <p className="text-[15px] sm:text-base text-[#647087] dark:text-[#CBD5E1]">
              Trusted by families and referring physicians across Kathmandu for accurate reporting
              and courteous diagnostic care.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {TESTIMONIALS.map((t) => (
              <article
                key={t.id}
                className="rounded-3xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_12px_36px_rgba(14,29,92,0.06)] p-7 flex flex-col"
              >
                <div className="flex items-center gap-3.5 mb-5">
                  <div
                    aria-hidden="true"
                    className="w-12 h-12 rounded-full icon-box-gradient text-white font-display font-bold text-sm flex items-center justify-center shrink-0"
                  >
                    {t.initials}
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#111629] dark:text-white">
                      {t.name}
                    </h3>
                    <p className="text-xs text-[#647087] dark:text-slate-400">
                      {t.role} · {t.serviceUsed}
                    </p>
                  </div>
                </div>

                <div
                  className="flex items-center gap-1 mb-4 text-amber-400"
                  aria-label={`${t.rating} out of 5 stars`}
                >
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4 fill-current"
                      aria-hidden="true"
                    />
                  ))}
                </div>

                <p className="text-[15px] leading-relaxed text-[#647087] dark:text-[#CBD5E1] flex-1">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section
        id="faq"
        className="bg-white dark:bg-[#0D1536] py-20 lg:py-24 transition-colors duration-200"
      >
        <div className="max-w-[900px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-2.5">
              Frequently Asked Questions
            </p>
            <h2
              className="font-display text-3xl sm:text-[38px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-4"
              style={{ textWrap: 'balance' }}
            >
              Everything You Need To Know
            </h2>
            <p className="text-[15px] sm:text-base text-[#647087] dark:text-[#CBD5E1]">
              Answers to common questions about test preparation, home collection, and digital
              report access.
            </p>
          </div>

          <div className="space-y-3.5">
            {FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? 'bg-[#F7F9FD] dark:bg-[#131F4A] border-[#E63920]/45'
                      : 'bg-white dark:bg-[#131F4A]/70 border-[#0E1D5C]/12 dark:border-[#24346B]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${faq.id}`}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920] rounded-2xl"
                  >
                    <span className="font-display text-base font-semibold text-[#111629] dark:text-white">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#E63920] dark:text-[#FF624A] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={`faq-panel-${faq.id}`}
                      className="px-6 pb-5 text-[15px] leading-relaxed text-[#647087] dark:text-[#CBD5E1]"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
