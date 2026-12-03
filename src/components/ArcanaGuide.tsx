import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCw, Search } from 'lucide-react';
import { CARD_BY_ID, FULL_DECK } from '../data/deck';
import { TarotElement, TarotSuit } from '../types/tarot';
import { TarotCardFace } from './TarotCardFace';

interface ArcanaGuideProps {
  selectedCardId: string;
  onSelectCard: (cardId: string) => void;
  studiedIds: string[];
  onToggleStudied: (cardId: string) => void;
}

const SUIT_TABS: { id: 'all' | TarotSuit; label: string }[] = [
  { id: 'all', label: 'Tutti (78)' },
  { id: 'maggiori', label: 'Arcani Maggiori' },
  { id: 'bastoni', label: 'Bastoni' },
  { id: 'coppe', label: 'Coppe' },
  { id: 'spade', label: 'Spade' },
  { id: 'denari', label: 'Denari' },
];

const ELEMENT_OPTIONS: ('all' | TarotElement)[] = ['all', 'Fuoco', 'Acqua', 'Aria', 'Terra'];

export const ArcanaGuide: React.FC<ArcanaGuideProps> = ({
  selectedCardId,
  onSelectCard,
  studiedIds,
  onToggleStudied,
}) => {
  const [suitFilter, setSuitFilter] = useState<'all' | TarotSuit>('maggiori');
  const [elementFilter, setElementFilter] = useState<'all' | TarotElement>('all');
  const [query, setQuery] = useState<string>('');
  const [previewReversed, setPreviewReversed] = useState<boolean>(false);
  const [domainTab, setDomainTab] = useState<'love' | 'work' | 'spirituality'>('love');

  const selectedCard = CARD_BY_ID[selectedCardId] ?? FULL_DECK[0];
  const isStudied = studiedIds.includes(selectedCard.id);

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FULL_DECK.filter((card) => {
      if (suitFilter !== 'all' && card.suit !== suitFilter) return false;
      if (elementFilter !== 'all' && card.element !== elementFilter) return false;
      if (!q) return true;
      const haystack = [
        card.name,
        card.roman,
        card.archetype,
        card.element,
        ...card.keywordsUpright,
        ...card.keywordsReversed,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [suitFilter, elementFilter, query]);

  const handleCardPick = (id: string) => {
    onSelectCard(id);
    setPreviewReversed(false);
  };

  const studiedPct = Math.round((studiedIds.length / FULL_DECK.length) * 100);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header & Study Progress */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#1E2636] pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#D4AF6A]">
            Atlante completo dei 78 Tarocchi
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#F4F1EA]">
            Guida interattiva agli Arcani
          </h1>
          <p className="text-sm text-[#A8B0BE] leading-relaxed">
            Esplora i 22 Arcani Maggiori e i 56 Arcani Minori. Ruota ogni carta per confrontare il significato dritto e rovesciato, analizza i simboli e tieni traccia del tuo percorso di studio.
          </p>
        </div>

        <div className="min-w-[220px] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#A8B0BE]">Progresso di studio</span>
            <span className="font-mono tabular-nums text-[#F4F1EA]">
              {studiedIds.length} / {FULL_DECK.length} ({studiedPct}%)
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[#19202D] overflow-hidden">
            <div
              className="h-full bg-[#D4AF6A] rounded-full transition-all duration-300"
              style={{ width: `${studiedPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#121721] border border-[#232C3D]">
          {SUIT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSuitFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                suitFilter === tab.id
                  ? 'bg-[#1D2534] text-[#F4F1EA]'
                  : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#121721] border border-[#232C3D]">
            {ELEMENT_OPTIONS.map((el) => (
              <button
                key={el}
                type="button"
                onClick={() => setElementFilter(el)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  elementFilter === el
                    ? 'bg-[#1D2534] text-[#D4AF6A]'
                    : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
                }`}
              >
                {el === 'all' ? 'Tutti' : el}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-[#7D8799] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca carta o parola chiave..."
              aria-label="Cerca una carta o parola chiave"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#121721] border border-[#232C3D] text-xs text-[#F4F1EA] placeholder:text-[#707A8C] focus:border-[#D4AF6A] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Catalog List + Interactive Card Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Scrollable Card Catalog */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#9CA5B4]">
            <span>
              <span className="font-mono tabular-nums text-[#F4F1EA]">{filteredCards.length}</span>{' '}
              {filteredCards.length === 1 ? 'carta trovata' : 'carte trovate'}
            </span>
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[#D4AF6A] hover:underline cursor-pointer"
              >
                Azzera ricerca
              </button>
            )}
          </div>

          {filteredCards.length === 0 ? (
            <div className="rounded-xl bg-[#121721] border border-[#232C3D] p-8 text-center space-y-2">
              <p className="text-sm text-[#F4F1EA]">Nessun Arcano corrisponde ai filtri attuali.</p>
              <p className="text-xs text-[#9CA5B4]">
                Prova a cambiare seme, elemento o parola chiave.
              </p>
            </div>
          ) : (
            <div className="rounded-xl bg-[#121721] border border-[#232C3D] divide-y divide-[#1E2636] max-h-[680px] overflow-y-auto">
              {filteredCards.map((card) => {
                const active = card.id === selectedCard.id;
                const done = studiedIds.includes(card.id);
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleCardPick(card.id)}
                    className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      active ? 'bg-[#192131]' : 'hover:bg-[#161C28]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono tabular-nums text-xs text-[#D4AF6A] w-8 shrink-0">
                          {card.roman}
                        </span>
                        <span className="font-serif text-lg font-semibold text-[#F4F1EA] truncate">
                          {card.name}
                        </span>
                      </div>
                      <div className="pl-[42px] text-xs text-[#9CA5B4] truncate">
                        {card.archetype} · {card.element}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {done && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#D4AF6A]">
                          <Check className="w-3.5 h-3.5" />
                          <span>Studiata</span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Deep Interactive Inspector */}
        <div className="lg:col-span-7 rounded-xl bg-[#121721] border border-[#232C3D] p-6 sm:p-8 space-y-7">
          {/* Card Visual + Header Metadata */}
          <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start border-b border-[#202838] pb-7">
            <div className="flex flex-col items-center gap-3 shrink-0">
              <TarotCardFace
                card={selectedCard}
                isReversed={previewReversed}
                isRevealed={true}
                size="md"
                showOrientationTag={true}
                onClick={() => setPreviewReversed((v) => !v)}
              />
              <button
                type="button"
                onClick={() => setPreviewReversed((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18202E] border border-[#2B3548] text-xs font-medium text-[#F4F1EA] hover:border-[#D4AF6A] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#D4AF6A]" />
                <span>{previewReversed ? 'Mostra Dritta' : 'Ruota Rovesciata'}</span>
              </button>
            </div>

            <div className="flex-1 space-y-3 text-center sm:text-left">
              <div className="text-xs text-[#9CA5B4]">
                <span className="text-[#D4AF6A] font-medium">
                  {selectedCard.arcana === 'maggiore' ? 'Arcano Maggiore' : 'Arcano Minore'}
                </span>
                {' · '}Elemento {selectedCard.element}
                {' · '}
                {selectedCard.astrology}
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                {selectedCard.roman} — {selectedCard.name}
              </h2>

              <p className="font-serif italic text-lg text-[#C6CCD6]">
                {selectedCard.archetype}
              </p>

              <div className="text-xs text-[#A8B0BE] pt-1">
                <span className="text-[#F4F1EA] font-medium">
                  {previewReversed ? 'Parole chiave (Rovesciata): ' : 'Parole chiave (Dritta): '}
                </span>
                {(previewReversed
                  ? selectedCard.keywordsReversed
                  : selectedCard.keywordsUpright
                ).join(' · ')}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onToggleStudied(selectedCard.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isStudied
                      ? 'bg-[#1C2535] border border-[#D4AF6A] text-[#D4AF6A]'
                      : 'bg-[#D4AF6A] text-[#0B0E14] hover:bg-[#DFBE7D]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isStudied ? 'Segnata come studiata' : 'Segna come studiata'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Core Meaning (Dynamically reflects Upright vs Reversed) */}
          <div className="space-y-2.5">
            <h3 className="font-serif text-2xl font-semibold text-[#F4F1EA]">
              {previewReversed ? 'Significato quando esce Rovesciata' : 'Significato quando esce Dritta'}
            </h3>
            <p className="text-[15px] text-[#D8DCE4] leading-[1.75]">
              {previewReversed ? selectedCard.meaningReversed : selectedCard.meaningUpright}
            </p>
          </div>

          {/* Domain Tabs */}
          <div className="space-y-3 pt-4 border-t border-[#202838]">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0E121B] border border-[#202838] w-fit">
              {(
                [
                  { id: 'love', label: 'Amore' },
                  { id: 'work', label: 'Lavoro' },
                  { id: 'spirituality', label: 'Crescita interiore' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDomainTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    domainTab === tab.id
                      ? 'bg-[#1D2534] text-[#F4F1EA]'
                      : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-[#C6CCD6] leading-relaxed">
              {selectedCard[domainTab]}
            </p>
          </div>

          {/* Symbolic Anatomy */}
          <div className="space-y-3 pt-4 border-t border-[#202838]">
            <h3 className="font-serif text-xl font-semibold text-[#F4F1EA]">
              Anatomia simbolica · Cosa osservare
            </h3>
            <dl className="divide-y divide-[#202838]">
              {selectedCard.symbols.map((sym) => (
                <div key={sym.title} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <dt className="text-sm font-medium text-[#F4F1EA]">{sym.title}</dt>
                  <dd className="text-xs text-[#A8B0BE] leading-relaxed">{sym.detail}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Cartomancy Secret */}
          <div className="space-y-2 pt-4 border-t border-[#202838]">
            <div className="text-xs font-medium text-[#D4AF6A]">Segreto di cartomanzia</div>
            <p className="text-sm text-[#D8DCE4] leading-relaxed">
              {selectedCard.cartomancySecret}
            </p>
            <p className="font-serif italic text-base text-[#A8B0BE] pt-1">
              Domanda guida: «{selectedCard.reflectionQuestion}»
            </p>
          </div>

          {/* Related / Mirror Cards */}
          <div className="pt-4 border-t border-[#202838] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#9CA5B4]">Carte affini e specchio:</span>
            <div className="flex flex-wrap items-center gap-3">
              {selectedCard.relatedIds.map((relId) => {
                const rel = CARD_BY_ID[relId];
                if (!rel) return null;
                return (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => handleCardPick(rel.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF6A] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    <span>
                      {rel.roman} · {rel.name}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
