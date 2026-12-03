/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LandingShowcase } from './components/LandingShowcase';
import { ReadingStudio } from './components/ReadingStudio';
import { ArcanaGuide } from './components/ArcanaGuide';
import { CartomancySecrets } from './components/CartomancySecrets';
import { PracticeArena } from './components/PracticeArena';
import { TAROT_ASSETS } from './data/assets';
import { SavedReading } from './types/tarot';

type AppTab = 'presentazione' | 'lettura' | 'guida' | 'segreti' | 'allenamento';

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'presentazione', label: 'Presentazione' },
  { id: 'lettura', label: 'Lettura' },
  { id: 'guida', label: 'Guida' },
  { id: 'segreti', label: 'Segreti' },
  { id: 'allenamento', label: 'Allenamento' },
];

const STORAGE_STUDIED_KEY = 'arcana_studied_cards_v1';
const STORAGE_JOURNAL_KEY = 'arcana_saved_readings_v1';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('presentazione');
  const [selectedGuideCardId, setSelectedGuideCardId] = useState<string>('maj-01');
  const [readingSessionKey, setReadingSessionKey] = useState<number>(0);
  const [prefilledQuestion, setPrefilledQuestion] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [studiedIds, setStudiedIds] = useState<string[]>(() =>
    loadStorage<string[]>(STORAGE_STUDIED_KEY, ['maj-00', 'maj-01'])
  );

  const [savedReadings, setSavedReadings] = useState<SavedReading[]>(() =>
    loadStorage<SavedReading[]>(STORAGE_JOURNAL_KEY, [])
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STUDIED_KEY, JSON.stringify(studiedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [studiedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_JOURNAL_KEY, JSON.stringify(savedReadings));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedReadings]);

  const navigateToTab = (tab: AppTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartFreshReading = () => {
    setPrefilledQuestion('');
    setReadingSessionKey((k) => k + 1);
    navigateToTab('lettura');
  };

  const handleUseQuestionInReading = (question: string) => {
    setPrefilledQuestion(question);
    setReadingSessionKey((k) => k + 1);
    navigateToTab('lettura');
  };

  const handleInspectCardInGuide = (cardId?: string) => {
    if (cardId) {
      setSelectedGuideCardId(cardId);
    }
    navigateToTab('guida');
  };

  const handleToggleStudied = (cardId: string) => {
    setStudiedIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const handleMarkStudied = (cardId: string) => {
    setStudiedIds((prev) => (prev.includes(cardId) ? prev : [...prev, cardId]));
  };

  const handleSaveReading = (reading: SavedReading) => {
    setSavedReadings((prev) => [reading, ...prev]);
  };

  const handleDeleteReading = (id: string) => {
    setSavedReadings((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0E14] text-[#F4F1EA] safe-x">
      {/* Strict 3-Zone Top Bar with Android/iOS Safe-Area Top Clearance */}
      <header className="sticky top-0 z-40 bg-[#0B0E14]/94 backdrop-blur-md border-b border-[#1E2636] safe-top">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Lockup */}
          <button
            type="button"
            onClick={() => navigateToTab('presentazione')}
            className="inline-flex items-center gap-2.5 font-serif text-2xl font-semibold tracking-wide text-[#F4F1EA] hover:text-[#D4AF6A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src={TAROT_ASSETS.appLogo}
              alt="Logo Arcana"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover shrink-0 border border-[#D4AF6A]/55"
            />
            <span>Arcana</span>
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Navigazione principale"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToTab(item.id)}
                  className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#F4F1EA] border-[#D4AF6A]'
                      : 'text-[#A8B0BE] border-transparent hover:text-[#F4F1EA] hover:border-[#3A475F]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA + mobile drawer trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleStartFreshReading}
              className="px-4 py-2 rounded-lg bg-[#D4AF6A] text-[#0B0E14] text-xs font-semibold hover:bg-[#DFBE7D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Nuova Lettura
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Chiudi menu' : 'Apri menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg text-[#C6CCD6] hover:text-[#F4F1EA] hover:bg-[#161C28] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigazione mobile"
            className="md:hidden border-t border-[#1E2636] bg-[#0E121A] px-4 py-3 flex flex-col gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToTab(item.id)}
                  className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#171F2E] text-[#D4AF6A]'
                      : 'text-[#C6CCD6] hover:bg-[#141A26] hover:text-[#F4F1EA]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1">
        {activeTab === 'presentazione' && (
          <LandingShowcase
            onStartReading={handleStartFreshReading}
            onOpenGuide={handleInspectCardInGuide}
            onOpenSecrets={() => navigateToTab('segreti')}
            onOpenPractice={() => navigateToTab('allenamento')}
          />
        )}

        {activeTab === 'lettura' && (
          <ReadingStudio
            key={readingSessionKey}
            prefilledQuestion={prefilledQuestion}
            onInspectCardInGuide={handleInspectCardInGuide}
            savedReadings={savedReadings}
            onSaveReading={handleSaveReading}
            onDeleteReading={handleDeleteReading}
          />
        )}

        {activeTab === 'guida' && (
          <ArcanaGuide
            selectedCardId={selectedGuideCardId}
            onSelectCard={setSelectedGuideCardId}
            studiedIds={studiedIds}
            onToggleStudied={handleToggleStudied}
          />
        )}

        {activeTab === 'segreti' && (
          <CartomancySecrets
            onOpenCardInGuide={handleInspectCardInGuide}
            onUseQuestionInReading={handleUseQuestionInReading}
          />
        )}

        {activeTab === 'allenamento' && (
          <PracticeArena
            studiedIds={studiedIds}
            onMarkStudied={handleMarkStudied}
            onInspectCardInGuide={handleInspectCardInGuide}
          />
        )}
      </main>

      {/* Quiet Editorial Footer with Android/iOS Safe-Area Bottom Clearance */}
      <footer className="border-t border-[#1C2332] mt-16 safe-bottom">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8D96A6]">
          <div className="flex items-center gap-3">
            <img
              src={TAROT_ASSETS.appLogo}
              alt="Logo Arcana"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#D4AF6A]/45"
            />
            <div className="space-y-0.5">
              <div className="font-serif text-base text-[#F4F1EA]">Arcana by Ray D</div>
              <p>
                Atlante simbolico dei 78 Tarocchi e laboratorio didattico di cartomanzia.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToTab(item.id)}
                className="hover:text-[#F4F1EA] transition-colors whitespace-nowrap cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
