import { jsPDF } from 'jspdf';
import { TAROT_ASSETS } from '../data/assets';
import { SpreadSynthesis, getContextualCardReading } from '../data/deck';
import { DrawnCard, SpreadDefinition, TarotElement } from '../types/tarot';

declare global {
  interface Window {
    ArcanaNativePdf?: {
      savePdf: (base64Data: string, fileName: string) => boolean;
    };
  }
}

export interface ExportPdfParams {
  spread: SpreadDefinition;
  question: string;
  drawnCards: DrawnCard[];
  synthesis: SpreadSynthesis;
}

const PAGE_W = 1654; // A4 @ 200 DPI
const PAGE_H = 2339;
const MARGIN_X = 148;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_SAFE_Y = 165;
const BOTTOM_SAFE_Y = PAGE_H - 185;

const SERIF = '"Cormorant Garamond", Georgia, "Times New Roman", serif';
const SANS = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

const COLOR_PAPER = '#FAF5EA';
const COLOR_INK = '#1B1712';
const COLOR_MUTED = '#544B3F';
const COLOR_GOLD = '#9E7833';
const COLOR_GOLD_LIGHT = '#D5BC84';
const COLOR_PANEL = '#F3EBDC';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Handle an exceptionally long single word gracefully
      if (ctx.measureText(word).width > maxWidth) {
        let slice = '';
        for (const ch of word) {
          if (ctx.measureText(slice + ch).width > maxWidth && slice) {
            lines.push(slice);
            slice = ch;
          } else {
            slice += ch;
          }
        }
        current = slice;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawPageFrame(ctx: CanvasRenderingContext2D, pageNumber: number) {
  // Parchment background
  ctx.fillStyle = COLOR_PAPER;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Outer gilded border
  ctx.strokeStyle = COLOR_GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, PAGE_W - 112, PAGE_H - 112);

  // Inner thin hairline border
  ctx.strokeStyle = COLOR_GOLD_LIGHT;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, 72, PAGE_W - 144, PAGE_H - 144);

  // Subtle corner diamond ornaments
  const corners: [number, number][] = [
    [72, 72],
    [PAGE_W - 72, 72],
    [72, PAGE_H - 72],
    [PAGE_W - 72, PAGE_H - 72],
  ];
  ctx.fillStyle = COLOR_GOLD;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 9);
    ctx.lineTo(cx + 9, cy);
    ctx.lineTo(cx, cy + 9);
    ctx.lineTo(cx - 9, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Running subtle header from page 2 onwards
  if (pageNumber > 1) {
    ctx.save();
    ctx.font = `600 22px ${SERIF}`;
    ctx.fillStyle = COLOR_GOLD;
    ctx.textAlign = 'center';
    ctx.fillText('ARCANA · LETTURA DEI TAROCCHI', PAGE_W / 2, 122);
    ctx.restore();
  }
}

function drawGoldDivider(ctx: CanvasRenderingContext2D, y: number, width = 360) {
  const cx = PAGE_W / 2;
  ctx.save();
  ctx.strokeStyle = COLOR_GOLD_LIGHT;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx - width / 2, y);
  ctx.lineTo(cx - 18, y);
  ctx.moveTo(cx + 18, y);
  ctx.lineTo(cx + width / 2, y);
  ctx.stroke();

  ctx.fillStyle = COLOR_GOLD;
  ctx.beginPath();
  ctx.moveTo(cx, y - 7);
  ctx.lineTo(cx + 7, y);
  ctx.lineTo(cx, y + 7);
  ctx.lineTo(cx - 7, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export async function exportReadingToPdf({
  spread,
  question,
  drawnCards,
  synthesis,
}: ExportPdfParams): Promise<'native' | 'browser'> {
  // Ensure elegant webfonts are fully loaded before measuring and drawing
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const logoImg = await loadImage(TAROT_ASSETS.appLogo);

  const pages: HTMLCanvasElement[] = [];

  const createPage = (): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } => {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Impossibile inizializzare il contesto grafico per il PDF.');
    }
    pages.push(canvas);
    drawPageFrame(ctx, pages.length);
    ctx.textBaseline = 'alphabetic';
    return { canvas, ctx };
  };

  let current = createPage();
  let y = TOP_SAFE_Y;

  const ensureSpace = (neededPx: number) => {
    if (y + neededPx > BOTTOM_SAFE_Y) {
      current = createPage();
      y = TOP_SAFE_Y + 20;
    }
  };

  const drawParagraph = (
    text: string,
    opts: {
      font: string;
      color: string;
      lineHeight: number;
      x?: number;
      maxWidth?: number;
      align?: CanvasTextAlign;
      afterGap?: number;
    }
  ) => {
    const x = opts.x ?? MARGIN_X;
    const maxWidth = opts.maxWidth ?? CONTENT_W;
    current.ctx.font = opts.font;
    const lines = wrapLines(current.ctx, text, maxWidth);

    for (const line of lines) {
      ensureSpace(opts.lineHeight + 6);
      current.ctx.font = opts.font;
      current.ctx.fillStyle = opts.color;
      current.ctx.textAlign = opts.align ?? 'left';
      current.ctx.fillText(line, x, y);
      y += opts.lineHeight;
    }
    if (opts.afterGap) {
      y += opts.afterGap;
    }
  };

  // --- PAGE 1 HEADER WITH UPLOADED LOGO ---
  if (logoImg) {
    const logoSize = 156;
    const lx = (PAGE_W - logoSize) / 2;
    const ly = y - 34;
    current.ctx.save();
    current.ctx.beginPath();
    current.ctx.arc(lx + logoSize / 2, ly + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
    current.ctx.closePath();
    current.ctx.clip();
    current.ctx.drawImage(logoImg, lx, ly, logoSize, logoSize);
    current.ctx.restore();

    current.ctx.strokeStyle = COLOR_GOLD;
    current.ctx.lineWidth = 3;
    current.ctx.beginPath();
    current.ctx.arc(lx + logoSize / 2, ly + logoSize / 2, logoSize / 2 + 3, 0, Math.PI * 2);
    current.ctx.stroke();

    y = ly + logoSize + 58;
  } else {
    y += 16;
  }

  // Main Title
  drawParagraph('ARCANA', {
    font: `700 62px ${SERIF}`,
    color: COLOR_INK,
    lineHeight: 68,
    x: PAGE_W / 2,
    align: 'center',
    afterGap: 4,
  });

  const formattedDate = new Date().toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  drawParagraph(`${spread.name}  ·  ${formattedDate}`, {
    font: `500 25px ${SANS}`,
    color: COLOR_GOLD,
    lineHeight: 34,
    x: PAGE_W / 2,
    align: 'center',
    afterGap: 22,
  });

  drawGoldDivider(current.ctx, y, 420);
  y += 46;

  // Querent Question Box
  const displayQuestion = question.trim()
    ? `«${question.trim()}»`
    : 'Consulto libero di orientamento simbolico';

  current.ctx.font = `italic 600 34px ${SERIF}`;
  const qLines = wrapLines(current.ctx, displayQuestion, CONTENT_W - 80);
  const qBoxHeight = 64 + qLines.length * 44;
  ensureSpace(qBoxHeight + 24);

  current.ctx.fillStyle = COLOR_PANEL;
  current.ctx.fillRect(MARGIN_X, y, CONTENT_W, qBoxHeight);
  current.ctx.strokeStyle = COLOR_GOLD_LIGHT;
  current.ctx.lineWidth = 1.6;
  current.ctx.strokeRect(MARGIN_X, y, CONTENT_W, qBoxHeight);

  current.ctx.font = `600 20px ${SANS}`;
  current.ctx.fillStyle = COLOR_GOLD;
  current.ctx.textAlign = 'center';
  current.ctx.fillText('DOMANDA DEL CONSULTO', PAGE_W / 2, y + 34);

  let qy = y + 76;
  current.ctx.font = `italic 600 34px ${SERIF}`;
  current.ctx.fillStyle = COLOR_INK;
  for (const line of qLines) {
    current.ctx.fillText(line, PAGE_W / 2, qy);
    qy += 44;
  }
  y += qBoxHeight + 52;

  // --- SECTION 1: EACH DRAWN CARD ---
  ensureSpace(90);
  drawParagraph('I. Le Carte Estratte e il Loro Significato', {
    font: `700 42px ${SERIF}`,
    color: COLOR_INK,
    lineHeight: 50,
    afterGap: 18,
  });

  for (let i = 0; i < drawnCards.length; i++) {
    const drawn = drawnCards[i];
    const { card, position, isReversed } = drawn;
    const orientationLabel = isReversed ? 'Rovesciata' : 'Dritta';
    const keywords = (isReversed ? card.keywordsReversed : card.keywordsUpright).join(' · ');
    const contextualReading = getContextualCardReading(drawn);

    // Prevent heading orphan: ensure card title + metadata + at least 3 lines fit together
    ensureSpace(260);

    // Subtle top hairline per card
    if (i > 0) {
      current.ctx.strokeStyle = COLOR_GOLD_LIGHT;
      current.ctx.lineWidth = 1.2;
      current.ctx.beginPath();
      current.ctx.moveTo(MARGIN_X, y - 16);
      current.ctx.lineTo(MARGIN_X + CONTENT_W, y - 16);
      current.ctx.stroke();
      y += 18;
    }

    drawParagraph(
      `${position.shortLabel.toUpperCase()}  ·  ${position.title.toUpperCase()}`,
      {
        font: `600 20px ${SANS}`,
        color: COLOR_GOLD,
        lineHeight: 28,
        afterGap: 6,
      }
    );

    drawParagraph(`${card.roman} — ${card.name} (${orientationLabel})`, {
      font: `700 38px ${SERIF}`,
      color: COLOR_INK,
      lineHeight: 46,
      afterGap: 4,
    });

    drawParagraph(
      `${card.archetype}  ·  Elemento ${card.element}  ·  ${
        card.arcana === 'maggiore' ? 'Arcano Maggiore' : 'Arcano Minore'
      }`,
      {
        font: `italic 500 26px ${SERIF}`,
        color: COLOR_MUTED,
        lineHeight: 34,
        afterGap: 6,
      }
    );

    drawParagraph(`Parole chiave: ${keywords}`, {
      font: `600 22px ${SANS}`,
      color: COLOR_MUTED,
      lineHeight: 32,
      afterGap: 14,
    });

    drawParagraph(contextualReading, {
      font: `400 24px ${SANS}`,
      color: COLOR_INK,
      lineHeight: 38,
      afterGap: 16,
    });

    // Symbols to observe
    ensureSpace(120);
    drawParagraph('Simboli da osservare:', {
      font: `600 22px ${SANS}`,
      color: COLOR_GOLD,
      lineHeight: 32,
      afterGap: 4,
    });

    for (const sym of card.symbols) {
      drawParagraph(`• ${sym.title}: ${sym.detail}`, {
        font: `400 22px ${SANS}`,
        color: COLOR_MUTED,
        lineHeight: 33,
        x: MARGIN_X + 18,
        maxWidth: CONTENT_W - 18,
        afterGap: 4,
      });
    }

    y += 10;

    // Cartomancy Secret
    ensureSpace(110);
    drawParagraph(`Segreto di cartomanzia: ${card.cartomancySecret}`, {
      font: `500 22px ${SANS}`,
      color: COLOR_INK,
      lineHeight: 34,
      afterGap: 8,
    });

    drawParagraph(`Domanda di riflessione: «${card.reflectionQuestion}»`, {
      font: `italic 600 27px ${SERIF}`,
      color: COLOR_MUTED,
      lineHeight: 36,
      afterGap: 36,
    });
  }

  // --- SECTION 2: SPREAD SYNTHESIS & ELEMENTAL BALANCE ---
  ensureSpace(340);
  drawGoldDivider(current.ctx, y, 420);
  y += 50;

  drawParagraph('II. Sintesi della Stesa e Dialogo tra gli Elementi', {
    font: `700 42px ${SERIF}`,
    color: COLOR_INK,
    lineHeight: 50,
    afterGap: 16,
  });

  drawParagraph(synthesis.narrative, {
    font: `400 25px ${SANS}`,
    color: COLOR_INK,
    lineHeight: 40,
    afterGap: 24,
  });

  // Elemental Balance Bars
  ensureSpace(230);
  drawParagraph('Bilancio degli Elementi', {
    font: `600 24px ${SANS}`,
    color: COLOR_GOLD,
    lineHeight: 34,
    afterGap: 12,
  });

  const elements: TarotElement[] = ['Fuoco', 'Acqua', 'Aria', 'Terra'];
  for (const el of elements) {
    const count = synthesis.elementCounts[el];
    const pct = Math.round((count / drawnCards.length) * 100);
    ensureSpace(44);
    current.ctx.font = `600 22px ${SANS}`;
    current.ctx.fillStyle = COLOR_INK;
    current.ctx.textAlign = 'left';
    current.ctx.fillText(el, MARGIN_X, y);

    current.ctx.textAlign = 'right';
    current.ctx.fillStyle = COLOR_MUTED;
    current.ctx.fillText(`${count} / ${drawnCards.length} (${pct}%)`, MARGIN_X + CONTENT_W, y);

    const barX = MARGIN_X + 150;
    const barW = CONTENT_W - 360;
    const barY = y - 16;
    current.ctx.fillStyle = '#E6DCC8';
    current.ctx.fillRect(barX, barY, barW, 14);
    current.ctx.fillStyle = COLOR_GOLD;
    current.ctx.fillRect(barX, barY, Math.round((barW * pct) / 100), 14);

    y += 42;
  }

  y += 10;
  drawParagraph(synthesis.elementalLesson, {
    font: `400 23px ${SANS}`,
    color: COLOR_MUTED,
    lineHeight: 35,
    afterGap: 14,
  });

  drawParagraph(`Architettura della stesa: ${synthesis.architectureLesson}`, {
    font: `400 23px ${SANS}`,
    color: COLOR_MUTED,
    lineHeight: 35,
    afterGap: 18,
  });

  if (synthesis.adjacentRelations.length > 0) {
    ensureSpace(140);
    drawParagraph('Dignità elementali tra carte adiacenti:', {
      font: `600 23px ${SANS}`,
      color: COLOR_GOLD,
      lineHeight: 34,
      afterGap: 6,
    });

    for (const rel of synthesis.adjacentRelations) {
      drawParagraph(
        `• ${rel.fromName} → ${rel.toName} (${rel.dignity.label}): ${rel.dignity.summary}`,
        {
          font: `400 22px ${SANS}`,
          color: COLOR_MUTED,
          lineHeight: 33,
          x: MARGIN_X + 18,
          maxWidth: CONTENT_W - 18,
          afterGap: 6,
        }
      );
    }
    y += 16;
  }

  // --- MANDATORY ELEGANT CLOSING SIGNATURE ---
  ensureSpace(170);
  y += 28;
  drawGoldDivider(current.ctx, y, 320);
  y += 58;

  drawParagraph('Lettura App Arcana by Ray D', {
    font: `italic 700 40px ${SERIF}`,
    color: COLOR_GOLD,
    lineHeight: 48,
    x: PAGE_W / 2,
    align: 'center',
    afterGap: 8,
  });

  // Add page numbers to every rendered canvas
  const totalPages = pages.length;
  pages.forEach((canvas, idx) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.font = `500 20px ${SANS}`;
    ctx.fillStyle = COLOR_MUTED;
    ctx.textAlign = 'center';
    ctx.fillText(`Pagina ${idx + 1} di ${totalPages}`, PAGE_W / 2, PAGE_H - 96);
    ctx.restore();
  });

  // Assemble clean multi-page A4 PDF
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  });

  const dateSlug = new Date().toISOString().slice(0, 10);
  const fileName = `Arcana-Lettura-${dateSlug}.pdf`;

  // Native Android APK bridge (writes directly into Android Downloads folder)
  if (typeof window !== 'undefined' && window.ArcanaNativePdf?.savePdf) {
    const dataUri = pdf.output('datauristring');
    const base64 = dataUri.split(',')[1] ?? '';
    const saved = window.ArcanaNativePdf.savePdf(base64, fileName);
    if (saved) {
      return 'native';
    }
  }

  // Standard HTML / Desktop & Mobile browser download
  pdf.save(fileName);
  return 'browser';
}
