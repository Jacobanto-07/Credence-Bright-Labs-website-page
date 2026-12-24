import { WHY_PILLARS } from '../data/siteContent';

export function WhySection() {
  return (
    <section
      id="about"
      className="scroll-mt-[72px] bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
          {/* Left Editorial Anchor */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="text-[13px] font-medium text-electric-600">
              Why Credence Bright Labs
            </p>
            <h2 className="mt-3 font-display headline-balance text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              Strategic Hiring Backed by Process and Technology.
            </h2>
            <p className="mt-5 text-base leading-[1.7] text-ink-600 max-w-md">
              We partner with startups, growing businesses, and established
              organisations to bring clarity, domain discipline, and dependable
              execution to every hiring requirement.
            </p>
            <p className="mt-6 pt-6 border-t border-slate-200 text-sm text-ink-500 leading-relaxed max-w-md">
              Two aligned verticals — hands-on recruitment consulting and our
              proprietary Credence TA360 platform — working together to support
              both talent leaders and hiring managers.
            </p>
          </div>

          {/* Right Numbered Pillars */}
          <div className="lg:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
            {WHY_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="grid grid-cols-1 sm:grid-cols-[4rem_1fr] gap-3 sm:gap-6 py-8 sm:py-10"
              >
                <span className="font-display text-lg font-bold text-electric-600 tabular-nums">
                  {pillar.number}.
                </span>
                <div>
                  <h3 className="font-display text-xl sm:text-[22px] font-semibold tracking-[-0.015em] text-navy-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.7] text-ink-600 max-w-xl">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
