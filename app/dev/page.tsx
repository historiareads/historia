import Link from 'next/link';

export default function DevIndexPage() {

  const pages = [
    { label: 'Components', href: '/dev/components', description: 'All UI components with dummy data' },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg)] p-12">
      <h1 className="font-display text-page-title text-[var(--color-gold)] mb-2">Dev Preview</h1>
      <p className="font-meta text-meta text-[var(--color-text-muted)] mb-10">
        Not visible in production.
      </p>

      <div className="flex flex-col gap-3 max-w-sm">
        {pages.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            className="
              flex flex-col gap-1
              px-5 py-4
              border border-[var(--color-border)]
              rounded-[6px]
              hover:border-[var(--color-border-hover)]
              hover:bg-[var(--color-gold-faint)]
              transition-all duration-200
            "
          >
            <span className="font-display text-btn text-[var(--color-gold)]">{page.label}</span>
            <span className="font-meta text-caption text-[var(--color-text-muted)]">{page.description}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}