import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  FEATURED_INDUSTRIES,
  SITE_BRAND,
  type IndustryItem,
} from '../data/siteContent';
import { DETAILED_INDUSTRIES } from '../data/industriesPageData';
import { SafeImage } from './SafeImage';

type SectorFilter = 'all' | 'it' | 'non-it';

interface IndustriesSectionProps {
  onSelectIndustryInquiry: (industryName: string) => void;
  onExploreAllIndustries: () => void;
}

export function IndustriesSection({
  onSelectIndustryInquiry,
  onExploreAllIndustries,
}: IndustriesSectionProps) {
  const [filter, setFilter] = useState<SectorFilter>('all');

  const sourceList: IndustryItem[] = FEATURED_INDUSTRIES;
  const visibleIndustries = sourceList.filter((item) =>
    filter === 'all' ? true : item.group === filter
  );

  const photoIndustries = visibleIndustries.filter((item) => Boolean(item.image));
  const compactIndustries = visibleIndustries.filter((item) => !item.image);

  return (
    <section
      id="industries"
      className="scroll-mt-[72px] bg-surface-50 py-12 sm:py-16 lg:py-22 border-b border-slate-200/80"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        {/* Header + Interactive Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 sm:pb-10 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-electric-600">
              Industries We Serve
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              {SITE_BRAND.industriesHeader.title}
            </h2>
            <p className="mt-4 text-base leading-[1.68] text-ink-600">
              {SITE_BRAND.industriesHeader.description}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter industries"
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/75 w-full sm:w-fit shrink-0"
          >
            {[
              { id: 'all', label: 'All Sectors' },
              { id: 'it', label: 'IT & Digital' },
              { id: 'non-it', label: 'Non-IT & Core' },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id as SectorFilter)}
                  className={`min-h-[38px] px-4 py-2 text-[13px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-electric-600 ${
                    active
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-ink-600 hover:text-navy-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Photographic showcase cards */}
        {photoIndustries.length > 0 && (
          <div
            className={`mt-8 sm:mt-10 grid grid-cols-1 gap-6 sm:gap-8 ${
              photoIndustries.length === 1
                ? 'md:grid-cols-2'
                : photoIndustries.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {photoIndustries.map((industry) => (
              <article
                key={industry.id}
                className="group flex flex-col bg-white rounded-xl overflow-hidden border border-slate-200/90 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-electric-600/40 hover:shadow-[0_14px_30px_rgba(10,25,50,0.06)]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-surface-100">
                  <SafeImage
                    src={industry.image!}
                    alt={industry.imageAlt ?? industry.name}
                    fallbackLabel={industry.name}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="text-xs font-medium text-electric-600">
                    {industry.categoryLabel}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-navy-900 leading-snug">
                    {industry.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-ink-600 flex-1">
                    {industry.summary}
                  </p>
                  <p className="mt-4 pt-4 border-t border-slate-100 text-xs text-ink-500 leading-relaxed">
                    {industry.roles.join(' · ')}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectIndustryInquiry(industry.name)}
                    className="mt-5 inline-flex min-h-[36px] items-center gap-1.5 text-[13px] font-semibold text-navy-900 group-hover:text-electric-600 transition-colors w-fit cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 rounded-sm"
                  >
                    Hire in this sector
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Structured typographic industry cards */}
        {compactIndustries.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {compactIndustries.map((industry) => (
              <article
                key={industry.id}
                className="group flex flex-col justify-between bg-white rounded-xl p-6 border border-slate-200/90 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-electric-600/40 hover:shadow-[0_14px_30px_rgba(10,25,50,0.06)]"
              >
                <div>
                  <span className="text-xs font-medium text-electric-600">
                    {industry.categoryLabel}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-navy-900 leading-snug">
                    {industry.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-ink-600">
                    {industry.summary}
                  </p>
                </div>
                <div>
                  <p className="mt-5 pt-4 border-t border-slate-100 text-xs text-ink-500 leading-relaxed">
                    {industry.roles.join(' · ')}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectIndustryInquiry(industry.name)}
                    className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 text-[13px] font-semibold text-navy-900 group-hover:text-electric-600 transition-colors w-fit cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 rounded-sm"
                  >
                    Hire in this sector
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Explore All Industries navigation link */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 sm:pt-8 border-t border-slate-200">
          <p className="text-sm text-ink-600">
            Showing {visibleIndustries.length} featured sectors across{' '}
            {DETAILED_INDUSTRIES.length} industry practices
          </p>

          <button
            type="button"
            onClick={onExploreAllIndustries}
            className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-navy-900/20 bg-white px-6 py-3 text-sm font-semibold text-navy-900 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-navy-900 hover:bg-navy-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-600 cursor-pointer"
          >
            Explore All Industries
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
