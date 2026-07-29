'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import DialogueBar from '@/components/reader/DialogueBar';
import PortraitCircle from '@/components/reader/PortraitCircle';

export default function ReaderPage() {
  const [showExitOverlay, setShowExitOverlay] = useState(false);

  return (
    <div className="w-screen h-screen overflow-hidden flex flex-col bg-[var(--color-bg)]">

      {/* Top bar */}
      <div
        className="h-12 flex-shrink-0 flex items-center justify-between px-6 z-10"
        style={{ background: 'rgba(6,4,2,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(201,168,76,0.1)' }}
      >
        <div className="flex items-center gap-2">
          <span className="font-display text-caption-sm text-[var(--color-gold)]">Historia</span>
          <span className="font-meta text-micro text-[var(--color-text-dim)]">·</span>
          <span className="font-meta text-micro text-[var(--color-text-dim)]">
            Chapter I · 1.1
          </span>
        </div>
        <div className="flex items-center gap-6">
          <button
            onClick={() => setShowExitOverlay(true)}
            className="font-meta text-base text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors outline-none focus:outline-none"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Scene area — no overflow-hidden so portrait can bleed into dialogue bar */}
      <div className="relative flex-1 bg-[var(--color-bg)]">

        {/* Scene images (crossfade — two stacked) */}
        <Image
          src="https://images.unsplash.com/photo-1555993539-1732b0258235?w=1920&q=80"
          alt=""
          fill
          className="object-cover animate-ken-burns"
          priority
        />

        {/* Bottom gradient */}
        <div
          className="absolute inset-x-0 bottom-0 h-2/5 pointer-events-none z-[2]"
          style={{ background: 'linear-gradient(to bottom, transparent 0%, rgba(6,4,2,0.6) 100%)' }}
        />

        {/* Portrait circle */}
        <PortraitCircle
          portraitUrl="https://i.pravatar.cc/150?img=47"
          name="Calpurnia"
          visible={true}
        />
      </div>

      {/* Dialogue bar */}
      <DialogueBar
        speaker="Calpurnia"
        text="You were on the floor of the Senate. Twenty-three wounds, Julius. I counted them in my dream. Every one."
        isTyping={false}
        onAdvance={() => {}}
      />

      {/* Exit overlay */}
      {showExitOverlay && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-7"
          style={{ background: 'rgba(0,0,0,0.8)' }}
        >
          <p className="font-display text-title text-[var(--color-text)]">Exit story?</p>
          <div className="flex gap-4">
            <button
              onClick={() => setShowExitOverlay(false)}
              className="font-display text-btn text-[var(--color-gold)] border border-[var(--color-gold-muted)] rounded-[3px] px-7 py-3 hover:bg-[var(--color-gold-faint)] transition-all outline-none"
            >
              Cancel
            </button>
            <Link
              href="/"
              className="font-display text-btn text-gold border border-[var(--color-gold-muted)] rounded-[3px] px-7 py-3 hover:bg-[var(--color-gold-faint)] transition-all"
            >
              Exit
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}