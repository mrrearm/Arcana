import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CARD_BY_ID, getElementalDignity } from '../data/deck';
import { MAJOR_ARCANA } from '../data/majorArcana';
import { TarotElement } from '../types/tarot';
import { TarotCardFace } from './TarotCardFace';

interface CartomancySecretsProps {
  onOpenCardInGuide: (cardId: string) => void;
  onUseQuestionInReading: (question: string) => void;
}

type ChapterId = 'struttura' | 'elementi' | 'rovesciate' | 'domanda' | 'dialogo';

const CHAPTERS: { id: ChapterId; index: string; title: string }[] = [
  { id: 'struttura', index: '01', title: 'Struttura del mazzo' },
  { id: 'elementi', index: '02', title: 'Dignità elementali' },
  { id: 'rovesciate', index: '03', title: 'Carte rovesciate' },
  { id: 'domanda', index: '04', title: 'L’arte della domanda' },
  { id: 'dialogo', index: '05', title: 'Dialogo tra carte' },
];

const REVERSED_LENSES: {
  id: string;
  title: string;
  principle: string;
  examples: Record<string, string>;
}[] = [
  {
    id: 'interiorizzata',
    title: 'Energia interiorizzata',
    principle:
      'La qualità della carta non scompare: invece di manifestarsi all’esterno, sta lavorando silenziosamente dentro il consultante.',
    examples: {
      'maj-01': 'Il talento del Bagatto è in fase di preparazione privata: stai affinando i tuoi strumenti prima di mostrarli.',
      'maj-19': 'La gioia del Sole brilla in modo discreto e intimo, senza bisogno di applausi esterni.',
      'maj-11': 'La Forza agisce come coraggio silenzioso nel reggere una prova interiore che pochi conoscono.',
    },
  },
  {
    id: 'bloccata',
    title: 'Energia bloccata o resistente',
    principle:
      'Qualcosa — spesso una paura o un’abitudine — impedisce all’archetipo di fluire liberamente. La carta segnala il nodo esatto da sciogliere.',
    examples: {
      'maj-01': 'Hai tutte le capacità sul tavolo, ma l’insicurezza ti fa rimandare il primo gesto concreto.',
      'maj-19': 'Un velo di autocritica ti impedisce di riconoscere i risultati che hai già raggiunto.',
      'maj-11': 'Stai trattenendo la tua vitalità per timore di disturbare o perdere il controllo.',
    },
  },
  {
    id: 'ritardo',
    title: 'Ritardo o maturazione lenta',
    principle:
      'L’evento annunciato dalla carta è ancora vero, ma richiede un passaggio intermedio o tempi più distesi rispetto alle aspettative.',
    examples: {
      'maj-01': 'Il progetto partirà bene, ma serve ancora definire un dettaglio pratico prima del lancio.',
      'maj-19': 'La chiarezza arriverà, ma dopo aver lasciato diradare le ultime incertezze di questa settimana.',
      'maj-11': 'La padronanza della situazione si costruisce un giorno alla volta, senza forzare i tempi.',
    },
  },
  {
    id: 'eccesso',
    title: 'Eccesso o sbilanciamento',
    principle:
      'A volte la carta rovesciata non è «poca» energia, ma troppa energia espressa senza misura.',
    examples: {
      'maj-01': 'Troppa abilità verbale rischia di sconfinare nell’artificio: torna alla semplicità sincera.',
      'maj-19': 'Attenzione all’orgoglio o al voler apparire sempre solari negando la stanchezza reale.',
      'maj-11': 'Ostinazione eccessiva: ricorda che la vera forza sa anche posare le armi e riposare.',
    },
  },
];

const QUESTION_TRANSFORMS = [
  {
    weak: '«Tornerà da me entro quest’anno?»',
    whyWeak: 'È una domanda chiusa sì/no che consegna tutto il potere al destino e riduce il consultante a spettatore.',
    strong: '«Quale dinamica posso comprendere oggi per vivere questa relazione con maggiore verità e serenità?»',
    whyStrong: 'Apre il dialogo simbolico, illumina ciò che dipende da te e permette alle carte di offrire un consiglio utile.',
  },
  {
    weak: '«Farò la scelta sbagliata se cambio lavoro?»',
    whyWeak: 'Contiene paura di errore assoluto: le carte rispondono meglio quando esplorano scenari e risorse.',
    strong: '«Quali opportunità e quali sfide incontrerò se scelgo di percorrere questa nuova strada lavorativa?»',
    whyStrong: 'Permette di confrontare chiaramente risorse, ostacoli e preparazione richiesta prima di decidere.',
  },
  {
    weak: '«Perché mi succedono sempre le stesse cose?»',
    whyWeak: 'Formula vittimistica che rischia di girare in tondo senza indicare una via d’uscita.',
    strong: '«Quale schema ricorrente è pronto per essere riconosciuto e trasformato in questa fase della mia vita?»',
    whyStrong: 'Sposta lo sguardo dalla colpa alla consapevolezza, valorizzando il ruolo trasformativo dei Tarocchi.',
  },
  {
    weak: '«Questa persona mi sta dicendo la verità?»',
    whyWeak: 'Indagare la mente di terzi senza contesto alimenta sospetti e letture proiettive.',
    strong: '«A cosa devo prestare attenzione per custodire chiarezza e confini sani in questo rapporto?»',
    whyStrong: 'Riporta il focus sull’osservazione lucida e sulla responsabilità personale del consultante.',
  },
];

const PAIR_STUDIES = [
  {
    id: 'torre-stella',
    firstId: 'maj-16',
    secondId: 'maj-17',
    title: 'La Torre + La Stella',
    headline: 'La rottura che restituisce il cielo aperto',
    lesson:
      'Se La Torre esce da sola può spaventare; ma seguita dalla Stella racconta una storia limpidissima: ciò che crolla era solo il soffitto che impediva di vedere le stelle. È la coppia classica della liberazione guaritrice.',
  },
  {
    id: 'papessa-eremita',
    firstId: 'maj-02',
    secondId: 'maj-09',
    title: 'La Papessa + L’Eremita',
    headline: 'Il doppio invito al silenzio fertile',
    lesson:
      'Due Arcani lenti e contemplativi vicini segnalano un consiglio inequivocabile: non avere fretta di agire. La risposta matura nello studio, nell’ascolto interiore e nella pazienza riservata.',
  },
  {
    id: 'bagatto-carro',
    firstId: 'maj-01',
    secondId: 'maj-07',
    title: 'Il Bagatto + Il Carro',
    headline: 'Dall’idea sul tavolo al trionfo in movimento',
    lesson:
      'Il Bagatto prepara gli strumenti (I) e Il Carro li mette subito su strada (VII). Insieme indicano che il tempo della preparazione è compiuto: agendo ora con decisione, i risultati arrivano rapidamente.',
  },
  {
    id: 'luna-sole',
    firstId: 'maj-18',
    secondId: 'maj-19',
    title: 'La Luna + Il Sole',
    headline: 'Il passaggio dall’incertezza alla piena chiarezza',
    lesson:
      'Osserva l’ordine! Da La Luna a Il Sole significa che una nebbia emotiva o un dubbio antico sta per dissolversi alla luce del giorno. In ordine inverso inviterebbe invece a verificare se dietro un entusiasmo apparente si nasconde un timore non detto.',
  },
];

const NUMEROLOGY_SUMMARY: { num: string; theme: string; note: string }[] = [
  { num: '1 · Assi', theme: 'Seme puro', note: 'Potenziale nuovo, inizio incontaminato dell’elemento.' },
  { num: '2', theme: 'Polarità e scelta', note: 'Incontro, equilibrio tra due forze o bivio.' },
  { num: '3', theme: 'Prima fioritura', note: 'Sintesi creativa, espansione e primi frutti visibili.' },
  { num: '4', theme: 'Struttura', note: 'Stabilità, ordine, riposo o radici protette.' },
  { num: '5', theme: 'Crisi evolutiva', note: 'Attrito o prova che rompe la staticità e fa crescere.' },
  { num: '6', theme: 'Armonia ritrovata', note: 'Equilibrio, riconoscimento, scambio e passaggio calmo.' },
  { num: '7', theme: 'Verifica e strategia', note: 'Valutazione interiore, difesa, discernimento e pazienza.' },
  { num: '8', theme: 'Movimento e maestria', note: 'Accelerazione, pratica assidua o uscita da un blocco.' },
  { num: '9', theme: 'Maturazione individuale', note: 'Culmine personale prima della chiusura del ciclo.' },
  { num: '10', theme: 'Compimento del ciclo', note: 'Pienezza o limite massimo che prepara un nuovo inizio.' },
];

export const CartomancySecrets: React.FC<CartomancySecretsProps> = ({
  onOpenCardInGuide,
  onUseQuestionInReading,
}) => {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('struttura');
  const [septenary, setSeptenary] = useState<1 | 2 | 3>(1);

  // Lab 2: Elemental Dignities
  const [elemA, setElemA] = useState<TarotElement>('Fuoco');
  const [elemB, setElemB] = useState<TarotElement>('Aria');
  const dignity = getElementalDignity(elemA, elemB);

  // Lab 3: Reversed cards
  const [reversedCardId, setReversedCardId] = useState<string>('maj-01');
  const [reversedLensId, setReversedLensId] = useState<string>('interiorizzata');
  const activeLens =
    REVERSED_LENSES.find((l) => l.id === reversedLensId) ?? REVERSED_LENSES[0];

  // Lab 4: Questions
  const [questionIndex, setQuestionIndex] = useState<number>(0);

  // Lab 5: Pairs
  const [pairId, setPairId] = useState<string>(PAIR_STUDIES[0].id);
  const activePair = PAIR_STUDIES.find((p) => p.id === pairId) ?? PAIR_STUDIES[0];

  const septenaryCards = MAJOR_ARCANA.filter((c) => c.septenary === septenary);

  const septenaryMeta: Record<1 | 2 | 3, { title: string; subtitle: string; desc: string }> = {
    1: {
      title: 'Primo Settenario (0 – VII)',
      subtitle: 'La costruzione dell’Io nel mondo',
      desc: 'Dal passo libero del Matto fino al trionfo del Carro: il consultante impara a conoscere i propri strumenti, le figure guida, il desiderio e la direzione esteriore.',
    },
    2: {
      title: 'Secondo Settenario (VIII – XIIII)',
      subtitle: 'Il viaggio nell’interiorità',
      desc: 'Dalla Giustizia alla Temperanza: il focus si sposta dalle conquiste esterne alla verità profonda, al silenzio, all’accettazione dei cicli e alla trasformazione.',
    },
    3: {
      title: 'Terzo Settenario (XV – XXI)',
      subtitle: 'Risveglio e compimento cosmico',
      desc: 'Dal Diavolo fino al Mondo: si affrontano le ombre, crollano le false torri, si attraversa la notte lunare e si giunge alla piena integrazione luminosa.',
    },
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="space-y-2 border-b border-[#1E2636] pb-6 max-w-3xl">
        <p className="text-xs font-medium text-[#D4AF6A]">
          Scuola di Cartomanzia · Cinque laboratori pratici
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#F4F1EA]">
          I segreti per leggere davvero i Tarocchi
        </h1>
        <p className="text-sm text-[#A8B0BE] leading-relaxed">
          Imparare la cartomanzia non significa memorizzare settantotto definizioni rigide, ma comprendere la grammatica visiva ed elementale con cui le carte si parlano. Sperimenta i cinque principi chiave.
        </p>
      </div>

      {/* Chapter Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1E2636] pb-4">
        {CHAPTERS.map((chap) => {
          const active = chap.id === activeChapter;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => setActiveChapter(chap.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#D4AF6A] text-[#0B0E14] font-semibold'
                  : 'bg-[#121721] border border-[#232C3D] text-[#C6CCD6] hover:text-[#F4F1EA] hover:border-[#3A475F]'
              }`}
            >
              <span className="font-mono tabular-nums opacity-80">{chap.index}.</span>
              <span>{chap.title}</span>
            </button>
          );
        })}
      </div>

      {/* CHAPTER 1: Struttura del Mazzo */}
      {activeChapter === 'struttura' && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-2">
                <h2 className="font-serif text-3xl font-semibold text-[#F4F1EA]">
                  Il Viaggio del Matto nei tre Settenari
                </h2>
                <p className="text-sm text-[#A8B0BE] leading-relaxed">
                  I 22 Arcani Maggiori non sono casuali: formano una scala evolutiva in tre tappe da sette carte ciascuna. Seleziona un settenario per esplorarne gli archetipi.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#121721] border border-[#232C3D] w-fit">
                {([1, 2, 3] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSeptenary(s)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      septenary === s
                        ? 'bg-[#1D2534] text-[#D4AF6A]'
                        : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
                    }`}
                  >
                    Settenario {s}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-[#121721] border border-[#232C3D] p-6 space-y-5">
                <div className="space-y-1">
                  <div className="text-xs text-[#D4AF6A] font-medium">
                    {septenaryMeta[septenary].title}
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#F4F1EA]">
                    {septenaryMeta[septenary].subtitle}
                  </h3>
                  <p className="text-sm text-[#A8B0BE] leading-relaxed">
                    {septenaryMeta[septenary].desc}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {septenaryCards.map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => onOpenCardInGuide(card.id)}
                      className="text-left p-3 rounded-lg bg-[#0E121B] border border-[#202838] hover:border-[#D4AF6A] transition-colors cursor-pointer space-y-1"
                    >
                      <div className="font-mono tabular-nums text-[11px] text-[#D4AF6A]">
                        {card.roman}
                      </div>
                      <div className="font-serif text-base font-semibold text-[#F4F1EA] leading-tight">
                        {card.name}
                      </div>
                      <div className="text-[11px] text-[#9CA5B4] truncate">
                        {card.keywordsUpright[0]}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Numerology 1-10 Cheat Sheet */}
            <div className="lg:col-span-5 rounded-xl bg-[#121721] border border-[#232C3D] p-6 space-y-4">
              <div className="space-y-1">
                <div className="text-xs text-[#D4AF6A] font-medium">
                  Il trucco per i 40 Arcani Minori numerati
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#F4F1EA]">
                  Numero + Seme = Significato
                </h3>
                <p className="text-xs text-[#A8B0BE] leading-relaxed">
                  Unendo il valore numerico (1–10) all’elemento del seme puoi dedurre il significato di ogni carta minore senza impararla a memoria.
                </p>
              </div>
              <div className="divide-y divide-[#1F2737]">
                {NUMEROLOGY_SUMMARY.map((row) => (
                  <div key={row.num} className="py-2.5 flex items-baseline gap-3">
                    <span className="font-mono tabular-nums text-xs text-[#D4AF6A] w-16 shrink-0">
                      {row.num}
                    </span>
                    <div className="text-xs leading-relaxed">
                      <span className="font-medium text-[#F4F1EA]">{row.theme}: </span>
                      <span className="text-[#A8B0BE]">{row.note}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 2: Dignità Elementali */}
      {activeChapter === 'elementi' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-serif text-3xl font-semibold text-[#F4F1EA]">
              Laboratorio delle Dignità Elementali
            </h2>
            <p className="text-sm text-[#A8B0BE] leading-relaxed">
              Uno dei segreti più efficaci della cartomanzia classica: prima ancora delle definizioni, osserva gli elementi di due carte vicine. Fuoco e Aria si accendono a vicenda; Acqua e Terra si nutrono; Fuoco e Acqua creano tensione da bilanciare.
            </p>

            <div className="rounded-xl bg-[#121721] border border-[#232C3D] p-5 space-y-5">
              <div className="space-y-2">
                <div className="text-xs font-medium text-[#C6CCD6]">Elemento della prima carta</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Fuoco', 'Acqua', 'Aria', 'Terra'] as TarotElement[]).map((el) => (
                    <button
                      key={el}
                      type="button"
                      onClick={() => setElemA(el)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        elemA === el
                          ? 'bg-[#D4AF6A] text-[#0B0E14] font-semibold'
                          : 'bg-[#0E121B] border border-[#232C3D] text-[#C6CCD6] hover:border-[#D4AF6A]/60'
                      }`}
                    >
                      {el}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[#C6CCD6]">Elemento della carta accanto</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Fuoco', 'Acqua', 'Aria', 'Terra'] as TarotElement[]).map((el) => (
                    <button
                      key={el}
                      type="button"
                      onClick={() => setElemB(el)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        elemB === el
                          ? 'bg-[#D4AF6A] text-[#0B0E14] font-semibold'
                          : 'bg-[#0E121B] border border-[#232C3D] text-[#C6CCD6] hover:border-[#D4AF6A]/60'
                      }`}
                    >
                      {el}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl bg-[#121721] border border-[#252E3F] p-6 sm:p-8 space-y-6">
            <div className="space-y-2 border-b border-[#202838] pb-5">
              <div className="text-xs font-medium text-[#D4AF6A]">
                {elemA} + {elemB} · {dignity.label}
              </div>
              <h3 className="font-serif text-3xl font-semibold text-[#F4F1EA]">
                {dignity.label}
              </h3>
              <p className="text-[15px] text-[#D8DCE4] leading-relaxed">{dignity.summary}</p>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[#D4AF6A]">Come leggere questa coppia in stesa</div>
              <p className="text-sm text-[#A8B0BE] leading-relaxed">{dignity.readingAdvice}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#202838] text-xs">
              <div>
                <div className="font-medium text-[#F4F1EA]">Fuoco · Bastoni</div>
                <div className="text-[#9CA5B4] mt-0.5">Volontà, coraggio, azione</div>
              </div>
              <div>
                <div className="font-medium text-[#F4F1EA]">Acqua · Coppe</div>
                <div className="text-[#9CA5B4] mt-0.5">Cuore, legami, intuizione</div>
              </div>
              <div>
                <div className="font-medium text-[#F4F1EA]">Aria · Spade</div>
                <div className="text-[#9CA5B4] mt-0.5">Mente, parola, verità</div>
              </div>
              <div>
                <div className="font-medium text-[#F4F1EA]">Terra · Denari</div>
                <div className="text-[#9CA5B4] mt-0.5">Materia, lavoro, corpo</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 3: Leggere le Carte Rovesciate */}
      {activeChapter === 'rovesciate' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col items-center gap-5 rounded-xl bg-[#121721] border border-[#232C3D] p-6">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0E121B] border border-[#202838]">
              {[
                { id: 'maj-01', label: 'Il Bagatto' },
                { id: 'maj-19', label: 'Il Sole' },
                { id: 'maj-11', label: 'La Forza' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setReversedCardId(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    reversedCardId === opt.id
                      ? 'bg-[#1D2534] text-[#F4F1EA]'
                      : 'text-[#9CA5B4] hover:text-[#F4F1EA]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <TarotCardFace
              card={CARD_BY_ID[reversedCardId]}
              isReversed={true}
              isRevealed={true}
              size="md"
              showOrientationTag={true}
              onClick={() => onOpenCardInGuide(reversedCardId)}
            />

            <p className="text-xs text-[#9CA5B4] text-center max-w-xs">
              Una carta rovesciata non è mai «cattiva»: segnala come sta scorrendo l’energia dell’Arcano.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <h2 className="font-serif text-3xl font-semibold text-[#F4F1EA]">
                Le quattro chiavi per le carte rovesciate
              </h2>
              <p className="text-sm text-[#A8B0BE] leading-relaxed">
                Scegli una delle quattro chiavi usate dai cartomanti professionisti per vedere come cambia la lettura di <span className="text-[#F4F1EA] font-medium">{CARD_BY_ID[reversedCardId].name}</span> rovesciata.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {REVERSED_LENSES.map((lens) => {
                const active = lens.id === reversedLensId;
                return (
                  <button
                    key={lens.id}
                    type="button"
                    onClick={() => setReversedLensId(lens.id)}
                    className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                      active
                        ? 'bg-[#171F2E] border-[#D4AF6A]'
                        : 'bg-[#121721] border-[#232C3D] hover:border-[#3A475F]'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#F4F1EA]">{lens.title}</div>
                    <p className="text-xs text-[#9CA5B4] leading-relaxed">{lens.principle}</p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-[#121721] border border-[#252E3F] p-6 space-y-2">
              <div className="text-xs font-medium text-[#D4AF6A]">
                Applicazione pratica su {CARD_BY_ID[reversedCardId].name} · {activeLens.title}
              </div>
              <p className="text-[15px] text-[#F4F1EA] leading-relaxed">
                {activeLens.examples[reversedCardId]}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 4: L'Arte della Domanda */}
      {activeChapter === 'domanda' && (
        <div className="space-y-6">
          <div className="space-y-2 max-w-3xl">
            <h2 className="font-serif text-3xl font-semibold text-[#F4F1EA]">
              Una buona domanda è già metà della lettura
            </h2>
            <p className="text-sm text-[#A8B0BE] leading-relaxed">
              I Tarocchi non funzionano come una moneta testa-o-croce: danno il meglio quando chiedi «come», «cosa posso comprendere» o «quale risorsa attivare». Seleziona un esempio per vedere la trasformazione.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-2">
              {QUESTION_TRANSFORMS.map((item, idx) => (
                <button
                  key={item.weak}
                  type="button"
                  onClick={() => setQuestionIndex(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    questionIndex === idx
                      ? 'bg-[#171F2E] border-[#D4AF6A]'
                      : 'bg-[#121721] border-[#232C3D] hover:border-[#3A475F]'
                  }`}
                >
                  <div className="text-xs font-mono tabular-nums text-[#9CA5B4]">
                    Esempio 0{idx + 1}
                  </div>
                  <div className="text-sm text-[#F4F1EA] mt-1">{item.weak}</div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 rounded-xl bg-[#121721] border border-[#252E3F] p-6 sm:p-8 space-y-6">
              <div className="space-y-2 border-b border-[#202838] pb-5">
                <div className="text-xs font-medium text-[#D98B8B]">
                  Domanda chiusa · Limita la lettura
                </div>
                <p className="font-serif text-2xl text-[#C6CCD6]">
                  {QUESTION_TRANSFORMS[questionIndex].weak}
                </p>
                <p className="text-xs text-[#9CA5B4] leading-relaxed">
                  {QUESTION_TRANSFORMS[questionIndex].whyWeak}
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-[#D4AF6A]">
                  Domanda aperta · Libera la saggezza delle carte
                </div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
                  {QUESTION_TRANSFORMS[questionIndex].strong}
                </p>
                <p className="text-sm text-[#A8B0BE] leading-relaxed">
                  {QUESTION_TRANSFORMS[questionIndex].whyStrong}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onUseQuestionInReading(
                      QUESTION_TRANSFORMS[questionIndex].strong.replace(/[«»]/g, '')
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4AF6A] text-[#0B0E14] text-xs font-semibold hover:bg-[#DFBE7D] transition-colors cursor-pointer"
                >
                  <span>Prova questa domanda nella Lettura</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CHAPTER 5: Dialogo tra Carte */}
      {activeChapter === 'dialogo' && (
        <div className="space-y-6">
          <div className="space-y-2 max-w-3xl">
            <h2 className="font-serif text-3xl font-semibold text-[#F4F1EA]">
              Leggere due carte come una sola frase
            </h2>
            <p className="text-sm text-[#A8B0BE] leading-relaxed">
              Il salto da principiante a cartomante avviene quando smetti di leggere le carte come elenco e inizi a leggerle come un racconto continuo. Osserva quattro coppie celebri.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {PAIR_STUDIES.map((pair) => (
              <button
                key={pair.id}
                type="button"
                onClick={() => setPairId(pair.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  pairId === pair.id
                    ? 'bg-[#1D2534] border border-[#D4AF6A] text-[#F4F1EA]'
                    : 'bg-[#121721] border border-[#232C3D] text-[#A8B0BE] hover:text-[#F4F1EA]'
                }`}
              >
                {pair.title}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-[#121721] border border-[#252E3F] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex items-center justify-center gap-4 sm:gap-6">
              <TarotCardFace
                card={CARD_BY_ID[activePair.firstId]}
                isRevealed={true}
                size="md"
                onClick={() => onOpenCardInGuide(activePair.firstId)}
              />
              <ArrowRight className="w-5 h-5 text-[#D4AF6A] shrink-0" />
              <TarotCardFace
                card={CARD_BY_ID[activePair.secondId]}
                isRevealed={true}
                size="md"
                onClick={() => onOpenCardInGuide(activePair.secondId)}
              />
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-medium text-[#D4AF6A]">{activePair.title}</div>
              <h3 className="font-serif text-3xl font-semibold text-[#F4F1EA]">
                {activePair.headline}
              </h3>
              <p className="text-[15px] text-[#D8DCE4] leading-[1.75]">{activePair.lesson}</p>
              <div className="text-xs text-[#9CA5B4] pt-2 border-t border-[#202838]">
                Clicca una delle due carte per aprirne la scheda simbolica nella Guida.
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
