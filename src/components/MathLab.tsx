import {
  Calendar,
  CheckCircle2,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { LanguageProfile, VoiceName } from '../types/curriculum';
import { triggerHaptic } from '../utils/haptics';
import { speakWithGeminiVoice } from '../utils/speech';
import { MayanDigitGlyph, MayanStepDivider } from './MayanMotifs';

interface MathLabProps {
  language: LanguageProfile;
  voiceName: VoiceName;
  defaultSpeed: 'normal' | 'slow';
  onSolveMathChallenge: (xpEarned: number) => void;
}

const YUCATEC_NUMBERS_0_20: Array<{ word: string; phonetic: string }> = [
  { word: "Mix ba'al / Míix", phonetic: 'meesh' },
  { word: 'Jun', phonetic: 'hoon' },
  { word: "Ka'a", phonetic: 'kah-AH' },
  { word: 'Óox', phonetic: 'ohsh' },
  { word: 'Kan', phonetic: 'kahn' },
  { word: "Jo'", phonetic: 'hoh (stop)' },
  { word: 'Wak', phonetic: 'wahk' },
  { word: 'Uk', phonetic: 'ook' },
  { word: 'Waxak', phonetic: 'wah-SHAHK' },
  { word: 'Bolon', phonetic: 'boh-LOHN' },
  { word: 'Lajun', phonetic: 'lah-HOON' },
  { word: 'Buluk', phonetic: 'boo-LOOK' },
  { word: "Lajka'a", phonetic: 'lahzh-kah-AH' },
  { word: 'Óoxlajun', phonetic: 'ohsh-lah-HOON' },
  { word: 'Kanlajun', phonetic: 'kahn-lah-HOON' },
  { word: "Jo'lajun", phonetic: 'hoh-lah-HOON' },
  { word: 'Waklajun', phonetic: 'wahk-lah-HOON' },
  { word: 'Uklajun', phonetic: 'ook-lah-HOON' },
  { word: 'Waxaklajun', phonetic: 'wah-shahk-lah-HOON' },
  { word: 'Bolonlajun', phonetic: 'boh-lohn-lah-HOON' },
  { word: "Junk'aal", phonetic: 'hoon-k!ahl' },
];

const TZOLKIN_DAY_NAMES: Array<{ name: string; phonetic: string; meaning: string }> = [
  { name: 'Imix', phonetic: 'ee-MEESH', meaning: 'Waterlily / Primordial earth' },
  { name: "Ik'", phonetic: 'eek!', meaning: 'Wind / Breath / Spirit' },
  { name: "Ak'bal", phonetic: 'ahk!-BAHL', meaning: 'Night / Dawn house' },
  { name: "K'an", phonetic: 'k!ahn', meaning: 'Ripe seed / Corn / Abundance' },
  { name: 'Chikchan', phonetic: 'cheek-CHAHN', meaning: 'Celestial serpent / Life force' },
  { name: 'Kimi', phonetic: 'kee-MEE', meaning: 'Transformation / Ancestors' },
  { name: "Manik'", phonetic: 'mah-NEEK!', meaning: 'Deer / Helping hand' },
  { name: 'Lamat', phonetic: 'lah-MAHT', meaning: 'Star / Venus / Harmony' },
  { name: 'Muluk', phonetic: 'moo-LOOK', meaning: 'Water / Rain offering' },
  { name: 'Ok', phonetic: 'ohk', meaning: 'Dog / Loyalty & guidance' },
  { name: 'Chuwen', phonetic: 'choo-WEHN', meaning: 'Monkey / Artisan & craft' },
  { name: 'Eb', phonetic: 'ehb', meaning: 'Road / Human path' },
  { name: 'Ben', phonetic: 'behn', meaning: 'Reed / Pillar & authority' },
  { name: 'Ix', phonetic: 'eesh', meaning: 'Jaguar / Mystery & earth' },
  { name: 'Men', phonetic: 'mehn', meaning: 'Eagle / Vision & sky' },
  { name: "K'ib", phonetic: 'k!eeb', meaning: 'Owl / Wax & wisdom' },
  { name: 'Kaban', phonetic: 'kah-BAHN', meaning: 'Earth / Movement & thought' },
  { name: "Etz'nab", phonetic: 'ehts!-NAHB', meaning: 'Flint / Mirror & clarity' },
  { name: 'Kawak', phonetic: 'kah-WAHK', meaning: 'Storm / Rain & renewal' },
  { name: 'Ajaw', phonetic: 'ah-HAHW', meaning: 'Sun / Lord / Flower' },
];

// Compute Tzolk'in day using the standard GMT 584283 correlation
function getTzolkinForOffset(dayOffset: number): {
  number: number;
  dayName: (typeof TZOLKIN_DAY_NAMES)[number];
  gregorianLabel: string;
} {
  const now = new Date();
  const target = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset));
  // Julian Day Number at UTC midnight
  const y = target.getUTCFullYear();
  const m = target.getUTCMonth() + 1;
  const d = target.getUTCDate();
  const a = Math.floor((14 - m) / 12);
  const y2 = y + 4800 - a;
  const m2 = m + 12 * a - 3;
  const jdn =
    d +
    Math.floor((153 * m2 + 2) / 5) +
    365 * y2 +
    Math.floor(y2 / 4) -
    Math.floor(y2 / 100) +
    Math.floor(y2 / 400) -
    32045;

  const daysSinceZero = jdn - 584283; // 4 Ajaw
  const numIndex = ((daysSinceZero + 3) % 13 + 13) % 13; // 0..12 => 1..13
  const nameIndex = ((daysSinceZero + 19) % 20 + 20) % 20; // 0..19 => Imix..Ajaw

  return {
    number: numIndex + 1,
    dayName: TZOLKIN_DAY_NAMES[nameIndex],
    gregorianLabel: target.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }),
  };
}

function toVigesimalDigits(n: number): { d400: number; d20: number; d1: number } {
  const safe = Math.max(0, Math.min(7999, Math.floor(n)));
  const d400 = Math.floor(safe / 400);
  const rem = safe % 400;
  const d20 = Math.floor(rem / 20);
  const d1 = rem % 20;
  return { d400, d20, d1 };
}

function describeNumber(n: number): { mayan: string; phonetic: string } {
  if (n <= 20) {
    const entry = YUCATEC_NUMBERS_0_20[n];
    return { mayan: entry.word, phonetic: entry.phonetic };
  }
  const { d400, d20, d1 } = toVigesimalDigits(n);
  if (d400 === 0) {
    const twenties = `${YUCATEC_NUMBERS_0_20[d20].word} k'aal`;
    const ones = d1 > 0 ? ` yéetel ${YUCATEC_NUMBERS_0_20[d1].word}` : '';
    return {
      mayan: `${twenties}${ones}`,
      phonetic: `${YUCATEC_NUMBERS_0_20[d20].phonetic} k!ahl${d1 > 0 ? ` yay-tehl ${YUCATEC_NUMBERS_0_20[d1].phonetic}` : ''}`,
    };
  }
  return {
    mayan: `${YUCATEC_NUMBERS_0_20[d400].word} bak' · ${d20} k'aal · ${d1}`,
    phonetic: `${YUCATEC_NUMBERS_0_20[d400].phonetic} bahk!`,
  };
}

interface MathChallenge {
  id: number;
  kind: 'read' | 'add' | 'sub' | 'mul';
  a: number;
  b: number;
  answer: number;
  choices: number[];
  hint: string;
}

function generateChallenge(seed: number): MathChallenge {
  const modeIdx = seed % 4;
  if (modeIdx === 0) {
    const answer = ((seed * 17 + 7) % 39) + 1;
    const set = new Set<number>([answer]);
    for (const off of [1, 5, -1, 4, 2, -5, 6]) {
      if (set.size >= 4) break;
      set.add(Math.max(0, answer + off));
    }
    return {
      id: seed,
      kind: 'read',
      a: answer,
      b: 0,
      answer,
      choices: Array.from(set).sort((x, y) => x - y),
      hint: 'Count bars (5), dots (1), and multiply the upper tier by 20.',
    };
  }
  if (modeIdx === 1) {
    const a = ((seed * 7 + 3) % 14) + 2;
    const b = ((seed * 11 + 4) % 14) + 2;
    const answer = a + b;
    const set = new Set<number>([answer]);
    for (const off of [1, -1, 5, -5, 2, 4]) {
      if (set.size >= 4) break;
      if (answer + off > 0) set.add(answer + off);
    }
    return {
      id: seed,
      kind: 'add',
      a,
      b,
      answer,
      choices: Array.from(set).sort((x, y) => x - y),
      hint: 'Every 5 dots become 1 bar; every 4 bars carry 1 dot to the ×20 tier.',
    };
  }
  if (modeIdx === 2) {
    const a = ((seed * 9 + 12) % 24) + 14;
    const b = ((seed * 5 + 3) % 11) + 3;
    const answer = a - b;
    const set = new Set<number>([answer]);
    for (const off of [1, -1, 5, -5, 2, 4]) {
      if (set.size >= 4) break;
      if (answer + off >= 0) set.add(answer + off);
    }
    return {
      id: seed,
      kind: 'sub',
      a,
      b,
      answer,
      choices: Array.from(set).sort((x, y) => x - y),
      hint: 'If the ×1 tier is too small, borrow 1 dot from the ×20 tier (adds 4 bars = 20).',
    };
  }
  const a = ((seed * 3 + 2) % 6) + 2;
  const b = ((seed * 5 + 2) % 5) + 2;
  const answer = a * b;
  const set = new Set<number>([answer]);
  for (const off of [a, -a, 5, -5, 1, 2]) {
    if (set.size >= 4) break;
    if (answer + off > 0) set.add(answer + off);
  }
  return {
    id: seed,
    kind: 'mul',
    a,
    b,
    answer,
    choices: Array.from(set).sort((x, y) => x - y),
    hint: 'Group the dots and bars repeatedly, then regroup every 20 into the ×20 tier.',
  };
}

function GlyphStack({
  value,
  compact = false,
  showLabels = true,
}: {
  value: number;
  compact?: boolean;
  showLabels?: boolean;
}) {
  const { d400, d20, d1 } = toVigesimalDigits(value);
  return (
    <div className="flex flex-col items-center gap-2">
      {d400 > 0 && (
        <div className="flex flex-col items-center rounded-xl border border-border bg-canvas/80 px-3 py-1.5">
          {showLabels && (
            <span className="font-mono text-[10px] text-ink-muted tabular-nums">×400</span>
          )}
          <MayanDigitGlyph value={d400} compact={compact} className="text-gold" />
        </div>
      )}
      {(d20 > 0 || d400 > 0) && (
        <div className="flex flex-col items-center rounded-xl border border-border bg-canvas/80 px-3 py-1.5">
          {showLabels && (
            <span className="font-mono text-[10px] text-ink-muted tabular-nums">×20</span>
          )}
          <MayanDigitGlyph value={d20} compact={compact} className="text-accent" />
        </div>
      )}
      <div className="flex flex-col items-center rounded-xl border border-border bg-canvas/80 px-3 py-1.5">
        {showLabels && (
          <span className="font-mono text-[10px] text-ink-muted tabular-nums">×1</span>
        )}
        <MayanDigitGlyph value={d1} compact={compact} className="text-primary" />
      </div>
    </div>
  );
}

export function MathLab({
  language,
  voiceName,
  defaultSpeed,
  onSolveMathChallenge,
}: MathLabProps) {
  const [tab, setTab] = useState<'explore' | 'add' | 'sub' | 'mul' | 'tzolkin' | 'quiz'>('explore');
  const [d20, setD20] = useState(0);
  const [d1, setD1] = useState(7);
  const [addA, setAddA] = useState(8);
  const [addB, setAddB] = useState(14);
  const [subA, setSubA] = useState(23);
  const [subB, setSubB] = useState(9);
  const [mulA, setMulA] = useState(4);
  const [mulB, setMulB] = useState(20);
  const [tzolkinOffset, setTzolkinOffset] = useState(0);
  const [quizSeed, setQuizSeed] = useState(1);
  const [pickedAnswer, setPickedAnswer] = useState<number | null>(null);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const exploreValue = d20 * 20 + d1;
  const exploreWord = describeNumber(exploreValue);

  const addSum = addA + addB;
  const addCarryNote = useMemo(() => {
    const barCarry = (addA % 5) + (addB % 5) >= 5;
    const twentyCarry = addSum >= 20 && (addA < 20 || addB < 20);
    if (twentyCarry) return 'Carry alert: 4 bars (20) roll up into 1 dot in the ×20 tier!';
    if (barCarry) return 'Regrouping: 5 dots combine into 1 solid horizontal bar.';
    return 'Stack dots on top of bars and read each vertical tier from bottom to top.';
  }, [addA, addB, addSum]);

  const safeSubB = Math.min(subA, subB);
  const subDiff = subA - safeSubB;
  const subBorrowNote = useMemo(() => {
    if (subA % 20 < safeSubB % 20 && subA >= 20) {
      return 'Borrow step: 1 dot from the ×20 tier drops down as 4 horizontal bars (20) so you can subtract cleanly.';
    }
    return 'Remove matching dots and bars from the bottom tier first, then the ×20 tier.';
  }, [subA, safeSubB]);

  const mulProduct = mulA * mulB;
  const mulNote = useMemo(() => {
    if (mulB === 20 || mulA === 20) {
      return 'Base-20 magic: multiplying by 20 simply shifts every glyph UP one vertical tier and places a Shell (0) at the bottom!';
    }
    return `Think of ${mulA} × ${mulB} as adding the Mayan glyph ${mulA} together ${mulB} times.`;
  }, [mulA, mulB]);

  const tzolkin = useMemo(() => getTzolkinForOffset(tzolkinOffset), [tzolkinOffset]);
  const challenge = useMemo(() => generateChallenge(quizSeed), [quizSeed]);

  async function handleSpeak(text: string, phonetic: string) {
    triggerHaptic('tap');
    setAudioNotice(`Preparing ${voiceName} voice…`);
    const res = await speakWithGeminiVoice(text, language, {
      phoneticHint: phonetic,
      voiceName,
      rate: defaultSpeed === 'slow' ? 0.65 : 1.0,
      onEnd: () => setAudioNotice(null),
    });
    setAudioNotice(res.message);
  }

  function handleSelectAnswer(choice: number) {
    if (pickedAnswer !== null) return;
    setPickedAnswer(choice);
    if (choice === challenge.answer) {
      triggerHaptic('success');
      onSolveMathChallenge(15);
    } else {
      triggerHaptic('error');
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
      <section className="border-b border-border pb-6">
        <p className="text-xs font-medium text-ink-muted">
          Base-20 Vigesimal System · Arithmetic · Tzolk&apos;in 260-Day Calendar
        </p>
        <h1 className="font-display mt-2 text-balance text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Mayan Math &amp; Calendar Studio
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-muted">
          Build numbers with shells, dots, and bars; practice addition, subtraction, and ×20
          multiplication; and explore today&apos;s Sacred Tzolk&apos;in calendar day.
        </p>

        {/* Scrollable mode tabs */}
        <div
          className="no-scrollbar mt-5 flex gap-1.5 overflow-x-auto rounded-xl border border-border bg-surface p-1"
          role="tablist"
          aria-label="Math Lab modes"
        >
          {(
            [
              { id: 'explore', label: 'Explore' },
              { id: 'add', label: 'Add (+)' },
              { id: 'sub', label: 'Subtract (−)' },
              { id: 'mul', label: 'Multiply (×)' },
              { id: 'tzolkin', label: "Tzolk'in" },
              { id: 'quiz', label: 'Quiz' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  triggerHaptic('toggle');
                  setTab(item.id);
                  setAudioNotice(null);
                }}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors sm:px-4 ${
                  active ? 'bg-primary text-surface' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {tab === 'explore' && (
        <section className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-panel flex flex-col items-center justify-center rounded-2xl border border-border p-6 sm:p-8 lg:col-span-6">
            <GlyphStack value={exploreValue} />
            <div className="mt-6 text-center">
              <p className="font-mono text-4xl font-semibold text-ink tabular-nums">
                {exploreValue}
              </p>
              <p className="font-display mt-1 text-2xl font-semibold text-primary">
                {exploreWord.mayan}
              </p>
              <p className="font-mono mt-0.5 text-xs text-ink-muted">{exploreWord.phonetic}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleSpeak(exploreWord.mayan, exploreWord.phonetic)}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-surface hover:bg-primary-hover"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              Hear number ({voiceName})
            </button>
            {audioNotice && (
              <p role="status" className="mt-3 text-center text-xs text-ink-muted">
                {audioNotice}
              </p>
            )}
          </div>

          <div className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6 lg:col-span-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Stack symbols by tier
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Tap buttons below to add dots (+1) or bars (+5). Each tier holds 0 to 19 before
                carrying upward.
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-border bg-canvas p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-accent">Upper Tier (×20)</span>
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  {d20} × 20 = {d20 * 20}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setD20((v) => Math.min(19, v + 1));
                  }}
                  className="min-h-[44px] flex-1 rounded-lg border border-border-strong bg-surface px-3 text-sm font-medium text-ink hover:border-accent"
                >
                  + Dot (20)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setD20((v) => Math.min(19, v + 5));
                  }}
                  className="min-h-[44px] flex-1 rounded-lg border border-border-strong bg-surface px-3 text-sm font-medium text-ink hover:border-accent"
                >
                  + Bar (100)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('toggle');
                    setD20(0);
                  }}
                  className="min-h-[44px] rounded-lg border border-border bg-surface px-3 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Shell (0)
                </button>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-border bg-canvas p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-primary">Bottom Tier (×1)</span>
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  {d1} × 1 = {d1}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    if (d1 >= 19) {
                      setD1(0);
                      setD20((v) => Math.min(19, v + 1));
                    } else {
                      setD1((v) => v + 1);
                    }
                  }}
                  className="min-h-[44px] flex-1 rounded-lg border border-border-strong bg-surface px-3 text-sm font-medium text-ink hover:border-primary"
                >
                  + Dot (1)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    const next = d1 + 5;
                    if (next >= 20) {
                      setD1(next - 20);
                      setD20((v) => Math.min(19, v + 1));
                    } else {
                      setD1(next);
                    }
                  }}
                  className="min-h-[44px] flex-1 rounded-lg border border-border-strong bg-surface px-3 text-sm font-medium text-ink hover:border-primary"
                >
                  + Bar (5)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('toggle');
                    setD1(0);
                  }}
                  className="min-h-[44px] rounded-lg border border-border bg-surface px-3 text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Shell (0)
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('toggle');
                setD20(0);
                setD1(0);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset to zero (shell)
            </button>
          </div>

          <div className="lg:col-span-12">
            <MayanStepDivider className="my-4" />
            <h2 className="font-display text-xl font-semibold text-ink">
              Reference Chart: 0 through 19
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {Array.from({ length: 20 }).map((_, n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setD20(0);
                    setD1(n);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex flex-col items-center rounded-xl border border-border bg-surface p-3 transition-colors hover:border-primary"
                >
                  <MayanDigitGlyph value={n} compact className="text-primary" />
                  <span className="font-mono mt-1 text-sm font-semibold text-ink tabular-nums">
                    {n}
                  </span>
                  <span className="text-xs text-ink-muted">{YUCATEC_NUMBERS_0_20[n].word}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {tab === 'add' && (
        <section className="mt-7 rounded-2xl border border-border bg-surface p-5 sm:p-8">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-5">
            <div className="flex flex-col items-center gap-3">
              <GlyphStack value={addA} compact />
              <label className="w-full text-center">
                <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                  A = {addA}
                </span>
                <input
                  type="range"
                  min={0}
                  max={39}
                  value={addA}
                  onChange={(e) => setAddA(Number(e.target.value))}
                  className="mt-1 w-full accent-primary"
                />
              </label>
            </div>
            <div className="flex justify-center">
              <Plus className="h-7 w-7 text-accent" aria-hidden="true" />
            </div>
            <div className="flex flex-col items-center gap-3">
              <GlyphStack value={addB} compact />
              <label className="w-full text-center">
                <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                  B = {addB}
                </span>
                <input
                  type="range"
                  min={0}
                  max={39}
                  value={addB}
                  onChange={(e) => setAddB(Number(e.target.value))}
                  className="mt-1 w-full accent-accent"
                />
              </label>
            </div>
            <div className="text-center font-mono text-3xl font-semibold text-ink-muted">=</div>
            <div className="glass-panel flex flex-col items-center gap-2 rounded-2xl border border-primary/30 p-4">
              <GlyphStack value={addSum} />
              <span className="font-mono text-2xl font-semibold text-primary tabular-nums">
                {addSum}
              </span>
              <span className="text-center text-xs text-ink-muted">
                {describeNumber(addSum).mayan}
              </span>
            </div>
          </div>
          <p className="mt-6 rounded-xl border border-border bg-canvas px-4 py-3 text-sm text-ink-muted">
            {addCarryNote}
          </p>
        </section>
      )}

      {tab === 'sub' && (
        <section className="mt-7 rounded-2xl border border-border bg-surface p-5 sm:p-8">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-5">
            <div className="flex flex-col items-center gap-3">
              <GlyphStack value={subA} compact />
              <label className="w-full text-center">
                <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                  A = {subA}
                </span>
                <input
                  type="range"
                  min={1}
                  max={59}
                  value={subA}
                  onChange={(e) => setSubA(Number(e.target.value))}
                  className="mt-1 w-full accent-primary"
                />
              </label>
            </div>
            <div className="flex justify-center">
              <Minus className="h-7 w-7 text-accent" aria-hidden="true" />
            </div>
            <div className="flex flex-col items-center gap-3">
              <GlyphStack value={safeSubB} compact />
              <label className="w-full text-center">
                <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                  B = {safeSubB}
                </span>
                <input
                  type="range"
                  min={0}
                  max={subA}
                  value={safeSubB}
                  onChange={(e) => setSubB(Number(e.target.value))}
                  className="mt-1 w-full accent-accent"
                />
              </label>
            </div>
            <div className="text-center font-mono text-3xl font-semibold text-ink-muted">=</div>
            <div className="glass-panel flex flex-col items-center gap-2 rounded-2xl border border-primary/30 p-4">
              <GlyphStack value={subDiff} />
              <span className="font-mono text-2xl font-semibold text-primary tabular-nums">
                {subDiff}
              </span>
              <span className="text-center text-xs text-ink-muted">
                {describeNumber(subDiff).mayan}
              </span>
            </div>
          </div>
          <p className="mt-6 rounded-xl border border-border bg-canvas px-4 py-3 text-sm text-ink-muted">
            {subBorrowNote}
          </p>
        </section>
      )}

      {tab === 'mul' && (
        <section className="mt-7 rounded-2xl border border-border bg-surface p-5 sm:p-8">
          <div className="mb-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('toggle');
                setMulA(3);
                setMulB(20);
              }}
              className="min-h-[38px] rounded-lg border border-border bg-canvas px-3 text-xs font-medium text-ink hover:border-primary"
            >
              Try 3 × 20 (tier shift)
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('toggle');
                setMulA(5);
                setMulB(7);
              }}
              className="min-h-[38px] rounded-lg border border-border bg-canvas px-3 text-xs font-medium text-ink hover:border-primary"
            >
              Try 5 × 7 (1 bar × 7)
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('toggle');
                setMulA(20);
                setMulB(20);
              }}
              className="min-h-[38px] rounded-lg border border-border bg-canvas px-3 text-xs font-medium text-ink hover:border-primary"
            >
              Try 20 × 20 (bak&apos; = 400)
            </button>
          </div>
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-5">
            <div className="flex flex-col items-center gap-3">
              <GlyphStack value={mulA} compact />
              <label className="w-full text-center">
                <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                  A = {mulA}
                </span>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={mulA}
                  onChange={(e) => setMulA(Number(e.target.value))}
                  className="mt-1 w-full accent-primary"
                />
              </label>
            </div>
            <div className="flex justify-center">
              <X className="h-7 w-7 text-accent" aria-hidden="true" />
            </div>
            <div className="flex flex-col items-center gap-3">
              <GlyphStack value={mulB} compact />
              <label className="w-full text-center">
                <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                  B = {mulB}
                </span>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={mulB}
                  onChange={(e) => setMulB(Number(e.target.value))}
                  className="mt-1 w-full accent-accent"
                />
              </label>
            </div>
            <div className="text-center font-mono text-3xl font-semibold text-ink-muted">=</div>
            <div className="glass-panel flex flex-col items-center gap-2 rounded-2xl border border-primary/30 p-4">
              <GlyphStack value={mulProduct} />
              <span className="font-mono text-2xl font-semibold text-primary tabular-nums">
                {mulProduct}
              </span>
              <span className="text-center text-xs text-ink-muted">
                {describeNumber(mulProduct).mayan}
              </span>
            </div>
          </div>
          <p className="mt-6 rounded-xl border border-border bg-canvas px-4 py-3 text-sm text-ink-muted">
            {mulNote}
          </p>
        </section>
      )}

      {tab === 'tzolkin' && (
        <section className="mx-auto mt-7 max-w-3xl space-y-6">
          <div className="glass-panel rounded-2xl border border-border p-6 text-center sm:p-8">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {tzolkinOffset === 0 ? "Today's Sacred Day" : tzolkin.gregorianLabel}
              {tzolkinOffset === 0 && ` · ${tzolkin.gregorianLabel}`}
            </p>
            <div className="my-5 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-8">
              <div className="flex flex-col items-center rounded-2xl border border-border bg-surface px-5 py-4">
                <span className="text-[11px] text-ink-muted">13-Day Cycle</span>
                <MayanDigitGlyph value={tzolkin.number} className="my-1 text-primary" />
                <span className="font-mono text-xl font-semibold text-ink tabular-nums">
                  {tzolkin.number}
                </span>
              </div>
              <div className="text-left sm:text-left text-center">
                <h2 className="font-display text-4xl font-semibold text-primary sm:text-5xl">
                  {tzolkin.number} {tzolkin.dayName.name}
                </h2>
                <p className="font-mono mt-1 text-xs text-ink-muted">
                  {YUCATEC_NUMBERS_0_20[tzolkin.number].phonetic} {tzolkin.dayName.phonetic}
                </p>
                <p className="mt-2 text-base font-medium text-ink">{tzolkin.dayName.meaning}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  setTzolkinOffset((o) => o - 1);
                }}
                className="min-h-[42px] rounded-xl border border-border bg-surface px-4 text-sm font-medium text-ink hover:border-primary"
              >
                ← Prev day
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  void handleSpeak(
                    `${YUCATEC_NUMBERS_0_20[tzolkin.number].word} ${tzolkin.dayName.name}`,
                    `${YUCATEC_NUMBERS_0_20[tzolkin.number].phonetic} ${tzolkin.dayName.phonetic}`
                  );
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-surface hover:bg-primary-hover"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Hear day
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  setTzolkinOffset((o) => o + 1);
                }}
                className="min-h-[42px] rounded-xl border border-border bg-surface px-4 text-sm font-medium text-ink hover:border-primary"
              >
                Next day →
              </button>
              {tzolkinOffset !== 0 && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('toggle');
                    setTzolkinOffset(0);
                  }}
                  className="min-h-[42px] rounded-xl border border-border bg-canvas px-4 text-xs font-medium text-accent hover:border-accent"
                >
                  Jump to today
                </button>
              )}
            </div>
            {audioNotice && (
              <p role="status" className="mt-3 text-xs text-ink-muted">
                {audioNotice}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="font-display text-lg font-semibold text-ink">
              The 20 Sacred Day Names (13 × 20 = 260 days)
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TZOLKIN_DAY_NAMES.map((d) => {
                const isToday = d.name === tzolkin.dayName.name;
                return (
                  <div
                    key={d.name}
                    className={`rounded-xl border px-3 py-2 text-xs ${
                      isToday
                        ? 'border-primary bg-primary-soft text-primary'
                        : 'border-border bg-canvas text-ink'
                    }`}
                  >
                    <p className="font-semibold">{d.name}</p>
                    <p className="mt-0.5 text-[11px] opacity-80">{d.meaning}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {tab === 'quiz' && (
        <section className="mx-auto mt-7 max-w-2xl rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <p className="font-mono text-xs text-accent">
            {challenge.kind === 'read'
              ? 'Read numeral'
              : challenge.kind === 'add'
                ? 'Addition'
                : challenge.kind === 'sub'
                  ? 'Subtraction'
                  : 'Multiplication'}{' '}
            · +15 XP
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-ink">
            {challenge.kind === 'read'
              ? 'What number does this stack represent?'
              : challenge.kind === 'add'
                ? 'What is the total sum?'
                : challenge.kind === 'sub'
                  ? 'What is the difference?'
                  : 'What is the product?'}
          </h2>

          <div className="my-6 flex items-center justify-center gap-6 rounded-xl border border-border bg-canvas py-6">
            <GlyphStack value={challenge.a} />
            {challenge.kind === 'add' && (
              <>
                <Plus className="h-6 w-6 text-accent" aria-hidden="true" />
                <GlyphStack value={challenge.b} />
              </>
            )}
            {challenge.kind === 'sub' && (
              <>
                <Minus className="h-6 w-6 text-accent" aria-hidden="true" />
                <GlyphStack value={challenge.b} />
              </>
            )}
            {challenge.kind === 'mul' && (
              <>
                <X className="h-6 w-6 text-accent" aria-hidden="true" />
                <GlyphStack value={challenge.b} />
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {challenge.choices.map((choice) => {
              const isPicked = pickedAnswer === choice;
              const isRight = choice === challenge.answer;
              let style = 'border-border bg-canvas text-ink hover:border-primary';
              if (pickedAnswer !== null) {
                if (isRight) style = 'border-primary bg-primary-soft text-primary';
                else if (isPicked) style = 'border-accent bg-accent-soft text-accent';
                else style = 'border-border bg-surface-muted/40 text-ink-muted opacity-70';
              }
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => handleSelectAnswer(choice)}
                  className={`min-h-[54px] rounded-xl border px-4 py-3 font-mono text-xl font-semibold transition-colors tabular-nums ${style}`}
                >
                  {choice}
                </button>
              );
            })}
          </div>

          {pickedAnswer !== null && (
            <div
              role="status"
              className={`mt-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                pickedAnswer === challenge.answer
                  ? 'border-primary/30 bg-primary-soft text-primary'
                  : 'border-accent/35 bg-accent-soft text-ink'
              }`}
            >
              {pickedAnswer === challenge.answer ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              )}
              <div>
                <p className="font-semibold">
                  {pickedAnswer === challenge.answer
                    ? `Correct! ${challenge.answer} (${describeNumber(challenge.answer).mayan})`
                    : `Answer: ${challenge.answer} (${describeNumber(challenge.answer).mayan})`}
                </p>
                <p className="mt-0.5 text-xs opacity-90">{challenge.hint}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              setPickedAnswer(null);
              setQuizSeed((s) => s + 1);
            }}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-surface hover:bg-primary-hover"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Next challenge
          </button>
        </section>
      )}
    </div>
  );
}
