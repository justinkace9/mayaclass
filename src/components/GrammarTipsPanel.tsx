import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { GRAMMAR_TIPS } from '../data/grammarTips';
import { triggerHaptic } from '../utils/haptics';

export function GrammarTipsPanel() {
  const [openId, setOpenId] = useState<string>(GRAMMAR_TIPS[0].id);

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="mb-4">
        <p className="text-xs font-medium text-accent">Quick Reference</p>
        <h2 className="font-display mt-1 text-2xl font-semibold text-ink">
          Grammar Tips &amp; Tricks
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Master apostrophes, ejectives, past/future aspect markers, question words, gender
          markers, and counting classifiers.
        </p>
      </div>

      <div className="divide-y divide-border">
        {GRAMMAR_TIPS.map((section) => {
          const isOpen = openId === section.id;
          return (
            <div key={section.id} className="py-3 first:pt-0 last:pb-0">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => {
                  triggerHaptic('toggle');
                  setOpenId(isOpen ? '' : section.id);
                }}
                className="flex min-h-[44px] w-full items-center justify-between gap-4 text-left"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{section.title}</p>
                  <p className="text-xs text-ink-muted">{section.subtitle}</p>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                )}
              </button>

              {isOpen && (
                <div className="mt-3 space-y-3 pb-2">
                  <p className="text-sm leading-relaxed text-ink-muted">{section.summary}</p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {section.rules.map((rule) => (
                      <div
                        key={rule.label}
                        className="rounded-xl border border-border bg-canvas p-3.5"
                      >
                        <p className="text-xs font-medium text-accent">{rule.label}</p>
                        <p className="font-display mt-1 text-base font-semibold text-primary">
                          {rule.mayan}
                        </p>
                        <p className="font-mono text-[11px] text-ink-muted">
                          {rule.pronunciation} · {rule.english}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{rule.tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
