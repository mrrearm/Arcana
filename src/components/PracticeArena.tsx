import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw, RotateCw, X } from 'lucide-react';
import { FULL_DECK } from '../data/deck';
import { MAJOR_ARCANA } from '../data/majorArcana';
import { TarotCard } from '../types/tarot';
import { TarotCardFace } from './TarotCardFace';

interface PracticeArenaProps {
  studiedIds: string[];
  onMarkStudied: (cardId: string) => void;
  onInspectCardInGuide: (cardId: string) => void;
}

interface QuizQuestion {
  card: TarotCard;
  isReversed: boolean;
  prompt: string;
  options: { id: string; text: string; isCorrect: boolean }[];
}

function pickRandom<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function createQuizQuestion(pool: TarotCard[]): QuizQuestion {
  const [target, ...distractors] = pickRandom(pool, 4);
  const isReversed = Math.random() < 0.3;

  const correctKeywords = (isReversed ? target.keywordsReversed : target.keywordsUpright)
    .slice(0, 3)
    .join(' · ');

  const rawOptions = [
    { id: target.id, text: correctKeywords, isCorrect: true },
    ...distractors.map((d) => ({
      id: d.id,
      text: (isReversed ? d.keywordsReversed : d.keywordsUpright).slice(0, 3).join(' · '),
      isCorrect: false,
    })),
  ];

  const shuffledOptions = pickRandom(rawOptions, rawOptions.length);

  return {
    card: target,
    isReversed,
    prompt: isReversed
      ? `Questa carta appare rovesciata in una lettura. Quali parole chiave ne rispecchiano il significato?`
      : `Osserva questo Arcano dritto. Quali parole chiave ne esprimono l’essenza tradizionale?`,
    options: shuffledOptions,
  };
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  studiedIds,
  onMarkStudied,
  onInspectCardInGuide,
}) => {
  const [mode, setMode] = useState<'quiz' | 'flashcards'>('quiz');
  const [scope, setScope] = useState<'major' | 'full'>('major');

  const pool = useMemo(
    () => (scope === 'major' ? MAJOR_ARCANA : FULL_DECK),
    [scope]
  );

  // Quiz state
  const [quiz, setQuiz] = useState<QuizQuestion>(() => createQuizQuestion(MAJOR_ARCANA));
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [score, setScore] = useState<{ correct: number; total: number }>({
    correct: 0,
    total: 0,
  });

  // Flashcard state
  const [flashIndex, setFlashIndex] = useState<number>(0);
  const [flashFlipped, setFlashFlipped] = useState<boolean>(false);

  const handleScopeChange = (nextScope: 'major' | 'full') => {
    setScope(nextScope);
    const nextPool = nextScope === 'major' ? MAJOR_ARCANA : FULL_DECK;
    setQuiz(createQuizQuestion(nextPool));
    setSelectedOptionId(null);
    setFlashIndex(0);
    setFlashFlipped(false);
  };

  const handleAnswer = (optionId: string, isCorrect: boolean) => {
    if (selectedOptionId !== null) return;
    setSelectedOptionId(optionId);
    setScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
    if (isCorrect) {
      onMarkStudied(quiz.card.id);
    }
  };

  const handleNextQuestion = () => {
    setQuiz(createQuizQuestion(pool));
    setSelectedOptionId(null);
  };

  const currentFlashCard = pool[flashIndex % pool.length];

  const handleFlashAdvance = (markAsKnown: boolean) => {
    if (markAsKnown) {
      onMarkStudied(currentFlashCard.id);
    }
    setFlashFlipped(false);
    setFlashIndex((i) => (i + 1) % pool.length);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header & Mode Switch */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#1E2636] pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-[#D4AF6A]">
            Palestra di Cartomanzia
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#F4F1EA]">
            Allena l’intuito e la memoria simbolica
          </h1>
          <p className="text-sm text-[#A8B0BE] leading-relaxed">
            Metti alla prova la tua conoscenza degli Arcani dritti e rovesciati con il quiz guidato oppure ripassa rapidamente con le flashcard interattive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#121721] border border-[#232C3D]">
            <button
              type="button"
              onClick={() => setMode('quiz')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'quiz'
                  ? 'bg-[#D4AF6A] text-[#0B0E14] font-semibold'
                  : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
              }`}
            >
              Quiz di lettura
            </button>
            <button
              type="button"
              onClick={() => setMode('flashcards')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'flashcards'
                  ? 'bg-[#D4AF6A] text-[#0B0E14] font-semibold'
                  : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
              }`}
            >
              Flashcard
            </button>
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-[#121721] border border-[#232C3D]">
            <button
              type="button"
              onClick={() => handleScopeChange('major')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                scope === 'major'
                  ? 'bg-[#1D2534] text-[#F4F1EA]'
                  : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
              }`}
            >
              22 Maggiori
            </button>
            <button
              type="button"
              onClick={() => handleScopeChange('full')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                scope === 'full'
                  ? 'bg-[#1D2534] text-[#F4F1EA]'
                  : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
              }`}
            >
              Tutti (78)
            </button>
          </div>
        </div>
      </div>

      {/* MODE 1: QUIZ */}
      {mode === 'quiz' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Card Showcase */}
          <div className="lg:col-span-5 rounded-xl bg-[#121721] border border-[#232C3D] p-6 sm:p-8 flex flex-col items-center gap-4 text-center">
            <div className="flex items-center justify-between w-full text-xs text-[#9CA5B4]">
              <span>
                Orientamento:{' '}
                <strong className="text-[#F4F1EA] font-medium">
                  {quiz.isReversed ? 'Rovesciata' : 'Dritta'}
                </strong>
              </span>
              <span className="font-mono tabular-nums text-[#D4AF6A]">
                {score.correct} / {score.total} corrette
              </span>
            </div>

            <div className="py-2">
              <TarotCardFace
                card={quiz.card}
                isReversed={quiz.isReversed}
                isRevealed={true}
                size="lg"
                showOrientationTag={true}
              />
            </div>

            <div className="space-y-1">
              <div className="font-serif text-2xl font-semibold text-[#F4F1EA]">
                {quiz.card.roman} — {quiz.card.name}
              </div>
              <div className="text-xs text-[#9CA5B4]">
                Elemento {quiz.card.element} · {quiz.card.archetype}
              </div>
            </div>
          </div>

          {/* Options & Feedback */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
                {quiz.prompt}
              </h2>
              <p className="text-xs text-[#9CA5B4]">
                Osserva i simboli e l’elemento della carta prima di scegliere.
              </p>
            </div>

            <div className="space-y-3">
              {quiz.options.map((opt) => {
                const chosen = selectedOptionId === opt.id;
                const answered = selectedOptionId !== null;
                let borderStyle = 'bg-[#121721] border-[#232C3D] hover:border-[#3A475F]';
                if (answered && opt.isCorrect) {
                  borderStyle = 'bg-[#13221C] border-[#4CA87B]';
                } else if (answered && chosen && !opt.isCorrect) {
                  borderStyle = 'bg-[#261618] border-[#C96B6B]';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={answered}
                    onClick={() => handleAnswer(opt.id, opt.isCorrect)}
                    className={`w-full text-left px-5 py-4 rounded-xl border transition-colors flex items-center justify-between gap-4 ${borderStyle} ${
                      answered ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span className="text-sm text-[#F4F1EA]">{opt.text}</span>
                    {answered && opt.isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#7AD3A5] shrink-0">
                        <Check className="w-4 h-4" />
                        <span>Corretta</span>
                      </span>
                    )}
                    {answered && chosen && !opt.isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#E59292] shrink-0">
                        <X className="w-4 h-4" />
                        <span>Errata</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOptionId !== null && (
              <div className="rounded-xl bg-[#121721] border border-[#252E3F] p-6 space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-[#D4AF6A]">
                    Spiegazione e Segreto di Cartomanzia
                  </div>
                  <p className="text-sm text-[#D8DCE4] leading-relaxed">
                    {quiz.isReversed ? quiz.card.meaningReversed : quiz.card.meaningUpright}
                  </p>
                  <p className="text-xs text-[#A8B0BE] leading-relaxed pt-1">
                    {quiz.card.cartomancySecret}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#202838]">
                  <button
                    type="button"
                    onClick={() => onInspectCardInGuide(quiz.card.id)}
                    className="text-xs text-[#D4AF6A] hover:underline cursor-pointer"
                  >
                    Approfondisci {quiz.card.name} nella Guida
                  </button>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4AF6A] text-[#0B0E14] text-xs font-semibold hover:bg-[#DFBE7D] transition-colors cursor-pointer"
                  >
                    <span>Prossima carta</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 2: FLASHCARDS */}
      {mode === 'flashcards' && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between text-xs text-[#9CA5B4]">
            <span>
              Carta{' '}
              <span className="font-mono tabular-nums text-[#F4F1EA]">
                {(flashIndex % pool.length) + 1} / {pool.length}
              </span>
            </span>
            <span>
              {studiedIds.includes(currentFlashCard.id)
                ? 'Già segnata come studiata'
                : 'In fase di studio'}
            </span>
          </div>

          <div className="rounded-xl bg-[#121721] border border-[#252E3F] p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5 flex flex-col items-center gap-3">
              <TarotCardFace
                card={currentFlashCard}
                isRevealed={true}
                size="lg"
                onClick={() => setFlashFlipped((v) => !v)}
              />
              <button
                type="button"
                onClick={() => setFlashFlipped((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs text-[#D4AF6A] hover:underline cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{flashFlipped ? 'Nascondi risposta' : 'Mostra significati'}</span>
              </button>
            </div>

            <div className="md:col-span-7 space-y-5">
              <div className="space-y-1">
                <div className="text-xs text-[#D4AF6A] font-medium">
                  {currentFlashCard.arcana === 'maggiore' ? 'Arcano Maggiore' : 'Arcano Minore'} ·
                  Elemento {currentFlashCard.element}
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                  {currentFlashCard.roman} — {currentFlashCard.name}
                </h2>
              </div>

              {!flashFlipped ? (
                <div className="space-y-4 pt-2">
                  <p className="text-sm text-[#A8B0BE] leading-relaxed">
                    Prova a richiamare mentalmente l’archetipo, le parole chiave da dritta e l’energia quando esce rovesciata, poi rivela la scheda per verificare.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFlashFlipped(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4AF6A] text-[#0B0E14] text-xs font-semibold hover:bg-[#DFBE7D] transition-colors cursor-pointer"
                  >
                    <span>Rivela significato</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-[#D4AF6A]">Dritta</div>
                    <p className="text-xs text-[#F4F1EA]">
                      {currentFlashCard.keywordsUpright.join(' · ')}
                    </p>
                    <p className="text-sm text-[#C6CCD6] leading-relaxed">
                      {currentFlashCard.meaningUpright}
                    </p>
                  </div>

                  <div className="space-y-1 pt-3 border-t border-[#202838]">
                    <div className="text-xs font-medium text-[#9CA5B4]">Rovesciata</div>
                    <p className="text-xs text-[#C6CCD6]">
                      {currentFlashCard.keywordsReversed.join(' · ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#202838]">
                    <button
                      type="button"
                      onClick={() => handleFlashAdvance(false)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#18202E] border border-[#2B3548] text-xs font-medium text-[#F4F1EA] hover:border-[#3E4C66] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Da ripassare</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFlashAdvance(true)}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#D4AF6A] text-[#0B0E14] text-xs font-semibold hover:bg-[#DFBE7D] transition-colors cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>La conosco</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
