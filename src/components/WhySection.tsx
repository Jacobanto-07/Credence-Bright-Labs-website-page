import { WHY_PILLARS } from '../data/siteContent';

export function WhySection() {
  return (
    <section
      id="about"
      className="scroll-mt-[72px] bg-white py-12 sm:py-16 lg:py-22"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          {/* Left Editorial Anchor */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="text-[13px] font-medium text-electric-600">
              How We Work
            </p>
            <h2 className="mt-2.5 font-display headline-balance text-[clamp(1.75rem,3.1vw,2.6rem)] font-bold leading-[1.15] tracking-[-0.02em] text-navy-900">
              Built Around Role Clarity and Execution Discipline.
            </h2>
            <p className="mt-4 text-[15px] sm:text-base leading-[1.68] text-ink-600 max-w-md">
              Consistent screening, market-aligned briefs, and structured
              tracking from initial intake to joining.
            </p>
          </div>

          {/* Right Numbered Pillars */}
          <div className="lg:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
            {WHY_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="grid grid-cols-1 sm:grid-cols-[3.5rem_1fr] gap-2 sm:gap-5 py-5 sm:py-7"
              >
                <span className="font-display text-lg font-bold text-electric-600 tabular-nums">
                  {pillar.number}.
                </span>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-semibold tracking-[-0.015em] text-navy-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-[14px] sm:text-[15px] leading-[1.65] text-ink-600 max-w-xl">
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
