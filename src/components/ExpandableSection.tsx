import { type ReactNode, useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface ExpandableSectionProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Clean architectural disclosure panel for secondary details.
 * Preserves instant keyboard access and accessible ARIA expansion state.
 */
export function ExpandableSection({
  title,
  subtitle,
  defaultOpen = false,
  children,
  tone = 'light',
  className = '',
}: ExpandableSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const isDark = tone === 'dark';

  return (
    <div
      className={`rounded-xl border transition-colors duration-150 ${
        isDark
          ? 'border-white/14 bg-navy-900/60 text-white'
          : 'border-slate-200 bg-white text-navy-900'
      } ${className}`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full min-h-[52px] flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 ${
          isDark
            ? 'hover:bg-white/5 focus-visible:outline-electric-400'
            : 'hover:bg-surface-50 focus-visible:outline-electric-600'
        }`}
      >
        <div className="min-w-0">
          <span
            className={`block font-display text-sm sm:text-base font-semibold ${
              isDark ? 'text-white' : 'text-navy-900'
            }`}
          >
            {title}
          </span>
          {subtitle && (
            <span
              className={`mt-0.5 block text-xs ${
                isDark ? 'text-slate-300' : 'text-ink-500'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            isDark ? 'text-blue-300' : 'text-electric-600'
          } ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          id={panelId}
          className={`px-5 sm:px-6 pb-5 sm:pb-6 pt-2 border-t ${
            isDark ? 'border-white/10' : 'border-slate-100'
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
