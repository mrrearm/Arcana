import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  Eye,
  FileDown,
  RotateCcw,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { exportReadingToPdf } from '../utils/exportReadingPdf';
import {
  CARD_BY_ID,
  FULL_DECK,
  SAMPLE_QUESTIONS,
  SPREADS,
  buildSpreadSynthesis,
  getContextualCardReading,
} from '../data/deck';
import { MAJOR_ARCANA } from '../data/majorArcana';
import { TAROT_ASSETS } from '../data/assets';
import {
  DrawnCard,
  SavedReading,
  SpreadDefinition,
  TarotCard,
  TarotElement,
} from '../types/tarot';
import { TarotCardFace } from './TarotCardFace';

interface ReadingStudioProps {
  onInspectCardInGuide: (cardId: string) => void;
  savedReadings: SavedReading[];
  onSaveReading: (reading: SavedReading) => void;
  onDeleteReading: (id: string) => void;
  prefilledQuestion?: string;
}

type StudioPhase = 'setup' | 'draw' | 'reading';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ELEMENT_BAR_COLOR: Record<TarotElement, string> = {
  Fuoco: 'bg-[#D4AF6A]',
  Acqua: 'bg-[#6E9CC4]',
  Aria: 'bg-[#C8C3B8]',
  Terra: 'bg-[#938B63]',
};

export const ReadingStudio: React.FC<ReadingStudioProps> = ({
  onInspectCardInGuide,
  savedReadings,
  onSaveReading,
  onDeleteReading,
  prefilledQuestion = '',
}) => {
  const [phase, setPhase] = useState<StudioPhase>('setup');
  const [selectedSpreadId, setSelectedSpreadId] = useState<string>('passato-presente-futuro');
  const [deckMode, setDeckMode] = useState<'major' | 'full'>('major');
  const [allowReversed, setAllowReversed] = useState<boolean>(true);
  const [question, setQuestion] = useState<string>(prefilledQuestion);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);

  // Draw phase state
  const [fanDeck, setFanDeck] = useState<TarotCard[]>([]);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [shuffleCounter, setShuffleCounter] = useState<number>(0);

  // Reading phase state
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([]);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number>(0);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [showJournal, setShowJournal] = useState<boolean>(false);
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'exporting' | 'done' | 'error'>('idle');

  const selectedSpread: SpreadDefinition = useMemo(
    () => SPREADS.find((s) => s.id === selectedSpreadId) ?? SPREADS[1],
    [selectedSpreadId]
  );

  const activePool = useMemo(
    () => (deckMode === 'major' ? MAJOR_ARCANA : FULL_DECK),
    [deckMode]
  );

  const startDrawing = () => {
    const shuffled = shuffleArray(activePool).slice(0, 15);
    setFanDeck(shuffled);
    setPickedIndices([]);
    setDrawnCards([]);
    setActiveSlotIndex(0);
    setIsSaved(false);
    setPhase('draw');
  };

  const reshuffleFan = () => {
    const shuffled = shuffleArray(activePool).slice(0, 15);
    setFanDeck(shuffled);
    setPickedIndices([]);
    setShuffleCounter((c) => c + 1);
  };

  const finalizeDraw = (indices: number[]) => {
    const chosen: DrawnCard[] = indices.map((fanIdx, posIdx) => ({
      card: fanDeck[fanIdx],
      position: selectedSpread.positions[posIdx],
      isReversed: allowReversed ? Math.random() < 0.28 : false,
      isRevealed: false,
    }));
    setDrawnCards(chosen);
    setActiveSlotIndex(0);
    setIsSaved(false);
    setPhase('reading');
  };

  const handlePickFromFan = (fanIndex: number) => {
    if (pickedIndices.includes(fanIndex)) return;
    const next = [...pickedIndices, fanIndex];
    setPickedIndices(next);
    if (next.length >= selectedSpread.cardCount) {
      finalizeDraw(next);
    }
  };

  const handleAutoDraw = () => {
    const available = fanDeck
      .map((_, i) => i)
      .filter((i) => !pickedIndices.includes(i));
    const needed = selectedSpread.cardCount - pickedIndices.length;
    const auto = shuffleArray(available).slice(0, needed);
    finalizeDraw([...pickedIndices, ...auto]);
  };

  const handleRevealSlot = (idx: number) => {
    setDrawnCards((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, isRevealed: true } : item))
    );
    setActiveSlotIndex(idx);
  };

  const handleRevealAll = () => {
    setDrawnCards((prev) => prev.map((item) => ({ ...item, isRevealed: true })));
  };

  const allRevealed = drawnCards.length > 0 && drawnCards.every((d) => d.isRevealed);
  const anyRevealed = drawnCards.some((d) => d.isRevealed);
  const activeDrawn = drawnCards[activeSlotIndex];

  const synthesis = useMemo(() => {
    if (!allRevealed) return null;
    return buildSpreadSynthesis(drawnCards, question, selectedSpread);
  }, [allRevealed, drawnCards, question, selectedSpread]);

  const handleSaveToJournal = () => {
    if (!synthesis || isSaved) return;
    const entry: SavedReading = {
      id: `read-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('it-IT', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      question: question.trim() || 'Consulto libero',
      spreadId: selectedSpread.id,
      spreadName: selectedSpread.name,
      cards: drawnCards.map((d) => ({
        cardId: d.card.id,
        positionTitle: d.position.shortLabel,
        isReversed: d.isReversed,
      })),
      summary: synthesis.narrative,
    };
    onSaveReading(entry);
    setIsSaved(true);
  };

  const handleExportPdf = async () => {
    if (!synthesis || pdfStatus === 'exporting') return;
    setPdfStatus('exporting');
    try {
      await exportReadingToPdf({
        spread: selectedSpread,
        question,
        drawnCards,
        synthesis,
      });
      setPdfStatus('done');
      window.setTimeout(() => setPdfStatus('idle'), 3500);
    } catch {
      setPdfStatus('error');
      window.setTimeout(() => setPdfStatus('idle'), 4000);
    }
  };

  const handleExportSavedReading = async (entry: SavedReading) => {
    const spread = SPREADS.find((s) => s.id === entry.spreadId) ?? SPREADS[0];
    const reconstructed: DrawnCard[] = entry.cards
      .map((item, idx) => {
        const card = CARD_BY_ID[item.cardId];
        const position = spread.positions[idx] ?? spread.positions[0];
        if (!card || !position) return null;
        return {
          card,
          position,
          isReversed: item.isReversed,
          isRevealed: true,
        };
      })
      .filter((x): x is DrawnCard => x !== null);

    if (reconstructed.length === 0) return;
    const savedSynthesis = buildSpreadSynthesis(reconstructed, entry.question, spread);
    await exportReadingToPdf({
      spread,
      question: entry.question,
      drawnCards: reconstructed,
      synthesis: savedSynthesis,
    });
  };

  const resetReading = () => {
    setPhase('setup');
    setDrawnCards([]);
    setPickedIndices([]);
    setIsSaved(false);
    setPdfStatus('idle');
  };

  const remainingToPick = selectedSpread.cardCount - pickedIndices.length;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Phase 1: Setup */}
      {phase === 'setup' && (
        <div className="space-y-12">
          {/* Editorial Hero Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs text-[#D4AF6A] tracking-wide font-medium">
                  Lettura dei Tarocchi · Scuola pratica di cartomanzia
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.08] tracking-tight text-[#F4F1EA]">
                  Interroga le carte e impara a leggere ogni simbolo
                </h1>
                <p className="text-base text-[#A8B0BE] leading-relaxed max-w-xl">
                  Ogni stesa ti accompagna passo dopo passo: prima estrai gli Arcani, poi scopri il significato nella sua posizione, i dettagli visivi da osservare e le regole tradizionali con cui le carte dialogano tra loro.
                </p>
              </div>

              {/* Question input & presets */}
              <div className="space-y-3 pt-2">
                <label
                  htmlFor="tarot-question"
                  className="block text-sm font-medium text-[#F4F1EA]"
                >
                  La tua domanda o intenzione <span className="text-[#A8B0BE] font-normal">(facoltativa)</span>
                </label>
                <input
                  id="tarot-question"
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Es. Cosa posso comprendere per orientare al meglio questo cambiamento?"
                  className="w-full rounded-lg bg-[#121721] border border-[#252E3F] px-4 py-3 text-sm text-[#F4F1EA] placeholder:text-[#6E7788] focus:border-[#D4AF6A] focus:outline-none transition-colors"
                />
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-[#8D96A6] mr-1">Spunti aperti:</span>
                  {SAMPLE_QUESTIONS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setQuestion(item.question)}
                      className="text-xs px-2.5 py-1.5 rounded-md bg-[#121721] border border-[#252E3F] text-[#C6CCD6] hover:text-[#F4F1EA] hover:border-[#D4AF6A]/60 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Deck Controls & Primary CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#1E2636]">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center p-1 rounded-lg bg-[#121721] border border-[#252E3F]">
                    <button
                      type="button"
                      onClick={() => setDeckMode('major')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        deckMode === 'major'
                          ? 'bg-[#1D2534] text-[#F4F1EA]'
                          : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
                      }`}
                    >
                      22 Arcani Maggiori
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeckMode('full')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        deckMode === 'full'
                          ? 'bg-[#1D2534] text-[#F4F1EA]'
                          : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
                      }`}
                    >
                      Mazzo completo (78)
                    </button>
                  </div>

                  <label className="inline-flex items-center gap-2.5 text-xs text-[#C6CCD6] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={allowReversed}
                      onChange={(e) => setAllowReversed(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#D4AF6A] cursor-pointer"
                    />
                    <span>Includi carte rovesciate</span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={startDrawing}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D4AF6A] text-[#0B0E14] font-semibold text-sm hover:bg-[#DFBE7D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Prepara il mazzo</span>
                </button>
              </div>
            </div>

            {/* Right Visual Anchor */}
            <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-[#252E3F] bg-[#121721] min-h-[280px] flex flex-col justify-end">
              {!heroImgFailed ? (
                <img
                  src={TAROT_ASSETS.heroTable}
                  alt="Tavolo di studio con Tarocchi antichi e quaderno di cartomanzia"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#171E2C] to-[#0E131D]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14]/92 via-[#0B0E14]/45 to-transparent" />
              <div className="relative z-10 p-6 space-y-2">
                <div className="text-xs text-[#D4AF6A] font-medium">
                  Stesa attiva · <span className="font-mono tabular-nums">{selectedSpread.cardCount}</span>{' '}
                  {selectedSpread.cardCount === 1 ? 'carta' : 'carte'} · {selectedSpread.difficulty}
                </div>
                <h2 className="font-serif text-2xl font-semibold text-[#F4F1EA]">
                  {selectedSpread.name}
                </h2>
                <p className="text-sm text-[#D1D6E0] leading-relaxed">
                  {selectedSpread.teachingNote}
                </p>
              </div>
            </div>
          </div>

          {/* Spread Selector Row */}
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#1E2636] pb-3">
              <h2 className="font-serif text-2xl font-semibold text-[#F4F1EA]">
                Scegli la disposizione delle carte
              </h2>
              {savedReadings.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowJournal((v) => !v)}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#D4AF6A] hover:underline whitespace-nowrap cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>
                    Diario delle letture (<span className="font-mono tabular-nums">{savedReadings.length}</span>)
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {SPREADS.map((spread) => {
                const isSelected = spread.id === selectedSpreadId;
                return (
                  <button
                    key={spread.id}
                    type="button"
                    onClick={() => setSelectedSpreadId(spread.id)}
                    className={`text-left p-5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#171E2B] border-[#D4AF6A]'
                        : 'bg-[#121721] border-[#232C3D] hover:border-[#3A475F]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#9CA5B4]">
                        <span className="font-mono tabular-nums">
                          {spread.cardCount} {spread.cardCount === 1 ? 'carta' : 'carte'}
                        </span>
                        <span>{spread.difficulty}</span>
                      </div>
                      <h3 className="font-serif text-xl font-semibold text-[#F4F1EA]">
                        {spread.name}
                      </h3>
                      <p className="text-xs text-[#A8B0BE] leading-relaxed">
                        {spread.subtitle}
                      </p>
                    </div>
                    <div className="text-xs text-[#8D96A6] pt-2 border-t border-[#202838] truncate">
                      {spread.positions.map((p) => p.shortLabel.split('·')[1]?.trim() ?? p.shortLabel).join(' · ')}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Saved Readings Journal Drawer */}
          {showJournal && savedReadings.length > 0 && (
            <div className="rounded-xl bg-[#121721] border border-[#252E3F] p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#202838] pb-3">
                <h3 className="font-serif text-2xl font-semibold text-[#F4F1EA]">
                  Diario delle tue letture
                </h3>
                <button
                  type="button"
                  onClick={() => setShowJournal(false)}
                  className="text-xs text-[#A8B0BE] hover:text-[#F4F1EA] cursor-pointer"
                >
                  Chiudi
                </button>
              </div>
              <div className="divide-y divide-[#202838]">
                {savedReadings.map((entry) => (
                  <div key={entry.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5 max-w-3xl">
                      <div className="text-xs text-[#9CA5B4]">
                        {entry.createdAt} · {entry.spreadName}
                      </div>
                      <div className="font-serif text-lg font-semibold text-[#F4F1EA]">
                        {entry.question}
                      </div>
                      <div className="text-xs text-[#D4AF6A]">
                        {entry.cards
                          .map((c) => {
                            const found = CARD_BY_ID[c.cardId];
                            return `${c.positionTitle}: ${found?.name ?? c.cardId}${
                              c.isReversed ? ' (Rovesciata)' : ''
                            }`;
                          })
                          .join(' · ')}
                      </div>
                      <p className="text-sm text-[#A8B0BE] leading-relaxed">{entry.summary}</p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleExportSavedReading(entry)}
                        aria-label="Esporta questa lettura in PDF"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF6A] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>Esporta PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReading(entry.id)}
                        aria-label="Elimina lettura dal diario"
                        className="inline-flex items-center gap-1.5 text-xs text-[#8D96A6] hover:text-[#E58A8A] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Elimina</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Phase 2: Interactive Draw from Shuffled Deck */}
      {phase === 'draw' && (
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1E2636] pb-6">
            <div className="space-y-2">
              <div className="text-xs text-[#D4AF6A] font-medium">
                {selectedSpread.name} ·{' '}
                <span className="font-mono tabular-nums">
                  {pickedIndices.length} / {selectedSpread.cardCount}
                </span>{' '}
                carte selezionate
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                Scegli {remainingToPick === 1 ? '1 carta' : `${remainingToPick} carte`} dal mazzo
              </h1>
              {question.trim() && (
                <p className="text-sm text-[#A8B0BE]">
                  Domanda in ascolto: «{question.trim()}»
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={reshuffleFan}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121721] border border-[#252E3F] text-xs font-medium text-[#F4F1EA] hover:border-[#D4AF6A]/60 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Mescola di nuovo</span>
              </button>
              <button
                type="button"
                onClick={handleAutoDraw}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF6A] text-[#0B0E14] text-xs font-semibold hover:bg-[#DFBE7D] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Estrai automaticamente</span>
              </button>
              <button
                type="button"
                onClick={resetReading}
                className="px-3 py-2 text-xs text-[#9CA5B4] hover:text-[#F4F1EA] transition-colors whitespace-nowrap cursor-pointer"
              >
                Cambia stesa
              </button>
            </div>
          </div>

          {/* Interactive Face-Down Deck Grid */}
          <div
            key={shuffleCounter}
            className="rounded-xl bg-[#111620] border border-[#202838] p-6 sm:p-8"
          >
            <p className="text-xs text-[#9CA5B4] mb-6">
              Fai un respiro calmo, concentra l’attenzione sulla domanda e clicca le carte che attirano il tuo sguardo.
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 sm:gap-5 justify-items-center">
              {fanDeck.map((card, idx) => {
                const pickOrder = pickedIndices.indexOf(idx);
                const isPicked = pickOrder !== -1;
                return (
                  <div key={`${card.id}-${idx}`} className="relative flex flex-col items-center gap-2">
                    <div className={isPicked ? 'opacity-35 pointer-events-none scale-95 transition-all' : 'transition-all'}>
                      <TarotCardFace
                        card={card}
                        isRevealed={false}
                        size="sm"
                        onClick={() => handlePickFromFan(idx)}
                      />
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[#8D96A6]">
                      {isPicked ? `Scelta ${pickOrder + 1}` : `Carta ${idx + 1}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Spread Slots Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {selectedSpread.positions.map((pos, idx) => {
              const filled = idx < pickedIndices.length;
              return (
                <div
                  key={pos.id}
                  className={`p-4 rounded-lg border transition-colors ${
                    filled
                      ? 'bg-[#171E2B] border-[#D4AF6A]/70'
                      : 'bg-[#121721] border-[#202838]'
                  }`}
                >
                  <div className="text-xs font-mono tabular-nums text-[#D4AF6A]">
                    {pos.shortLabel}
                  </div>
                  <div className="text-xs text-[#A8B0BE] mt-1">{pos.description}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Phase 3: Reading Table + Cartomancy Breakdown */}
      {phase === 'reading' && (
        <div className="space-y-10">
          {/* Top Reading Controls */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1E2636] pb-6">
            <div className="space-y-1.5">
              <div className="text-xs text-[#D4AF6A] font-medium">
                {selectedSpread.name} ·{' '}
                {deckMode === 'major' ? 'Arcani Maggiori' : 'Mazzo completo'}
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                {question.trim() || 'La tua stesa dei Tarocchi'}
              </h1>
              <p className="text-sm text-[#A8B0BE]">
                {allRevealed
                  ? 'Seleziona una carta sul tavolo per leggerne il significato, i simboli e il segreto di cartomanzia.'
                  : 'Clicca su ciascuna carta coperta per svelarla una alla volta e osservare la tua prima impressione visiva.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {!allRevealed && (
                <button
                  type="button"
                  onClick={handleRevealAll}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF6A] text-[#0B0E14] text-xs font-semibold hover:bg-[#DFBE7D] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Svela tutte le carte</span>
                </button>
              )}
              {allRevealed && (
                <>
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    disabled={pdfStatus === 'exporting'}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF6A] text-[#0B0E14] text-xs font-semibold hover:bg-[#DFBE7D] disabled:opacity-65 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>
                      {pdfStatus === 'exporting'
                        ? 'Creazione PDF...'
                        : pdfStatus === 'done'
                        ? 'PDF esportato'
                        : pdfStatus === 'error'
                        ? 'Riprova PDF'
                        : 'Esporta PDF'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveToJournal}
                    disabled={isSaved}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                      isSaved
                        ? 'bg-[#171E2B] border-[#D4AF6A]/60 text-[#D4AF6A] cursor-default'
                        : 'bg-[#121721] border-[#252E3F] text-[#F4F1EA] hover:border-[#D4AF6A] cursor-pointer'
                    }`}
                  >
                    {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                    <span>{isSaved ? 'Salvata nel diario' : 'Salva nel diario'}</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={resetReading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121721] border border-[#252E3F] text-xs font-medium text-[#C6CCD6] hover:text-[#F4F1EA] hover:border-[#3A475F] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Nuova lettura</span>
              </button>
            </div>
          </div>

          {/* Reading Table Canvas */}
          <div className="rounded-xl bg-[#111620] border border-[#222B3C] p-6 sm:p-10">
            <div
              className={`grid gap-8 justify-items-center items-start ${
                selectedSpread.layout === 'single'
                  ? 'grid-cols-1'
                  : selectedSpread.layout === 'triad'
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
              }`}
            >
              {drawnCards.map((drawn, idx) => {
                const isActive = idx === activeSlotIndex && drawn.isRevealed;
                return (
                  <div key={drawn.position.id} className="flex flex-col items-center gap-3 text-center">
                    <div className="text-xs font-mono tabular-nums text-[#D4AF6A]">
                      {drawn.position.shortLabel}
                    </div>
                    <TarotCardFace
                      card={drawn.card}
                      isReversed={drawn.isReversed}
                      isRevealed={drawn.isRevealed}
                      size={selectedSpread.layout === 'single' ? 'lg' : 'md'}
                      selected={isActive}
                      showOrientationTag={drawn.isRevealed}
                      onClick={() =>
                        drawn.isRevealed ? setActiveSlotIndex(idx) : handleRevealSlot(idx)
                      }
                    />
                    <div className="space-y-0.5 max-w-[180px]">
                      <div className="text-sm font-medium text-[#F4F1EA]">
                        {drawn.isRevealed ? drawn.card.name : 'Clicca per svelare'}
                      </div>
                      <div className="text-xs text-[#9CA5B4]">
                        {drawn.isRevealed
                          ? `${drawn.isReversed ? 'Rovesciata' : 'Dritta'} · ${drawn.card.element}`
                          : drawn.position.title}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Card Detailed Explanation & Cartomancy Teacher */}
          {anyRevealed && activeDrawn && activeDrawn.isRevealed && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Deep Card Meaning in Position */}
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-2 border-b border-[#1E2636] pb-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CA5B4]">
                    <span className="text-[#D4AF6A] font-medium">
                      {activeDrawn.position.title}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeDrawn.isReversed ? 'Rovesciata' : 'Dritta'}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {activeDrawn.card.arcana === 'maggiore' ? 'Arcano Maggiore' : 'Arcano Minore'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Elemento {activeDrawn.card.element}</span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                    {activeDrawn.card.roman} — {activeDrawn.card.name}
                  </h2>
                  <p className="text-sm text-[#A8B0BE] italic font-serif text-lg">
                    {activeDrawn.card.archetype}
                  </p>
                  <div className="text-xs text-[#C6CCD6] pt-1">
                    {(activeDrawn.isReversed
                      ? activeDrawn.card.keywordsReversed
                      : activeDrawn.card.keywordsUpright
                    ).join(' · ')}
                  </div>
                </div>

                {/* Contextual Interpretation */}
                <div className="space-y-3">
                  <h3 className="font-serif text-xl font-semibold text-[#F4F1EA]">
                    Significato in questa posizione
                  </h3>
                  <p className="text-[15px] text-[#D8DCE4] leading-[1.75]">
                    {getContextualCardReading(activeDrawn)}
                  </p>
                </div>

                {/* Life Areas Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-[#1E2636]">
                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-[#D4AF6A]">Amore e legami</div>
                    <p className="text-xs text-[#A8B0BE] leading-relaxed">{activeDrawn.card.love}</p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-[#D4AF6A]">Lavoro e progetti</div>
                    <p className="text-xs text-[#A8B0BE] leading-relaxed">{activeDrawn.card.work}</p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-[#D4AF6A]">Crescita interiore</div>
                    <p className="text-xs text-[#A8B0BE] leading-relaxed">
                      {activeDrawn.card.spirituality}
                    </p>
                  </div>
                </div>

                {/* Reflection Question */}
                <div className="pt-5 border-t border-[#1E2636] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-[#9CA5B4]">Domanda per la tua riflessione</div>
                    <p className="font-serif italic text-lg text-[#F4F1EA]">
                      «{activeDrawn.card.reflectionQuestion}»
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspectCardInGuide(activeDrawn.card.id)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121721] border border-[#252E3F] text-xs font-medium text-[#F4F1EA] hover:border-[#D4AF6A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#D4AF6A]" />
                    <span>Scheda completa nella Guida</span>
                  </button>
                </div>
              </div>

              {/* Right: Cartomancy Teacher Column */}
              <aside className="lg:col-span-5 rounded-xl bg-[#121721] border border-[#232C3D] p-6 space-y-6">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#D4AF6A]">
                    L’occhio del cartomante
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#F4F1EA]">
                    Cosa osservare nella carta
                  </h3>
                  <p className="text-xs text-[#9CA5B4] leading-relaxed">
                    I cartomanti non imparano i significati a memoria: leggono i dettagli dell’immagine e li collegano alla domanda.
                  </p>
                </div>

                <dl className="divide-y divide-[#202838]">
                  {activeDrawn.card.symbols.map((sym) => (
                    <div key={sym.title} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                      <dt className="text-sm font-medium text-[#F4F1EA]">{sym.title}</dt>
                      <dd className="text-xs text-[#A8B0BE] leading-relaxed">{sym.detail}</dd>
                    </div>
                  ))}
                </dl>

                <div className="pt-5 border-t border-[#202838] space-y-2">
                  <div className="text-xs font-medium text-[#D4AF6A]">
                    Segreto di cartomanzia
                  </div>
                  <p className="text-sm text-[#D8DCE4] leading-relaxed">
                    {activeDrawn.card.cartomancySecret}
                  </p>
                </div>
              </aside>
            </div>
          )}

          {/* Spread-Wide Synthesis & Elemental Analysis */}
          {synthesis && (
            <div className="rounded-xl bg-[#121721] border border-[#252E3F] p-6 sm:p-8 space-y-8">
              <div className="space-y-2 border-b border-[#202838] pb-5">
                <div className="text-xs font-medium text-[#D4AF6A]">
                  Sintesi complessiva della stesa
                </div>
                <h2 className="font-serif text-3xl font-semibold text-[#F4F1EA]">
                  Il dialogo tra le carte estratte
                </h2>
                <p className="text-[15px] text-[#D8DCE4] leading-[1.75] max-w-4xl pt-1">
                  {synthesis.narrative}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Elemental Balance */}
                <div className="lg:col-span-6 space-y-4">
                  <h3 className="font-serif text-xl font-semibold text-[#F4F1EA]">
                    Bilancio degli Elementi
                  </h3>
                  <div className="space-y-3">
                    {(['Fuoco', 'Acqua', 'Aria', 'Terra'] as TarotElement[]).map((el) => {
                      const count = synthesis.elementCounts[el];
                      const pct = Math.round((count / drawnCards.length) * 100);
                      return (
                        <div key={el} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#F4F1EA] font-medium">{el}</span>
                            <span className="font-mono tabular-nums text-[#9CA5B4]">
                              {count} / {drawnCards.length} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#1C2331] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${ELEMENT_BAR_COLOR[el]}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-[#A8B0BE] leading-relaxed pt-1">
                    {synthesis.elementalLesson}
                  </p>
                </div>

                {/* Architecture & Adjacent Elemental Dignities */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="space-y-2">
                    <h3 className="font-serif text-xl font-semibold text-[#F4F1EA]">
                      Architettura della stesa
                    </h3>
                    <p className="text-xs text-[#A8B0BE] leading-relaxed">
                      {synthesis.architectureLesson}
                    </p>
                  </div>

                  {synthesis.adjacentRelations.length > 0 && (
                    <div className="space-y-2.5 pt-4 border-t border-[#202838]">
                      <div className="text-xs font-medium text-[#D4AF6A]">
                        Dignità elementali tra carte vicine
                      </div>
                      <div className="divide-y divide-[#202838]">
                        {synthesis.adjacentRelations.map((rel, idx) => (
                          <div key={idx} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-medium text-[#F4F1EA]">
                                {rel.fromName} → {rel.toName}
                              </span>
                              <span className="text-[#D4AF6A]">{rel.dignity.label}</span>
                            </div>
                            <p className="text-xs text-[#9CA5B4] leading-relaxed">
                              {rel.dignity.summary}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
