'use client';

interface ChoiceButtonProps {
  label: string;
  subLabel?: string | null;
  onClick: () => void;
  disabled?: boolean;
}

export default function ChoiceButton({ label, subLabel, onClick, disabled }: ChoiceButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="
        w-full text-left
        px-[18px] py-[14px]
        bg-[rgba(20,14,8,0.8)]
        border border-[rgba(201,168,76,0.2)]
        rounded-[3px]
        transition-all duration-200
        hover:bg-[rgba(201,168,76,0.1)]
        hover:border-[rgba(201,168,76,0.6)]
        disabled:opacity-40 disabled:cursor-not-allowed
        cursor-pointer
        flex flex-col gap-1
      "
    >
      <span className="font-display text-label text-[var(--color-gold)]">
        {label}
      </span>
      {subLabel && (
        <span className="font-story text-sub-label italic text-[var(--color-text-muted)]">
          {subLabel}
        </span>
      )}
    </button>
  );
}