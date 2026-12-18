import { useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { HEALTH_PACKAGES, type PackageCategory } from '../data/labData';
import { calculatePackageSavings, filterHealthPackages } from '../utils/labLogic';
import { SafeImage } from './SafeImage';

interface PackagesSectionProps {
  onBookPackage: (packageName: string) => void;
}

const CATEGORIES: PackageCategory[] = [
  'All',
  'General',
  'Cardiac & Diabetic',
  'Specialized',
];

export function PackagesSection({ onBookPackage }: PackagesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<PackageCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPackages = useMemo(
    () => filterHealthPackages(HEALTH_PACKAGES, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  return (
    <section
      id="packages"
      className="scroll-mt-20 bg-white dark:bg-[#0D1536] py-20 lg:py-24 transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-2.5">
            Health Packages
          </p>
          <h2
            className="font-display text-3xl sm:text-[38px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-4"
            style={{ textWrap: 'balance' }}
          >
            Affordable Preventive Health Checkup Packages
          </h2>
          <p className="text-[15px] sm:text-base text-[#647087] dark:text-[#CBD5E1] leading-relaxed">
            Choose comprehensive diagnostic profiles designed for early detection, chronic care
            monitoring, and annual preventive wellness.
          </p>
        </div>

        {/* Interactive filter bar + search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-10">
          <div
            role="tablist"
            aria-label="Filter health packages by category"
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#EEF2FB] dark:bg-[#131F4A]"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920] ${
                    active
                      ? 'bg-[#0E1D5C] dark:bg-[#E63920] text-white shadow-sm'
                      : 'text-[#0E1D5C] dark:text-slate-300 hover:bg-white/80 dark:hover:bg-[#1B2B63]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative md:w-72">
            <Search
              className="w-4 h-4 text-[#647087] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="package-search" className="sr-only">
              Search health packages or biomarkers
            </label>
            <input
              id="package-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tests (e.g. Thyroid, HbA1c)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F9FD] dark:bg-[#131F4A] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white placeholder:text-[#647087] dark:placeholder:text-slate-400 focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
            />
          </div>
        </div>

        {filteredPackages.length === 0 ? (
          <div className="rounded-2xl bg-[#F7F9FD] dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] p-10 text-center">
            <p className="text-base font-semibold text-[#111629] dark:text-white mb-2">
              No health packages matched &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-sm text-[#647087] dark:text-[#CBD5E1] mb-4">
              Try clearing your search or switching back to all preventive categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="px-5 py-2 rounded-full text-sm font-semibold bg-[#0E1D5C] text-white hover:bg-[#091340] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredPackages.map((pkg) => {
              const { discountPercent } = calculatePackageSavings(
                pkg.originalPrice,
                pkg.price
              );
              return (
                <article
                  key={pkg.id}
                  className={`rounded-3xl bg-white dark:bg-[#131F4A] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 ${
                    pkg.featured
                      ? 'border-2 border-[#E63920] shadow-[0_18px_48px_rgba(230,57,32,0.14)]'
                      : 'border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_14px_40px_rgba(14,29,92,0.06)]'
                  }`}
                >
                  <div className="relative h-48 overflow-hidden bg-[#EEF2FB] dark:bg-[#09102B]">
                    <SafeImage
                      src={pkg.image}
                      alt={pkg.imageAlt}
                      fallbackLabel={pkg.name}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#09102B]/75 via-[#09102B]/15 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-semibold text-white">
                      <span>{pkg.tagline}</span>
                      <span className="font-mono tabular-nums">
                        {pkg.totalParameters} Parameters · Save {discountPercent}%
                      </span>
                    </div>
                  </div>

                  <div className="p-6 sm:p-7 flex flex-col flex-1">
                    <h3 className="font-display text-xl font-bold text-[#0E1D5C] dark:text-white mb-2">
                      {pkg.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#647087] dark:text-[#CBD5E1] mb-5">
                      {pkg.description}
                    </p>

                    <ul className="space-y-2.5 mb-6 flex-1">
                      {pkg.testsIncluded.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[#111629] dark:text-slate-200"
                        >
                          <Check
                            className="w-4 h-4 text-[#2ECC71] shrink-0 mt-0.5 stroke-[2.75]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-4 border-t border-slate-100 dark:border-[#24346B]">
                      <div className="flex items-baseline justify-between gap-2 mb-4">
                        <div className="flex items-baseline gap-2.5">
                          <span className="text-sm text-[#9CA3AF] line-through font-mono tabular-nums">
                            Rs. {pkg.originalPrice.toLocaleString()}
                          </span>
                          <span className="font-display text-2xl font-bold text-[#0E1D5C] dark:text-[#FF624A] tabular-nums">
                            Rs. {pkg.price.toLocaleString()}
                          </span>
                        </div>
                        <span className="text-xs text-[#647087] dark:text-slate-400">
                          {pkg.turnaround}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onBookPackage(pkg.name)}
                        aria-label={`Book ${pkg.name}`}
                        className={`w-full text-white text-sm font-semibold py-3 px-6 rounded-full hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920] ${
                          pkg.featured
                            ? 'bg-[#E63920] hover:bg-[#cc2e17] shadow-[0_8px_22px_rgba(230,57,32,0.28)]'
                            : 'btn-primary-gradient shadow-[0_8px_22px_rgba(14,29,92,0.22)]'
                        }`}
                      >
                        Book Package
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
