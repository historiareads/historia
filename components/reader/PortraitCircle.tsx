'use client';

import Image from 'next/image';

interface PortraitCircleProps {
  portraitUrl: string | null;
  name: string;
  visible: boolean;
}

export default function PortraitCircle({ portraitUrl, name, visible }: PortraitCircleProps) {
  return (
    <div
      className="absolute bottom-[-20px] left-7 z-20 transition-all duration-300"
      style={{ opacity: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none' }}
    >
      <div
        className="w-20 h-20 rounded-full overflow-hidden"
        style={{
          border: '2px solid #C9A84C',
          boxShadow: '0 0 20px rgba(201,168,76,0.4)',
        }}
      >
        {portraitUrl ? (
          <Image
            src={portraitUrl}
            alt={name}
            width={80}
            height={80}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-[rgba(201,168,76,0.1)] flex items-center justify-center">
            <span className="font-display text-micro text-[var(--color-gold)]">
              {name[0]}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}