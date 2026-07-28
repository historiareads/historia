import Link from 'next/link';

interface NavBarProps {
  right?: React.ReactNode;
}

export default function NavBar({ right }: NavBarProps) {
  return (
    <nav
      className="
        sticky top-0 z-50
        h-16 w-full
        flex items-center justify-between
        px-6
        bg-[rgba(6,4,2,0.95)]
        backdrop-blur-[12px]
        border-b border-[rgba(201,168,76,0.12)]
      "
    >
      <Link href="/" className="font-display text-nav text-[var(--color-gold)] tracking-[0.2em]">
        Historia
      </Link>

      {right && (
        <div className="font-meta text-meta text-[var(--color-text-muted)]">
          {right}
        </div>
      )}
    </nav>
  );
}