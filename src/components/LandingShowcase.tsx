import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Compass, Download, FileText, ShieldCheck, Sparkles } from 'lucide-react';
import { TAROT_ASSETS } from '../data/assets';
import { CARD_BY_ID } from '../data/deck';

interface LandingShowcaseProps {
  onStartReading: () => void;
  onOpenGuide: (cardId?: string) => void;
  onOpenSecrets: () => void;
  onOpenPractice: () => void;
}

const FEATURED_PLATES = ['maj-01', 'maj-17', 'maj-18', 'maj-19'];

function resolveGitHubApkUrl(): { url: string | null; isGitHubPages: boolean } {
  if (typeof window === 'undefined') {
    return { url: null, isGitHubPages: false };
  }
  const host = window.location.hostname;
  if (host.endsWith('.github.io')) {
    const owner = host.replace('.github.io', '');
    const firstSegment = window.location.pathname.split('/').filter(Boolean)[0];
    const repo = firstSegment || `${owner}.github.io`;
    return {
      url: `https://github.com/${owner}/${repo}/releases/latest/download/Arcana-by-Ray-D.apk`,
      isGitHubPages: true,
    };
  }
  return { url: null, isGitHubPages: false };
}

function GothicOrnamentDivider() {
  return (
    <div className="flex items-center justify-center gap-4 my-2" aria-hidden="true">
      <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-[#C9A252]/70" />
      <svg viewBox="0 0 36 24" className="w-8 h-5 text-[#D4AF6A]" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M18 2 L24 12 L18 22 L12 12 Z" fill="currentColor" fillOpacity="0.18" />
        <path d="M4 12 L12 12 M24 12 L32 12" />
        <circle cx="18" cy="12" r="2.2" fill="currentColor" />
      </svg>
      <span className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-[#C9A252]/70" />
    </div>
  );
}

function MasonicPillarSvg({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      viewBox="0 0 80 340"
      className={`hidden xl:block w-16 h-[320px] text-[#C9A252]/35 shrink-0 select-none ${
        side === 'right' ? 'scale-x-[-1]' : ''
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      aria-hidden="true"
    >
      {/* Capital */}
      <path d="M12 24 H68 L60 40 H20 Z" fill="currentColor" fillOpacity="0.08" />
      <path d="M16 14 H64 V24 H16 Z" />
      <circle cx="40" cy="32" r="4" />
      {/* Shaft with fluting */}
      <rect x="22" y="40" width="36" height="252" />
      <line x1="31" y1="44" x2="31" y2="288" strokeOpacity="0.5" />
      <line x1="40" y1="44" x2="40" y2="288" strokeOpacity="0.5" />
      <line x1="49" y1="44" x2="49" y2="288" strokeOpacity="0.5" />
      {/* Subtle geometric compass & square medallion */}
      <g transform="translate(40, 154)">
        <polygon points="0,-24 18,12 -18,12" fill="#090B10" stroke="currentColor" strokeWidth="1.3" />
        <path d="M-14 4 L0 18 L14 4" strokeWidth="1.3" />
        <circle cx="0" cy="0" r="3" fill="currentColor" />
      </g>
      {/* Plinth Base */}
      <path d="M18 292 H62 L68 310 H12 Z" fill="currentColor" fillOpacity="0.08" />
      <rect x="10" y="310" width="60" height="16" />
    </svg>
  );
}

export const LandingShowcase: React.FC<LandingShowcaseProps> = ({
  onStartReading,
  onOpenGuide,
  onOpenSecrets,
  onOpenPractice,
}) => {
  const [showApkGuide, setShowApkGuide] = useState<boolean>(false);
  const apkTarget = useMemo(() => resolveGitHubApkUrl(), []);

  const handleDownloadClick = () => {
    if (apkTarget.url) {
      const link = document.createElement('a');
      link.href = apkTarget.url;
      link.download = 'Arcana-by-Ray-D.apk';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setShowApkGuide(true);
    } else {
      setShowApkGuide((v) => !v);
    }
  };

  return (
    <div className="relative overflow-hidden bg-[#090B10] text-[#F4F1EA]">
      {/* Subtle radial golden ambient sanctuary glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[920px] h-[540px] rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(212,175,106,0.34) 0%, rgba(158,120,51,0.10) 45%, transparent 75%)',
        }}
      />

      {/* HERO SANCTUARY */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-16 sm:pb-20">
        <div className="rounded-2xl border border-[#C9A252]/30 bg-gradient-to-b from-[#11151F]/95 via-[#0C1018]/95 to-[#090B10]/95 p-6 sm:p-10 lg:p-14 relative overflow-hidden">
          {/* Fine Gothic double inner frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-xl border border-[#C9A252]/18"
          />

          <div className="relative z-10 flex items-center justify-between gap-6">
            <MasonicPillarSvg side="left" />

            <div className="flex-1 flex flex-col items-center text-center max-w-2xl mx-auto space-y-6">
              {/* Celestial Astrolabe Ring + Uploaded Golden Arcana Emblem */}
              <div className="relative flex items-center justify-center">
                <svg
                  viewBox="0 0 240 240"
                  className="w-48 h-48 sm:w-56 sm:h-56 text-[#D4AF6A]/45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  aria-hidden="true"
                >
                  <circle cx="120" cy="120" r="114" strokeDasharray="3 5" />
                  <circle cx="120" cy="120" r="102" />
                  <polygon points="120,8 125,20 120,16 115,20" fill="currentColor" />
                  <polygon points="120,232 125,220 120,224 115,220" fill="currentColor" />
                  <polygon points="8,120 20,115 16,120 20,125" fill="currentColor" />
                  <polygon points="232,120 220,115 224,120 220,125" fill="currentColor" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <img
                    src={TAROT_ASSETS.appLogo}
                    alt="Emblema dorato Arcana by Ray D"
                    referrerPolicy="no-referrer"
                    className="w-36 h-36 sm:w-44 sm:h-44 rounded-full object-cover border-2 border-[#D4AF6A]/85 shadow-[0_0_45px_rgba(212,175,106,0.22)]"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs sm:text-sm tracking-[0.22em] text-[#D4AF6A] font-medium uppercase">
                  Arcana by Ray D · Ars Cartomantica
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] tracking-tight text-[#F6F1E3]">
                  Il Tempio dei 78 Arcani e dei Segreti della Cartomanzia
                </h1>
                <GothicOrnamentDivider />
                <p className="text-sm sm:text-base text-[#C4C9D4] leading-relaxed max-w-xl mx-auto">
                  Consulta le antiche lame, scopri l’architettura simbolica di ogni carta dritta o rovesciata, apprendi le dignità elementali e conserva ogni lettura in un elegante manoscritto PDF.
                </p>
              </div>

              {/* Primary Download + Launch CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleDownloadClick}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-gradient-to-b from-[#E4C37A] to-[#B99042] text-[#090B10] font-semibold text-sm hover:from-[#ECCE8A] hover:to-[#C69C4C] transition-all shadow-[0_6px_28px_rgba(212,175,106,0.28)] whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Scarica l’App Android (APK)</span>
                </button>

                <button
                  type="button"
                  onClick={onStartReading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#121722] border border-[#D4AF6A]/55 text-[#F4F1EA] font-medium text-sm hover:border-[#D4AF6A] hover:bg-[#171E2C] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Entra nel Tavolo di Lettura</span>
                  <ArrowRight className="w-4 h-4 text-[#D4AF6A]" />
                </button>
              </div>

              {/* Quiet unboxed metadata line */}
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#9BA3B4] pt-1">
                <span>78 Arcani completi</span>
                <span aria-hidden="true">·</span>
                <span>Esportazione PDF elegante</span>
                <span aria-hidden="true">·</span>
                <span>Versione Web HTML &amp; APK Android</span>
              </div>

              {/* Contextual APK Install Panel */}
              {showApkGuide && (
                <div className="w-full mt-2 rounded-xl bg-[#0D1119] border border-[#D4AF6A]/35 p-5 text-left space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-lg font-semibold text-[#E4C37A]">
                      {apkTarget.isGitHubPages
                        ? 'Download APK avviato da GitHub Releases'
                        : 'Come scaricare l’APK Android su GitHub'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowApkGuide(false)}
                      className="text-xs text-[#9BA3B4] hover:text-[#F4F1EA] cursor-pointer"
                    >
                      Chiudi
                    </button>
                  </div>
                  <p className="text-xs text-[#C4C9D4] leading-relaxed">
                    {apkTarget.isGitHubPages
                      ? 'Se il file non parte subito, verifica di aver eseguito almeno una volta il workflow «Compila APK Android» nella scheda Actions del repository GitHub: genererà automaticamente Arcana-by-Ray-D.apk nella Release.'
                      : 'Quando pubblichi questo progetto su GitHub, il workflow automatico compila Arcana-by-Ray-D.apk nella sezione Releases e questo pulsante avvierà il download diretto sul telefono Android.'}
                  </p>
                  <p className="text-xs text-[#9BA3B4] leading-relaxed">
                    L’app Android include la protezione nativa delle barre di sistema (barra batteria in alto e pulsanti di navigazione in basso) e il salvataggio diretto dei PDF nella cartella Download.
                  </p>
                </div>
              )}
            </div>

            <MasonicPillarSvg side="right" />
          </div>
        </div>
      </section>

      {/* THE FOUR PILLARS OF THE TEMPLE */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <p className="text-xs tracking-[0.18em] text-[#D4AF6A] uppercase font-medium">
            Architettura dell’Opera
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F6F1E3]">
            Quattro Pilastri per Padroneggiare i Tarocchi
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            type="button"
            onClick={onStartReading}
            className="group text-left rounded-xl bg-[#11151F] border border-[#2B3140] hover:border-[#D4AF6A]/70 p-6 transition-colors flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#D4AF6A]">
                <span>I</span>
                <Sparkles className="w-4 h-4 text-[#D4AF6A]/80" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#F6F1E3]">
                Tavolo delle Stese
              </h3>
              <p className="text-xs text-[#A8B0BE] leading-relaxed">
                Quattro stese tradizionali, estrazione dal mazzo, lettura dritta o rovesciata, analisi elementale e sintesi narrativa completa.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF6A] group-hover:underline">
              <span>Apri una stesa</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenGuide()}
            className="group text-left rounded-xl bg-[#11151F] border border-[#2B3140] hover:border-[#D4AF6A]/70 p-6 transition-colors flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#D4AF6A]">
                <span>II</span>
                <BookOpen className="w-4 h-4 text-[#D4AF6A]/80" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#F6F1E3]">
                Atlante dei 78 Arcani
              </h3>
              <p className="text-xs text-[#A8B0BE] leading-relaxed">
                Tutti i 22 Arcani Maggiori e i 56 Arcani Minori con anatomia simbolica, domini della vita e rotazione istantanea dritta/rovesciata.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF6A] group-hover:underline">
              <span>Esplora la Guida</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSecrets}
            className="group text-left rounded-xl bg-[#11151F] border border-[#2B3140] hover:border-[#D4AF6A]/70 p-6 transition-colors flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#D4AF6A]">
                <span>III</span>
                <Compass className="w-4 h-4 text-[#D4AF6A]/80" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#F6F1E3]">
                Segreti del Mestiere
              </h3>
              <p className="text-xs text-[#A8B0BE] leading-relaxed">
                Cinque laboratori interattivi su Settenari, Dignità Elementali, quattro chiavi delle carte rovesciate e dialogo fra lame.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF6A] group-hover:underline">
              <span>Studia i Segreti</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={onStartReading}
            className="group text-left rounded-xl bg-[#11151F] border border-[#2B3140] hover:border-[#D4AF6A]/70 p-6 transition-colors flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#D4AF6A]">
                <span>IV</span>
                <FileText className="w-4 h-4 text-[#D4AF6A]/80" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#F6F1E3]">
                Pergamena in PDF
              </h3>
              <p className="text-xs text-[#A8B0BE] leading-relaxed">
                Esporta ogni lettura in PDF A4 su Web e APK Android con impaginazione dorata, accenti perfetti e firma «Lettura App Arcana by Ray D».
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF6A] group-hover:underline">
              <span>Prova una lettura</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* ILLUMINATED PLATES GALLERY */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#222836] pb-4">
          <div className="space-y-1">
            <p className="text-xs tracking-[0.16em] text-[#D4AF6A] uppercase font-medium">
              Tavole Miniate
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#F6F1E3]">
              Incisioni d’Archivio degli Arcani Maggiori
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenPractice}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#D4AF6A] hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>Metti alla prova il tuo intuito nel Quiz</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURED_PLATES.map((id) => {
            const card = CARD_BY_ID[id];
            if (!card) return null;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onOpenGuide(card.id)}
                className="group text-left rounded-xl overflow-hidden bg-[#11151F] border border-[#2B3140] hover:border-[#D4AF6A] transition-colors cursor-pointer"
              >
                <div className="aspect-[3/4] relative overflow-hidden bg-[#0D1119]">
                  {card.imageUrl && (
                    <img
                      src={card.imageUrl}
                      alt={card.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090B10]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="font-mono tabular-nums text-[11px] text-[#D4AF6A]">
                      {card.roman} · {card.element}
                    </div>
                    <div className="font-serif text-xl font-semibold text-[#F6F1E3]">
                      {card.name}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* CEREMONIAL DOWNLOAD & COMPATIBILITY BAND */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="rounded-2xl border border-[#C9A252]/35 bg-[#11151F] p-7 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#D4AF6A]">
              <ShieldCheck className="w-4 h-4" />
              <span>Progettata per Android (APK) e Web HTML</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F6F1E3]">
              Porta Arcana by Ray D sempre con te
            </h2>
            <p className="text-sm text-[#A8B0BE] leading-relaxed">
              Interfaccia calibrata per rispettare la barra di stato e batteria in alto e i pulsanti di navigazione in basso su ogni smartphone Android, con esportazione PDF integrata e diario personale offline.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full lg:w-auto">
            <button
              type="button"
              onClick={handleDownloadClick}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D4AF6A] text-[#090B10] font-semibold text-sm hover:bg-[#E4C37A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Scarica APK Android</span>
            </button>
            <button
              type="button"
              onClick={onStartReading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0B0E14] border border-[#2C3446] text-[#F4F1EA] text-sm font-medium hover:border-[#D4AF6A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Usa la versione Web</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
