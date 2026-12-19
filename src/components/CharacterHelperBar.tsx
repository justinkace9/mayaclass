import { MAYAN_SPECIAL_CHARACTERS } from '../data/curriculum';

interface CharacterHelperBarProps {
  onInsert: (char: string) => void;
  disabled?: boolean;
  label?: string;
}

export function CharacterHelperBar({
  onInsert,
  disabled = false,
  label = 'Insert Mayan characters',
}: CharacterHelperBarProps) {
  return (
    <div className="rounded-xl border border-border bg-surface-muted/55 p-2.5">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 px-0.5">
        <span className="text-xs font-medium text-ink-muted">{label}</span>
        <span className="hidden text-[11px] text-ink-muted sm:inline">
          Glottal stops · ejectives · high-tone (á) &amp; low-tone (à) vowels
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label={label}>
        {MAYAN_SPECIAL_CHARACTERS.map((item) => (
          <button
            key={item.char}
            type="button"
            disabled={disabled}
            title={item.label}
            onMouseDown={(e) => {
              // Keep focus inside the active text input when clicking a helper key
              e.preventDefault();
            }}
            onClick={() => onInsert(item.char)}
            className={`min-h-[36px] min-w-[36px] shrink-0 rounded-lg border px-2 font-mono text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 ${
              item.group === 'consonant'
                ? 'border-border-strong bg-surface text-primary hover:border-primary hover:bg-primary-soft'
                : item.group === 'acute'
                  ? 'border-border bg-surface text-accent hover:border-accent hover:bg-accent-soft'
                  : 'border-border bg-canvas text-ink hover:border-border-strong hover:bg-surface-muted'
            }`}
          >
            {item.char}
          </button>
        ))}
      </div>
    </div>
  );
}
