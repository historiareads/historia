'use client';

import { useState } from 'react';
import GoldButton from '@/components/ui/GoldButton';
import StoryCard from '@/components/StoryCard';
import ComingSoonCard from '@/components/ComingSoonCard';
import NavBar from '@/components/NavBar';
import DialogueBar from '@/components/reader/DialogueBar';
import ChoiceButton from '@/components/reader/ChoiceButton';
import PortraitCircle from '@/components/reader/PortraitCircle';

const COMPONENTS = [
  'GoldButton',
  'StoryCard',
  'ComingSoonCard',
  'NavBar',
  'DialogueBar',
  'ChoiceButton',
  'PortraitCircle',
] as const;

type ComponentName = typeof COMPONENTS[number];

function Preview({ name }: { name: ComponentName }) {
  switch (name) {
    case 'GoldButton':
      return (
        <div className="flex flex-wrap gap-4 p-8">
          <GoldButton>Begin Story</GoldButton>
          <GoldButton>Start Reading →</GoldButton>
          <GoldButton disabled>Disabled</GoldButton>
        </div>
      );

    case 'StoryCard':
      return (
        <div className="p-8 max-w-sm">
          <StoryCard
            slug="julius-caesar"
            title="He Could Have Stayed Home."
            summary="Julius Caesar wakes on the morning of the Ides of March. His wife has dreamed of his death. The Senate is waiting."
            eraLabel="Rome · 44 BC"
            chapterCount={5}
            readTimeMinutes={50}
            coverImageUrl="https://images.unsplash.com/photo-1555993539-1732b0258235?w=800&q=80"
            isFree={true}
          />
        </div>
      );

    case 'ComingSoonCard':
      return (
        <div className="p-8 max-w-sm">
          <ComingSoonCard
            title="Viking Expeditions"
            eraLabel="Norway · 1000 AD"
            coverImageUrl="https://images.unsplash.com/photo-1566753323558-f4e0952af115?w=800&q=80"
          />
        </div>
      );

    case 'NavBar':
      return (
        <div className="w-full">
          <NavBar />
          <div className="p-8 font-meta text-meta text-[var(--color-text-muted)]">
            ↑ NavBar with no right slot
          </div>
          <NavBar right={<span>← All Stories</span>} />
          <div className="p-8 font-meta text-meta text-[var(--color-text-muted)]">
            ↑ NavBar with right slot
          </div>
        </div>
      );

    case 'DialogueBar':
      return (
        <div className="w-full flex flex-col gap-8 p-8">
          <div className="relative">
            <p className="font-meta text-caption text-[var(--color-text-muted)] mb-2">Narration (no speaker)</p>
            <DialogueBar
              speaker={null}
              text="The oil lamp on the far table has burned low. Shadows crawl across the marble walls of Caesar's bedroom."
              isTyping={false}
              onAdvance={() => {}}
            />
          </div>
          <div className="relative">
            <p className="font-meta text-caption text-[var(--color-text-muted)] mb-2">Dialogue (with speaker)</p>
            <DialogueBar
              speaker="Calpurnia"
              text="You were on the floor of the Senate. Twenty-three wounds, Julius. I counted them in my dream. Every one."
              isTyping={false}
              onAdvance={() => {}}
            />
          </div>
          <div className="relative">
            <p className="font-meta text-caption text-[var(--color-text-muted)] mb-2">Typing state</p>
            <DialogueBar
              speaker="Caesar"
              text="It was a dream, Calpurnia. Rome does not run on dreams."
              isTyping={true}
              onAdvance={() => {}}
            />
          </div>
        </div>
      );

    case 'ChoiceButton':
      return (
        <div className="p-8 max-w-lg flex flex-col gap-3">
          <ChoiceButton
            label="Listen to her"
            subLabel="Honor her plea. Send someone in your place."
            onClick={() => {}}
          />
          <ChoiceButton
            label="Dismiss her completely"
            subLabel="It was just a dream."
            onClick={() => {}}
          />
          <ChoiceButton
            label="Compromise"
            subLabel="Agree to arrive late. Show you heard her."
            onClick={() => {}}
          />
          <ChoiceButton
            label="Send Brutus instead"
            subLabel="Let your most trusted ally represent you."
            onClick={() => {}}
          />
        </div>
      );

    case 'PortraitCircle':
      return (
        <div className="p-8 flex gap-12 items-end">
          <div className="relative h-24 w-24">
            <PortraitCircle
              portraitUrl="https://i.pravatar.cc/150?img=47"
              name="Calpurnia"
              visible={true}
            />
          </div>
          <div className="relative h-24 w-24">
            <PortraitCircle
              portraitUrl={null}
              name="Caesar"
              visible={true}
            />
          </div>
          <div className="relative h-24 w-24">
            <PortraitCircle
              portraitUrl="https://i.pravatar.cc/150?img=51"
              name="Hidden"
              visible={false}
            />
          </div>
        </div>
      );
  }
}

export default function ComponentsPage() {
  const [selected, setSelected] = useState<ComponentName>('GoldButton');

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex">
      {/* Sidebar */}
      <aside className="w-52 flex-shrink-0 border-r border-[var(--color-border)] p-4 flex flex-col gap-1">
        <p className="font-meta text-caption text-[var(--color-text-dim)] uppercase tracking-widest mb-4">
          Components
        </p>
        {COMPONENTS.map((name) => (
          <button
            key={name}
            onClick={() => setSelected(name)}
            className={`
              text-left px-3 py-2 rounded-[3px]
              font-meta text-meta
              transition-all duration-150
              outline-none focus:outline-none focus-visible:outline-none
              ${selected === name
                ? 'bg-[var(--color-gold-faint)] text-[var(--color-gold)] border border-[var(--color-border)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[rgba(255,255,255,0.03)]'
              }
            `}
          >
            {name}
          </button>
        ))}
      </aside>

      {/* Preview */}
      <main className="flex-1 overflow-auto">
        <div className="border-b border-[var(--color-border)] px-8 py-4">
          <h2 className="font-display text-btn text-[var(--color-gold)]">{selected}</h2>
        </div>
        <Preview name={selected} />
      </main>
    </div>
  );
}