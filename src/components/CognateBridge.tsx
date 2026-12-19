import { ChevronDown, GitCompareArrows } from 'lucide-react';
import { useState } from 'react';
import { COGNATE_GROUPS } from '../data/curriculum';

interface CognateBridgeProps {
  cognateId?: string;
  defaultOpen?: boolean;
}

const COMPARE_COLUMNS: Array<{
  key: 'yucatec' | 'mopan' | 'qeqchi' | 'kiche';
  label: string;
  branch: string;
}> = [
  { key: 'yucatec', label: 'Yucatec', branch: 'Yucatecan' },
  { key: 'mopan', label: 'Mopan', branch: 'Yucatecan' },
  { key: 'qeqchi', label: "Q'eqchi'", branch: "K'iche'an" },
  { key: 'kiche', label: "K'iche'", branch: "K'iche'an" },
];

export function CognateBridge({ cognateId, defaultOpen = false }: CognateBridgeProps) {
  const [open, setOpen] = useState(defaultOpen);
  if (!cognateId) {
    return null;
  }

  const group = COGNATE_GROUPS[cognateId];
  if (!group) {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-canvas/85">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="flex items-center gap-2">
          <GitCompareArrows className="h-4 w-4 text-accent" aria-hidden="true" />
          <span className="text-sm font-semibold text-ink">Compare Across Maya</span>
          <span className="hidden text-xs text-ink-muted sm:inline">
            · {group.concept}
          </span>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="border-t border-border bg-surface px-4 py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-medium text-ink-muted">
              Shared concept: <span className="text-ink">{group.concept}</span>
            </p>
            {group.protoHint && (
              <p className="font-mono text-[11px] text-accent">{group.protoHint}</p>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {COMPARE_COLUMNS.map((col) => {
              const form = group.forms[col.key];
              return (
                <div
                  key={col.key}
                  className="rounded-lg border border-border bg-canvas px-3 py-2.5"
                >
                  <p className="text-[11px] font-medium text-ink-muted">
                    {col.label} <span className="opacity-75">· {col.branch}</span>
                  </p>
                  <p className="font-display mt-1 text-base font-semibold text-primary">
                    {form.mayan}
                  </p>
                  <p className="font-mono mt-0.5 text-[11px] text-ink-muted">
                    {form.pronunciation}
                  </p>
                  {form.note && (
                    <p className="mt-1 text-[11px] text-accent">{form.note}</p>
                  )}
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-ink-muted">
            <span className="font-semibold text-ink">Sound-shift note:</span>{' '}
            {group.soundShiftNote}
          </p>
        </div>
      )}
    </div>
  );
}
