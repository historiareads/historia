'use client';

interface DialogueBarProps {
  speaker: string | null;
  text: string;
  isTyping: boolean;
  onAdvance: () => void;
}

export default function DialogueBar({
  speaker,
  text,
  isTyping,
  onAdvance,
}: DialogueBarProps) {
  return (
    <div
      className="relative flex-shrink-0 min-h-[160px] z-10"
      style={{ background: 'var(--color-dialogue-bar)', backdropFilter: 'blur(8px)' }}
      onClick={onAdvance}
    >
      {/* Primary gold line */}
      <div
        className="absolute inset-x-0 top-[-1px] h-px pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(201,168,76,0.6) 15%, rgba(201,168,76,0.6) 85%, transparent 100%)',
        }}
      />
      {/* Secondary gold line */}
      <div
        className="absolute inset-x-0 top-[-3px] h-px pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(201,168,76,0.25) 25%, rgba(201,168,76,0.25) 75%, transparent 100%)',
        }}
      />

      {/* Content — left padding clears the portrait circle */}
      <div className="px-6 pt-5 pb-4" style={{ paddingLeft: '110px' }}>

        {/* Speaker name row */}
        {speaker && (
          <div className="flex items-center gap-2.5 mb-2.5">
            <span className="font-display text-label text-[var(--color-gold)]">
              {speaker}
            </span>
            <span
              className="inline-block h-px flex-shrink-0"
              style={{ width: '28px', background: 'var(--color-gold-muted)' }}
            />
          </div>
        )}

        {/* Story text */}
        <p
          className={`font-story text-reader text-[var(--color-text)] min-h-[80px] ${
            speaker ? 'italic' : 'not-italic'
          }`}
        >
          {text}
        </p>

        {/* Bottom row */}
        <div className="flex justify-between items-end mt-3">
          <span className="font-meta text-micro-meta text-[var(--color-text-dim)] uppercase tracking-widest">
            Click anywhere to advance
          </span>
          <span
            className={`font-display text-caption-sm text-[var(--color-gold-muted)] tracking-[0.15em] transition-opacity duration-200 ${
              isTyping ? 'opacity-0' : 'opacity-100'
            }`}
          >
            Continue ▶
          </span>
        </div>
      </div>
    </div>
  );
}