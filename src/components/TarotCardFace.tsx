import React, { useState } from 'react';
import { TarotCard, TarotElement } from '../types/tarot';
import { TAROT_ASSETS } from '../data/assets';

interface TarotCardFaceProps {
  card: TarotCard;
  isReversed?: boolean;
  isRevealed?: boolean;
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
  onClick?: () => void;
  showOrientationTag?: boolean;
}

const ELEMENT_ACCENT: Record<TarotElement, { stroke: string; glow: string; bg: string }> = {
  Fuoco: { stroke: '#D4AF6A', glow: 'rgba(212, 175, 106, 0.16)', bg: '#1A1614' },
  Acqua: { stroke: '#8AB4D8', glow: 'rgba(138, 180, 216, 0.15)', bg: '#111924' },
  Aria: { stroke: '#D7D3C8', glow: 'rgba(215, 211, 200, 0.14)', bg: '#151922' },
  Terra: { stroke: '#B6A97A', glow: 'rgba(182, 169, 122, 0.15)', bg: '#151A16' },
};

function SuitEmblem({
  suit,
  cx,
  cy,
  scale = 1,
  color = '#D4AF6A',
}: {
  suit: TarotCard['suit'];
  cx: number;
  cy: number;
  scale?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`} stroke={color} fill="none" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {suit === 'bastoni' && (
        <>
          <line x1="0" y1="-16" x2="0" y2="16" strokeWidth="2.1" />
          <path d="M0 -8 C6 -11, 9 -15, 7 -18 C3 -16, 1 -12, 0 -8 Z" fill={color} fillOpacity="0.22" />
          <path d="M0 2 C-6 -1, -9 -5, -7 -8 C-3 -6, -1 -2, 0 2 Z" fill={color} fillOpacity="0.22" />
          <circle cx="0" cy="-17" r="1.8" fill={color} />
        </>
      )}
      {suit === 'coppe' && (
        <>
          <path d="M-11 -11 C-11 2, -5 6, 0 6 C5 6, 11 2, 11 -11 Z" fill={color} fillOpacity="0.16" />
          <line x1="-11" y1="-11" x2="11" y2="-11" />
          <line x1="0" y1="6" x2="0" y2="14" />
          <path d="M-7 15 L7 15" strokeWidth="1.8" />
          <path d="M-4 -6 Q0 -2 4 -6" strokeOpacity="0.65" />
        </>
      )}
      {suit === 'spade' && (
        <>
          <path d="M0 -18 L3 -11 L2 7 L-2 7 L-3 -11 Z" fill={color} fillOpacity="0.18" />
          <line x1="0" y1="-16" x2="0" y2="7" strokeOpacity="0.55" />
          <line x1="-9" y1="7" x2="9" y2="7" strokeWidth="1.9" />
          <line x1="0" y1="7" x2="0" y2="15" strokeWidth="1.8" />
          <circle cx="0" cy="16.5" r="2" fill={color} />
        </>
      )}
      {suit === 'denari' && (
        <>
          <circle cx="0" cy="0" r="12.5" fill={color} fillOpacity="0.12" />
          <circle cx="0" cy="0" r="9.5" strokeOpacity="0.55" strokeWidth="0.9" />
          <polygon
            points="0,-9 2.5,-2.6 9,-2.6 3.7,1.4 5.7,8 0,4 -5.7,8 -3.7,1.4 -9,-2.6 -2.5,-2.6"
            fill={color}
            fillOpacity="0.2"
          />
        </>
      )}
    </g>
  );
}

function MajorArcanaEngraving({ card, color }: { card: TarotCard; color: string }) {
  const n = card.number;
  return (
    <g stroke={color} fill="none" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      {/* Archival celestial frame */}
      <circle cx="100" cy="116" r="56" strokeOpacity="0.22" strokeDasharray="2 3" />
      <circle cx="100" cy="116" r="44" strokeOpacity="0.35" />

      {n === 0 && (
        <>
          <circle cx="132" cy="76" r="10" fill={color} fillOpacity="0.2" />
          <path d="M52 162 L84 118 L108 140 L126 112 L152 162" strokeOpacity="0.6" />
          <path d="M72 86 L128 142" />
          <circle cx="128" cy="142" r="9" fill={color} fillOpacity="0.16" />
          <path d="M100 66 L103 75 L112 78 L103 81 L100 90 L97 81 L88 78 L97 75 Z" fill={color} fillOpacity="0.25" />
        </>
      )}
      {n === 1 && (
        <>
          <path d="M76 74 C76 64, 96 64, 100 74 C104 84, 124 84, 124 74 C124 64, 104 64, 100 74 C96 84, 76 84, 76 74 Z" strokeWidth="1.6" />
          <line x1="100" y1="90" x2="100" y2="146" strokeWidth="1.8" />
          <polygon points="100,92 126,120 100,148 74,120" fill={color} fillOpacity="0.14" />
        </>
      )}
      {n === 2 && (
        <>
          <rect x="64" y="82" width="12" height="70" fill={color} fillOpacity="0.12" />
          <rect x="124" y="82" width="12" height="70" fill={color} fillOpacity="0.12" />
          <path d="M110 102 A18 18 0 1 1 92 132 A13 13 0 1 0 110 102 Z" fill={color} fillOpacity="0.25" />
          <rect x="86" y="136" width="28" height="16" rx="1" />
          <line x1="100" y1="136" x2="100" y2="152" />
        </>
      )}
      {n === 3 && (
        <>
          <circle cx="100" cy="106" r="18" fill={color} fillOpacity="0.16" />
          <line x1="100" y1="124" x2="100" y2="154" strokeWidth="1.6" />
          <line x1="88" y1="140" x2="112" y2="140" strokeWidth="1.6" />
          <path d="M74 78 L84 86 L100 72 L116 86 L126 78" />
        </>
      )}
      {n === 4 && (
        <>
          <rect x="72" y="88" width="56" height="56" fill={color} fillOpacity="0.12" />
          <line x1="72" y1="116" x2="128" y2="116" />
          <line x1="100" y1="88" x2="100" y2="144" />
          <polygon points="100,66 118,88 82,88" fill={color} fillOpacity="0.2" />
        </>
      )}
      {n === 5 && (
        <>
          <line x1="100" y1="74" x2="100" y2="152" strokeWidth="1.8" />
          <line x1="88" y1="86" x2="112" y2="86" />
          <line x1="82" y1="100" x2="118" y2="100" />
          <line x1="78" y1="114" x2="122" y2="114" />
          <circle cx="80" cy="144" r="7" />
          <circle cx="120" cy="144" r="7" />
        </>
      )}
      {n === 6 && (
        <>
          <circle cx="86" cy="120" r="22" fill={color} fillOpacity="0.12" />
          <circle cx="114" cy="120" r="22" fill={color} fillOpacity="0.12" />
          <circle cx="100" cy="78" r="10" fill={color} fillOpacity="0.24" />
          <line x1="100" y1="88" x2="100" y2="102" />
        </>
      )}
      {n === 7 && (
        <>
          <polygon points="100,72 132,126 68,126" fill={color} fillOpacity="0.14" />
          <circle cx="76" cy="140" r="12" />
          <circle cx="124" cy="140" r="12" />
          <line x1="76" y1="128" x2="76" y2="152" />
          <line x1="124" y1="128" x2="124" y2="152" />
        </>
      )}
      {n === 8 && (
        <>
          <line x1="100" y1="72" x2="100" y2="154" strokeWidth="1.7" />
          <line x1="68" y1="98" x2="132" y2="98" strokeWidth="1.5" />
          <path d="M68 98 L58 124 L78 124 Z" fill={color} fillOpacity="0.15" />
          <path d="M132 98 L122 124 L142 124 Z" fill={color} fillOpacity="0.15" />
        </>
      )}
      {n === 9 && (
        <>
          <polygon points="100,82 118,108 100,146 82,108" fill={color} fillOpacity="0.14" />
          <path d="M100 96 L104 106 L114 110 L104 114 L100 124 L96 114 L86 110 L96 106 Z" fill={color} fillOpacity="0.35" />
          <line x1="100" y1="68" x2="100" y2="82" />
        </>
      )}
      {n === 10 && (
        <>
          <circle cx="100" cy="116" r="36" fill={color} fillOpacity="0.1" />
          <circle cx="100" cy="116" r="10" fill={color} fillOpacity="0.24" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={100 + Math.cos(rad) * 10}
                y1={116 + Math.sin(rad) * 10}
                x2={100 + Math.cos(rad) * 36}
                y2={116 + Math.sin(rad) * 36}
              />
            );
          })}
        </>
      )}
      {n === 11 && (
        <>
          <path d="M74 78 C74 68, 96 68, 100 78 C104 88, 126 88, 126 78 C126 68, 104 68, 100 78 C96 88, 74 88, 74 78 Z" strokeWidth="1.5" />
          <circle cx="100" cy="122" r="24" fill={color} fillOpacity="0.16" />
          <polygon points="100,104 114,128 86,128" fill={color} fillOpacity="0.22" />
        </>
      )}
      {n === 12 && (
        <>
          <line x1="68" y1="80" x2="132" y2="80" strokeWidth="2" />
          <line x1="100" y1="80" x2="100" y2="112" />
          <polygon points="100,152 124,112 76,112" fill={color} fillOpacity="0.16" />
          <circle cx="100" cy="152" r="7" fill={color} fillOpacity="0.25" />
        </>
      )}
      {n === 13 && (
        <>
          <path d="M72 146 Q100 112 132 146" strokeOpacity="0.65" />
          <path d="M78 86 C110 74, 134 94, 118 124 C114 102, 98 92, 78 86 Z" fill={color} fillOpacity="0.2" />
          <line x1="78" y1="86" x2="116" y2="152" strokeWidth="1.6" />
          <circle cx="100" cy="146" r="10" fill={color} fillOpacity="0.22" />
        </>
      )}
      {n === 14 && (
        <>
          <path d="M70 92 L88 92 L84 116 L74 116 Z" fill={color} fillOpacity="0.16" />
          <path d="M112 120 L130 120 L126 144 L116 144 Z" fill={color} fillOpacity="0.16" />
          <path d="M84 104 C98 104, 102 132, 116 132" strokeWidth="1.8" />
          <path d="M86 98 C102 98, 100 126, 114 126" strokeOpacity="0.55" />
        </>
      )}
      {n === 15 && (
        <>
          <polygon
            points="100,150 74,94 126,94"
            fill={color}
            fillOpacity="0.14"
          />
          <polygon
            points="100,82 124,136 76,136"
            strokeOpacity="0.55"
          />
          <circle cx="80" cy="146" r="6" />
          <circle cx="120" cy="146" r="6" />
        </>
      )}
      {n === 16 && (
        <>
          <rect x="84" y="96" width="32" height="58" fill={color} fillOpacity="0.14" />
          <path d="M80 96 L86 84 L94 92 L100 80 L106 92 L114 84 L120 96" />
          <polyline points="134,68 108,94 120,96 94,122" strokeWidth="1.9" />
        </>
      )}
      {n === 17 && (
        <>
          <path d="M100 76 L106 106 L136 112 L106 118 L100 148 L94 118 L64 112 L94 106 Z" fill={color} fillOpacity="0.22" />
          <circle cx="72" cy="84" r="3" fill={color} />
          <circle cx="128" cy="84" r="3" fill={color} />
          <circle cx="74" cy="144" r="3" fill={color} />
          <circle cx="126" cy="144" r="3" fill={color} />
        </>
      )}
      {n === 18 && (
        <>
          <path d="M114 80 A26 26 0 1 1 82 120 A20 20 0 1 0 114 80 Z" fill={color} fillOpacity="0.24" />
          <rect x="66" y="124" width="14" height="30" fill={color} fillOpacity="0.14" />
          <rect x="120" y="124" width="14" height="30" fill={color} fillOpacity="0.14" />
          <path d="M82 154 Q100 140 118 154" />
        </>
      )}
      {n === 19 && (
        <>
          <circle cx="100" cy="116" r="22" fill={color} fillOpacity="0.24" />
          {Array.from({ length: 12 }).map((_, idx) => {
            const rad = (idx * 30 * Math.PI) / 180;
            return (
              <line
                key={idx}
                x1={100 + Math.cos(rad) * 26}
                y1={116 + Math.sin(rad) * 26}
                x2={100 + Math.cos(rad) * (idx % 2 === 0 ? 44 : 36)}
                y2={116 + Math.sin(rad) * (idx % 2 === 0 ? 44 : 36)}
              />
            );
          })}
        </>
      )}
      {n === 20 && (
        <>
          <polygon points="100,72 114,116 86,116" fill={color} fillOpacity="0.18" />
          <line x1="76" y1="130" x2="124" y2="130" />
          <path d="M68 148 Q100 128 132 148" />
          <path d="M74 96 Q100 84 126 96" strokeOpacity="0.55" />
        </>
      )}
      {n === 21 && (
        <>
          <ellipse cx="100" cy="116" rx="32" ry="44" fill={color} fillOpacity="0.12" strokeWidth="1.6" />
          <circle cx="100" cy="116" r="12" fill={color} fillOpacity="0.24" />
          <circle cx="64" cy="80" r="4" />
          <circle cx="136" cy="80" r="4" />
          <circle cx="64" cy="152" r="4" />
          <circle cx="136" cy="152" r="4" />
        </>
      )}
    </g>
  );
}

function MinorArcanaEngraving({ card, color }: { card: TarotCard; color: string }) {
  const n = card.number;

  // Court cards (11-14): ornate crown + emblem
  if (n >= 11) {
    const rankMarks = n - 10;
    return (
      <g>
        <circle cx="100" cy="118" r="44" stroke={color} strokeOpacity="0.25" fill="none" />
        <path
          d="M72 86 L82 68 L94 82 L100 64 L106 82 L118 68 L128 86 Z"
          stroke={color}
          fill={color}
          fillOpacity="0.18"
          strokeWidth="1.3"
        />
        <SuitEmblem suit={card.suit} cx={100} cy={126} scale={1.6} color={color} />
        {Array.from({ length: rankMarks }).map((_, idx) => (
          <circle
            key={idx}
            cx={100 - ((rankMarks - 1) * 10) / 2 + idx * 10}
            cy={162}
            r="2.2"
            fill={color}
            fillOpacity="0.85"
          />
        ))}
      </g>
    );
  }

  // Pip layout coordinates for 1..10
  const pipCoords: Record<number, [number, number][]> = {
    1: [[100, 116]],
    2: [[100, 88], [100, 144]],
    3: [[100, 82], [76, 138], [124, 138]],
    4: [[76, 88], [124, 88], [76, 144], [124, 144]],
    5: [[74, 86], [126, 86], [100, 116], [74, 146], [126, 146]],
    6: [[76, 82], [124, 82], [76, 116], [124, 116], [76, 150], [124, 150]],
    7: [[100, 74], [74, 102], [126, 102], [74, 130], [126, 130], [74, 156], [126, 156]],
    8: [[74, 78], [126, 78], [74, 104], [126, 104], [74, 130], [126, 130], [74, 156], [126, 156]],
    9: [[72, 78], [128, 78], [72, 106], [100, 116], [128, 106], [72, 134], [128, 134], [72, 158], [128, 158]],
    10: [[100, 72], [72, 92], [128, 92], [72, 116], [128, 116], [72, 140], [128, 140], [72, 160], [128, 160], [100, 142]],
  };

  const coords = pipCoords[n] || [[100, 116]];
  const pipScale = n === 1 ? 1.85 : n <= 4 ? 0.92 : n <= 6 ? 0.78 : 0.64;

  return (
    <g>
      <rect x="46" y="54" width="108" height="124" rx="2" stroke={color} strokeOpacity="0.2" fill="none" />
      {coords.map(([x, y], i) => (
        <SuitEmblem key={i} suit={card.suit} cx={x} cy={y} scale={pipScale} color={color} />
      ))}
    </g>
  );
}

export const TarotCardFace: React.FC<TarotCardFaceProps> = ({
  card,
  isReversed = false,
  isRevealed = true,
  size = 'md',
  selected = false,
  onClick,
  showOrientationTag = false,
}) => {
  const [backImgFailed, setBackImgFailed] = useState(false);
  const [frontImgFailed, setFrontImgFailed] = useState(false);

  const sizeClasses = {
    sm: 'w-28 sm:w-32 aspect-[3/5]',
    md: 'w-40 sm:w-44 aspect-[3/5]',
    lg: 'w-52 sm:w-60 aspect-[3/5]',
  }[size];

  const accent = ELEMENT_ACCENT[card.element];
  const usePhotoPlate = Boolean(card.imageUrl && !frontImgFailed);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={
        isRevealed
          ? `${card.name}${isReversed ? ' (Rovesciata)' : ' (Dritta)'}`
          : 'Carta coperta — clicca per svelarla'
      }
      className={`group relative ${sizeClasses} perspective-1200 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A] rounded-xl cursor-pointer transition-transform duration-200 ${
        selected ? '-translate-y-1.5' : 'hover:-translate-y-1'
      }`}
    >
      <div
        className={`relative w-full h-full preserve-3d transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isRevealed ? 'rotate-y-180' : ''
        }`}
      >
        {/* CARD BACK */}
        <div
          className={`absolute inset-0 backface-hidden rounded-xl overflow-hidden border transition-colors ${
            selected ? 'border-[#D4AF6A]' : 'border-[#2B3548] group-hover:border-[#D4AF6A]/70'
          } bg-[#101622]`}
        >
          {!backImgFailed ? (
            <img
              src={TAROT_ASSETS.cardBack}
              alt="Dorso del Tarocco"
              referrerPolicy="no-referrer"
              onError={() => setBackImgFailed(true)}
              className="w-full h-full object-cover scale-[1.07]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-3 bg-[#101622]">
              <div className="w-full h-full rounded-lg border border-[#D4AF6A]/45 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-14 h-14 text-[#D4AF6A]" fill="none" stroke="currentColor" strokeWidth="1.2">
                  <circle cx="50" cy="50" r="34" strokeDasharray="2 3" />
                  <circle cx="50" cy="50" r="14" />
                  <path d="M50 10 L50 90 M10 50 L90 50 M22 22 L78 78 M78 22 L22 78" strokeOpacity="0.6" />
                </svg>
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14]/55 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* CARD FRONT */}
        <div
          className={`absolute inset-0 backface-hidden rotate-y-180 rounded-xl overflow-hidden border transition-colors ${
            selected
              ? 'border-[#D4AF6A] shadow-[0_12px_32px_rgba(0,0,0,0.45)]'
              : 'border-[#2D3648] group-hover:border-[#D4AF6A]/60'
          }`}
          style={{ backgroundColor: accent.bg }}
        >
          <div
            className={`relative w-full h-full flex flex-col justify-between transition-transform duration-300 ${
              isReversed ? 'rotate-180' : ''
            }`}
          >
            {usePhotoPlate ? (
              <>
                <img
                  src={card.imageUrl}
                  alt={card.name}
                  referrerPolicy="no-referrer"
                  onError={() => setFrontImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0B0E14]/75 via-transparent via-45% to-[#0B0E14]/90" />
                <div className="relative z-10 flex items-center justify-between px-3 pt-2.5 text-[11px] font-mono tabular-nums text-[#F4F1EA]/90">
                  <span>{card.roman}</span>
                  <span>{card.element}</span>
                </div>
                <div className="relative z-10 px-2.5 pb-3 pt-6 text-center">
                  <div className="font-serif text-base sm:text-lg font-semibold leading-tight text-[#F4F1EA] drop-shadow">
                    {card.name}
                  </div>
                </div>
              </>
            ) : (
              <div className="relative w-full h-full flex flex-col justify-between p-2.5">
                {/* Ornate hairline inner frame */}
                <div
                  className="absolute inset-2 rounded-lg border pointer-events-none"
                  style={{ borderColor: `${accent.stroke}38` }}
                />

                {/* Top Roman Numeral */}
                <div className="relative z-10 flex items-center justify-between px-2 pt-1 text-[11px] font-mono tabular-nums text-[#D4AF6A]">
                  <span>{card.roman}</span>
                  <span className="text-[#A8B0BE] font-sans text-[10px]">{card.element}</span>
                </div>

                {/* Bespoke SVG Artwork */}
                <div className="relative z-10 flex-1 flex items-center justify-center">
                  <svg viewBox="0 0 200 220" className="w-full h-full max-h-[76%]" aria-hidden="true">
                    {card.arcana === 'maggiore' ? (
                      <MajorArcanaEngraving card={card} color={accent.stroke} />
                    ) : (
                      <MinorArcanaEngraving card={card} color={accent.stroke} />
                    )}
                  </svg>
                </div>

                {/* Card Title */}
                <div className="relative z-10 px-1.5 pb-1.5 text-center border-t border-[#252E3F]/80 pt-1.5">
                  <div className="font-serif text-sm sm:text-base font-semibold leading-tight text-[#F4F1EA] truncate">
                    {card.name}
                  </div>
                </div>
              </div>
            )}
          </div>

          {showOrientationTag && isReversed && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 px-2 py-0.5 rounded bg-[#0B0E14]/90 border border-[#D4AF6A]/50 text-[10px] font-medium text-[#D4AF6A] whitespace-nowrap">
              Rovesciata
            </div>
          )}
        </div>
      </div>
    </button>
  );
};
