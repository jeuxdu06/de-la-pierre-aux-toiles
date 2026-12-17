import React, { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';

export interface TooltipLine {
  label: string;
  value: string;
  tone?: 'default' | 'positive' | 'negative' | 'accent';
}

interface InfoTooltipProps {
  title: string;
  lines: TooltipLine[];
  footer?: string;
  ariaLabel?: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
  title,
  lines,
  footer,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={ariaLabel ?? `Détails : ${title}`}
        aria-expanded={open}
        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)]/70 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer shrink-0"
      >
        <Info size={13} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="tooltip"
          className="absolute right-0 top-full mt-1.5 z-40 w-64 rounded-xl border border-[var(--border-strong)] bg-[#14161a] p-3 shadow-2xl text-left pointer-events-auto"
        >
          <p className="text-xs font-semibold text-[var(--text-primary)] pb-1.5 mb-2 border-b border-[var(--border-hairline)]">
            {title}
          </p>
          <div className="space-y-1">
            {lines.map((line, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-2 text-[11px] leading-snug"
              >
                <span className="text-[var(--text-muted)]">{line.label}</span>
                <span
                  className={`font-mono-num font-medium text-right ${
                    line.tone === 'positive'
                      ? 'text-emerald-400'
                      : line.tone === 'negative'
                        ? 'text-rose-400'
                        : line.tone === 'accent'
                          ? 'text-[var(--accent-secondary)]'
                          : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {line.value}
                </span>
              </div>
            ))}
          </div>
          {footer && (
            <p className="mt-2 pt-1.5 border-t border-[var(--border-hairline)] text-[10px] text-[var(--text-muted)] leading-relaxed">
              {footer}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
