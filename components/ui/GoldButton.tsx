import { ButtonHTMLAttributes } from 'react';

interface GoldButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export default function GoldButton({ children, className = '', ...props }: GoldButtonProps) {
  return (
    <button
      {...props}
      className={`
        font-display text-btn
        text-[var(--color-gold)]
        bg-transparent
        border border-[var(--color-gold-muted)]
        rounded-[3px]
        px-7 py-3
        transition-all duration-200
        hover:bg-[var(--color-gold-faint)]
        hover:border-[var(--color-gold)]
        disabled:opacity-40 disabled:cursor-not-allowed
        cursor-pointer
        ${className}
      `}
    >
      {children}
    </button>
  );
}