import { MAJOR_ARCANA } from './majorArcana';
import { MINOR_ARCANA } from './minorArcana';
import {
  DrawnCard,
  ElementalDignityInfo,
  SpreadDefinition,
  SpreadPosition,
  TarotCard,
  TarotElement,
} from '../types/tarot';

export const FULL_DECK: TarotCard[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];

export const CARD_BY_ID: Record<string, TarotCard> = Object.fromEntries(
  FULL_DECK.map((card) => [card.id, card])
);

export const SPREADS: SpreadDefinition[] = [
  {
    id: 'carta-del-giorno',
    name: 'Carta del Giorno',
    subtitle: 'Una sola lama per cogliere il tema centrale e allenare l’osservazione simbolica.',
    cardCount: 1,
    difficulty: 'Principiante',
    layout: 'single',
    teachingNote:
      'Estrarre una carta al giorno è il metodo migliore per imparare i Tarocchi: osserva l’immagine al mattino e verifica la sera come il simbolo si è manifestato.',
    positions: [
      {
        id: 'giorno-1',
        index: 0,
        title: 'Energia e Lezione del Giorno',
        shortLabel: '01 · Oggi',
        description: 'Il tema chiave da riconoscere e coltivare oggi.',
        readingPrompt: 'Come energia dominante del momento',
        role: 'present',
      },
    ],
  },
  {
    id: 'passato-presente-futuro',
    name: 'Passato, Presente, Futuro',
    subtitle: 'La stesa classica a tre carte per leggere il filo temporale di una situazione.',
    cardCount: 3,
    difficulty: 'Principiante',
    layout: 'triad',
    teachingNote:
      'In questa triade osserva come la prima carta prepara la seconda e quale trasformazione conduce alla terza: la cartomanzia legge sempre il movimento, non fotografie isolate.',
    positions: [
      {
        id: 'ppf-1',
        index: 0,
        title: 'Passato · Le Radici',
        shortLabel: '01 · Passato',
        description: 'Esperienze e cause che hanno portato alla situazione attuale.',
        readingPrompt: 'Nelle radici passate della vicenda',
        role: 'past',
      },
      {
        id: 'ppf-2',
        index: 1,
        title: 'Presente · Il Cuore',
        shortLabel: '02 · Presente',
        description: 'Ciò che è vivo e determinante esattamente in questo momento.',
        readingPrompt: 'Nel cuore del presente',
        role: 'present',
      },
      {
        id: 'ppf-3',
        index: 2,
        title: 'Futuro · La Tendenza',
        shortLabel: '03 · Futuro',
        description: 'L’evoluzione più probabile se prosegui lungo la rotta attuale.',
        readingPrompt: 'Come tendenza futura',
        role: 'future',
      },
    ],
  },
  {
    id: 'mente-cuore-azione',
    name: 'Mente, Cuore, Azione',
    subtitle: 'Tre prospettive interiori per sciogliere un dubbio e prendere una decisione coerente.',
    cardCount: 3,
    difficulty: 'Intermedio',
    layout: 'triad',
    teachingNote:
      'Quando Mente e Cuore mostrano elementi opposti (per esempio Spade e Coppe), la terza carta rivela il gesto concreto capace di riconciliarli.',
    positions: [
      {
        id: 'mca-1',
        index: 0,
        title: 'Mente · Ciò che Pensi',
        shortLabel: '01 · Mente',
        description: 'Credenze, ragionamenti e convinzioni con cui stai inquadrando il tema.',
        readingPrompt: 'Sul piano dei pensieri e delle valutazioni',
        role: 'mind',
      },
      {
        id: 'mca-2',
        index: 1,
        title: 'Cuore · Ciò che Senti',
        shortLabel: '02 · Cuore',
        description: 'Il desiderio autentico o l’emozione profonda che muove il tuo animo.',
        readingPrompt: 'Nel territorio del sentire profondo',
        role: 'heart',
      },
      {
        id: 'mca-3',
        index: 2,
        title: 'Azione · Il Passo Utile',
        shortLabel: '03 · Azione',
        description: 'Il gesto concreto e saggio che armonizza testa e sentimento.',
        readingPrompt: 'Come azione concreta da intraprendere',
        role: 'action',
      },
    ],
  },
  {
    id: 'croce-semplice',
    name: 'La Croce Semplice',
    subtitle: 'Cinque carte secondo la scuola italiana e marsigliese per una visione completa.',
    cardCount: 5,
    difficulty: 'Approfondito',
    layout: 'cross',
    teachingNote:
      'Nella Croce Semplice le carte 1 e 2 formano l’asse orizzontale del confronto, la 3 e la 4 quello verticale tra radice e guida, mentre la 5 sintetizza l’esito.',
    positions: [
      {
        id: 'cr-1',
        index: 0,
        title: 'Situazione Attuale',
        shortLabel: '01 · Situazione',
        description: 'Il punto di partenza e ciò che gioca a tuo favore.',
        readingPrompt: 'Nel punto di partenza della questione',
        role: 'present',
      },
      {
        id: 'cr-2',
        index: 1,
        title: 'Sfida o Ostacolo',
        shortLabel: '02 · Sfida',
        description: 'La resistenza esterna o interiore con cui confrontarti.',
        readingPrompt: 'Come sfida da attraversare',
        role: 'challenge',
      },
      {
        id: 'cr-3',
        index: 2,
        title: 'Radice Profonda',
        shortLabel: '03 · Radice',
        description: 'La motivazione nascosta o il fondamento che sostiene la vicenda.',
        readingPrompt: 'Alla radice profonda del tema',
        role: 'root',
      },
      {
        id: 'cr-4',
        index: 3,
        title: 'Consiglio delle Carte',
        shortLabel: '04 · Consiglio',
        description: 'L’atteggiamento più saggio per orientare gli eventi.',
        readingPrompt: 'Come consiglio diretto dei Tarocchi',
        role: 'advice',
      },
      {
        id: 'cr-5',
        index: 4,
        title: 'Esito e Sintesi',
        shortLabel: '05 · Esito',
        description: 'Il risultato verso cui converge la stesa integrando le lezioni precedenti.',
        readingPrompt: 'Nella sintesi finale della stesa',
        role: 'outcome',
      },
    ],
  },
];

export const SAMPLE_QUESTIONS: { label: string; question: string }[] = [
  {
    label: 'Amore e relazioni',
    question: 'Quale dinamica posso comprendere per nutrire con sincerità la mia vita affettiva?',
  },
  {
    label: 'Lavoro e vocazione',
    question: 'Quale direzione professionale merita oggi la mia energia e quali risorse ho già a disposizione?',
  },
  {
    label: 'Scelta importante',
    question: 'Cosa devo osservare con maggiore chiarezza prima di compiere questa decisione?',
  },
  {
    label: 'Crescita interiore',
    question: 'Quale lezione di vita mi sta accompagnando in questa fase del mio cammino?',
  },
];

export function getElementalDignity(a: TarotElement, b: TarotElement): ElementalDignityInfo {
  if (a === b) {
    return {
      relation: 'amiche',
      label: 'Risonanza pura',
      summary: `Due carte di ${a} si rafforzano a vicenda e concentrano molta energia sullo stesso piano.`,
      readingAdvice:
        'Attenzione agli eccessi: la qualità dell’elemento è molto presente e chiede di essere espressa con misura.',
    };
  }

  const pair = new Set<TarotElement>([a, b]);
  if (
    (pair.has('Fuoco') && pair.has('Aria')) ||
    (pair.has('Acqua') && pair.has('Terra'))
  ) {
    return {
      relation: 'amiche',
      label: 'Elementi amici',
      summary:
        pair.has('Fuoco')
          ? 'L’Aria alimenta il Fuoco: idee chiare e slancio vitale si potenziano reciprocamente.'
          : 'L’Acqua nutre la Terra: sensibilità emotiva e concretezza pratica generano frutti stabili.',
      readingAdvice:
        'Le due carte collaborano fluidamente: una sostiene e accelera il messaggio dell’altra.',
    };
  }

  if (
    (pair.has('Fuoco') && pair.has('Acqua')) ||
    (pair.has('Aria') && pair.has('Terra'))
  ) {
    return {
      relation: 'opposte',
      label: 'Tensione creativa',
      summary:
        pair.has('Fuoco')
          ? 'Fuoco e Acqua si moderano a vicenda: slancio passionale e sensibilità interiore chiedono equilibrio.'
          : 'Aria e Terra seguono ritmi diversi: velocità mentale e prudenza materiale vanno integrate.',
      readingAdvice:
        'Non è un segno negativo: indica il punto esatto in cui un compromesso intelligente sblocca la situazione.',
    };
  }

  return {
    relation: 'neutre',
    label: 'Elementi complementari',
    summary: `${a} e ${b} agiscono su piani distinti senza ostacolarsi, offrendo due angolazioni parallele.`,
    readingAdvice:
      'Leggi ciascuna carta con chiarezza autonoma: insieme ampliano lo sguardo senza annullarsi.',
  };
}

export function getContextualCardReading(drawn: DrawnCard): string {
  const { card, position, isReversed } = drawn;
  const coreMeaning = isReversed ? card.meaningReversed : card.meaningUpright;
  const orientationNote = isReversed
    ? `Essendo apparsa rovesciata, l’energia di ${card.name} lavora in modo più interiorizzato, chiede attenzione a un blocco sottile o segnala un ritmo più lento.`
    : `Apparendo dritta, ${card.name} esprime con trasparenza la sua forza di ${card.element.toLowerCase()}.`;

  const roleLead: Record<SpreadPosition['role'], string> = {
    past: `In posizione di radice passata, ${card.name} mostra il terreno da cui nasce la domanda attuale.`,
    present: `Nel presente, ${card.name} fotografa il tema vivo che merita ora la tua massima presenza.`,
    future: `Guardando alla tendenza futura, ${card.name} delinea ciò che maturerà se manterrai la direzione attuale.`,
    challenge: `Come sfida della stesa, ${card.name} non è un muro invalicabile ma la prova precisa che affina la tua maturità.`,
    root: `Alla radice profonda, ${card.name} rivela il bisogno silenzioso che orienta le tue scelte anche quando non te ne accorgi.`,
    advice: `Come consiglio diretto del mazzo, ${card.name} ti invita ad adottare il suo archetipo (${card.archetype}) come bussola pratica.`,
    outcome: `Nell’esito della Croce, ${card.name} raccoglie i fili dell’intera stesa mostrando il punto di sintesi più probabile.`,
    mind: `Sul piano mentale, ${card.name} riflette il modo in cui stai ragionando e le lenti con cui valuti la situazione.`,
    heart: `Nel cuore della stesa, ${card.name} dà voce a ciò che desideri o temi davvero a livello emotivo.`,
    action: `Come passo concreto, ${card.name} traduce intuizione e pensiero in un gesto chiaro da compiere.`,
  };

  return `${roleLead[position.role]} ${coreMeaning} ${orientationNote}`;
}

export interface SpreadSynthesis {
  elementCounts: Record<TarotElement, number>;
  dominantElement: TarotElement;
  missingElements: TarotElement[];
  majorCount: number;
  minorCount: number;
  reversedCount: number;
  architectureLesson: string;
  elementalLesson: string;
  narrative: string;
  adjacentRelations: {
    fromName: string;
    toName: string;
    dignity: ElementalDignityInfo;
  }[];
}

export function buildSpreadSynthesis(
  drawnCards: DrawnCard[],
  question: string,
  spread: SpreadDefinition
): SpreadSynthesis {
  const elementCounts: Record<TarotElement, number> = {
    Fuoco: 0,
    Acqua: 0,
    Aria: 0,
    Terra: 0,
  };

  let majorCount = 0;
  let minorCount = 0;
  let reversedCount = 0;

  for (const item of drawnCards) {
    elementCounts[item.card.element] += 1;
    if (item.card.arcana === 'maggiore') majorCount += 1;
    else minorCount += 1;
    if (item.isReversed) reversedCount += 1;
  }

  const orderedElements = (Object.entries(elementCounts) as [TarotElement, number][]).sort(
    (a, b) => b[1] - a[1]
  );
  const dominantElement = orderedElements[0][0];
  const missingElements = orderedElements.filter(([, count]) => count === 0).map(([el]) => el);

  const elementMeaning: Record<TarotElement, string> = {
    Fuoco: 'slancio vitale, iniziativa creativa e desiderio di agire con coraggio',
    Acqua: 'profondità emotiva, ascolto del cuore, relazioni e intuizione',
    Aria: 'chiarezza mentale, decisioni consapevoli, dialogo e discernimento',
    Terra: 'concretezza, stabilità materiale, pazienza e risultati tangibili',
  };

  const missingTip: Record<TarotElement, string> = {
    Fuoco: 'manca Fuoco: potrebbe servire una scintilla di iniziativa più audace',
    Acqua: 'manca Acqua: ricorda di includere l’ascolto emotivo oltre ai fatti',
    Aria: 'manca Aria: fermati un istante per fare analisi oggettiva prima di scegliere',
    Terra: 'manca Terra: traduci subito le intuizioni in un piccolo passo concreto',
  };

  const elementalLesson =
    drawnCards.length === 1
      ? `La carta estratta appartiene all’elemento ${dominantElement}, ponendo l’accento su ${elementMeaning[dominantElement]}.`
      : `L’elemento predominante è ${dominantElement} (${elementCounts[dominantElement]} su ${drawnCards.length}), che orienta la stesa verso ${elementMeaning[dominantElement]}.${
          missingElements.length > 0 && missingElements.length <= 2
            ? ` Nota di cartomanzia: ${missingTip[missingElements[0]]}.`
            : ''
        }`;

  let architectureLesson: string;
  if (majorCount === drawnCards.length && drawnCards.length > 1) {
    architectureLesson =
      'Presenza esclusiva di Arcani Maggiori: la domanda tocca snodi profondi di crescita personale e scelte che segnano una stagione importante.';
  } else if (majorCount > minorCount) {
    architectureLesson = `Prevalgono gli Arcani Maggiori (${majorCount} su ${drawnCards.length}): il tema in gioco ha peso archetipico e supera la semplice routine quotidiana.`;
  } else if (minorCount > 0 && majorCount === 0) {
    architectureLesson =
      'Tutti Arcani Minori: la situazione è fortemente nelle tue mani quotidiane e può essere orientata con scelte pratiche immediate.';
  } else {
    architectureLesson = `Equilibrio tra Arcani Maggiori (${majorCount}) e Minori (${minorCount}): i grandi temi di vita si intrecciano direttamente con gesti concreti di ogni giorno.`;
  }

  if (reversedCount > 0) {
    architectureLesson += ` Sono presenti ${reversedCount} ${
      reversedCount === 1 ? 'carta rovesciata' : 'carte rovesciate'
    }, segnale di energie che lavorano ancora in profondità o chiedono di sciogliere una resistenza prima di manifestarsi.`;
  }

  const adjacentRelations: SpreadSynthesis['adjacentRelations'] = [];
  for (let i = 0; i < drawnCards.length - 1; i++) {
    adjacentRelations.push({
      fromName: drawnCards[i].card.name,
      toName: drawnCards[i + 1].card.name,
      dignity: getElementalDignity(drawnCards[i].card.element, drawnCards[i + 1].card.element),
    });
  }

  const first = drawnCards[0];
  const last = drawnCards[drawnCards.length - 1];
  const questionPrefix = question.trim()
    ? `In risposta alla tua domanda («${question.trim()}»), `
    : `In questa stesa (${spread.name}), `;

  let narrative: string;
  if (drawnCards.length === 1) {
    narrative = `${questionPrefix}${first.card.name}${
      first.isReversed ? ' (rovesciata)' : ''
    } ti invita a concentrarti su ${(first.isReversed
      ? first.card.keywordsReversed
      : first.card.keywordsUpright
    )
      .slice(0, 2)
      .join(' e ')
      .toLowerCase()}. Osserva nel corso della giornata dove emerge l’archetipo de «${
      first.card.archetype
    }» e tieni viva la sua domanda guida: ${first.card.reflectionQuestion}`;
  } else {
    const middle = drawnCards[Math.floor(drawnCards.length / 2)];
    narrative = `${questionPrefix}il percorso si apre con ${first.card.name}${
      first.isReversed ? ' rovesciata' : ''
    } (${(first.isReversed ? first.card.keywordsReversed : first.card.keywordsUpright)[0].toLowerCase()}), attraversa il nodo centrale rappresentato da ${
      middle.card.name
    }${middle.isReversed ? ' rovesciata' : ''} e converge verso ${last.card.name}${
      last.isReversed ? ' rovesciata' : ''
    }. Il filo rosso che lega le carte è l’invito a integrare ${elementMeaning[dominantElement]}, trasformando la consapevolezza di oggi in una scelta libera e coerente.`;
  }

  return {
    elementCounts,
    dominantElement,
    missingElements,
    majorCount,
    minorCount,
    reversedCount,
    architectureLesson,
    elementalLesson,
    narrative,
    adjacentRelations,
  };
}
