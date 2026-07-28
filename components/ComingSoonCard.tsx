import Image from 'next/image';

interface ComingSoonCardProps {
  title: string;
  eraLabel: string | null;
  coverImageUrl: string | null;
}

export default function ComingSoonCard({
  title,
  eraLabel,
  coverImageUrl,
}: ComingSoonCardProps) {
  return (
    <div
      className="
        bg-[var(--color-surface)]
        border border-[var(--color-border)]
        rounded-[6px]
        overflow-hidden
        cursor-default
      "
    >
      {/* Cover image */}
      <div className="relative w-full aspect-video overflow-hidden bg-[var(--color-bg)]">
        {coverImageUrl ? (
          <Image
            src={coverImageUrl}
            alt={title}
            fill
            className="object-cover blur-[8px] brightness-[0.35]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[rgba(201,168,76,0.03)] to-[var(--color-bg)]" />
        )}

        {/* Coming Soon overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-btn text-[var(--color-gold)] tracking-[0.2em]">
            Coming Soon
          </span>
        </div>

        {/* Era label */}
        {eraLabel && (
          <div className="absolute bottom-3 left-3 font-meta text-caption text-[var(--color-text-dim)]">
            {eraLabel}
          </div>
        )}
      </div>

      {/* Text area */}
      <div className="p-4 flex flex-col gap-2">
        <h3 className="font-display text-card-title text-[var(--color-text-dim)] leading-snug">
          {title}
        </h3>
        <div className="font-meta text-caption text-[var(--color-text-dim)]">
          Available soon
        </div>
      </div>
    </div>
  );
}