import Link from 'next/link';
import Image from 'next/image';

interface StoryCardProps {
  slug: string;
  title: string;
  summary: string | null;
  eraLabel: string | null;
  chapterCount: number;
  readTimeMinutes: number | null;
  coverImageUrl: string | null;
  isFree: boolean;
}

export default function StoryCard({
  slug,
  title,
  summary,
  eraLabel,
  chapterCount,
  readTimeMinutes,
  coverImageUrl,
  isFree,
}: StoryCardProps) {
  return (
    <Link href={`/story/${slug}`} className="group block">
      <div
        className="
          bg-[var(--color-surface)]
          border border-[var(--color-border)]
          rounded-[6px]
          overflow-hidden
          transition-all duration-[250ms]
          hover:border-[var(--color-border-hover)]
          hover:-translate-y-[3px]
        "
      >
        {/* Cover image */}
        <div className="relative w-full aspect-video overflow-hidden bg-[var(--color-bg)]">
          {coverImageUrl ? (
            <Image
              src={coverImageUrl}
              alt={title}
              fill
              className="object-cover transition-transform duration-[250ms] group-hover:scale-[1.02]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[rgba(201,168,76,0.05)] to-[var(--color-bg)]" />
          )}

          {/* Bottom gradient */}
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[rgba(6,4,2,0.8)] to-transparent pointer-events-none" />

          {/* FREE badge */}
          {isFree && (
            <div className="absolute top-3 right-3 font-meta text-caption text-[var(--color-gold)] border border-[var(--color-gold-muted)] bg-[rgba(6,4,2,0.7)] px-2 py-0.5 rounded-[3px] tracking-widest">
              FREE
            </div>
          )}

          {/* Era label */}
          {eraLabel && (
            <div className="absolute bottom-3 left-3 font-meta text-caption text-[var(--color-text-muted)]">
              {eraLabel}
            </div>
          )}
        </div>

        {/* Text area */}
        <div className="p-4 flex flex-col gap-2">
          <h3 className="font-display text-card-title text-[var(--color-gold)] leading-snug">
            {title}
          </h3>

          {summary && (
            <p className="font-story text-sub-label text-[var(--color-text-muted)] line-clamp-2">
              {summary}
            </p>
          )}

          <div className="font-meta text-caption text-[var(--color-text-dim)] mt-1">
            {chapterCount > 0 && (
              <span>
                {chapterCount} {chapterCount === 1 ? 'Chapter' : 'Chapters'}
                {readTimeMinutes && ` · ~${readTimeMinutes} min read`}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}