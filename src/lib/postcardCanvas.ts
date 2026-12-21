import QRCode from 'qrcode';

export interface PostcardOptions {
  visitorName: string;
  quote: string;
  heroName: string;
  artworkSrc: string;
  wordsSummary: string[];
  threadsDone: number;
  threadsTotal: number;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export async function renderPostcardDataUrl(opts: PostcardOptions): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const W = 1080;
  const H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Warm sacred izba background
  ctx.fillStyle = '#14100D';
  ctx.fillRect(0, 0, W, H);

  // Ambient candle halo
  const glow = ctx.createRadialGradient(W / 2, 420, 60, W / 2, 420, 620);
  glow.addColorStop(0, 'rgba(231, 183, 100, 0.22)');
  glow.addColorStop(1, 'rgba(20, 16, 13, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Outer brass hairline border
  ctx.strokeStyle = 'rgba(231, 183, 100, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, W - 84, H - 84);
  ctx.strokeStyle = 'rgba(231, 183, 100, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(54, 54, W - 108, H - 108);

  // Header caption
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E7B764';
  ctx.font = '500 22px "Golos Text", sans-serif';
  ctx.fillText('МУЗЕЙ «ДОМИК НЯНИ А. С. ПУШКИНА» · Д. КОБРИНО', W / 2, 118);

  // Center arch artwork
  const artW = 540;
  const artH = 650;
  const artX = (W - artW) / 2;
  const artY = 158;

  const [img, qrDataUrl] = await Promise.all([
    loadImage(opts.artworkSrc),
    QRCode.toDataURL('https://drihunrutyn.github.io/Kobrino/', {
      width: 160,
      margin: 1,
      color: {dark: '#211912', light: '#EFE5D2'},
    }).catch(() => ''),
  ]);
  const qrImg = qrDataUrl ? await loadImage(qrDataUrl) : null;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(artX, artY + artH);
  ctx.lineTo(artX, artY + artW / 2);
  ctx.arc(W / 2, artY + artW / 2, artW / 2, Math.PI, 0, false);
  ctx.lineTo(artX + artW, artY + artH);
  ctx.closePath();
  ctx.clip();

  if (img) {
    const scale = Math.max(artW / img.width, artH / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, artX + (artW - dw) / 2, artY + (artH - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = '#241B15';
    ctx.fillRect(artX, artY, artW, artH);
  }
  ctx.restore();

  // Golden arch frame
  ctx.strokeStyle = '#E7B764';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(artX, artY + artH);
  ctx.lineTo(artX, artY + artW / 2);
  ctx.arc(W / 2, artY + artW / 2, artW / 2, Math.PI, 0, false);
  ctx.lineTo(artX + artW, artY + artH);
  ctx.closePath();
  ctx.stroke();

  // Title
  ctx.fillStyle = '#EFE5D2';
  ctx.font = '400 54px "Oranienbaum", Georgia, serif';
  ctx.fillText('Код Арины · Памятная нить', W / 2, 878);

  // Verse quote
  ctx.fillStyle = '#E7B764';
  ctx.font = 'italic 600 34px "Cormorant Infant", Georgia, serif';
  const nextY = wrapText(ctx, opts.quote, W / 2, 944, 820, 44);

  // Hero & Dialect words
  ctx.fillStyle = '#D8CBB6';
  ctx.font = '400 24px "Literata", Georgia, serif';
  const guestLabel = opts.visitorName.trim() ? `Гость избы: ${opts.visitorName.trim()}  ·  ` : '';
  ctx.fillText(`${guestLabel}Хранитель сказки: ${opts.heroName}`, W / 2, nextY + 32);

  if (opts.wordsSummary.length > 0) {
    ctx.fillStyle = '#B3A48D';
    ctx.font = '400 21px "Golos Text", sans-serif';
    wrapText(
      ctx,
      `Собранные слова: ${opts.wordsSummary.slice(0, 6).join(' · ')}`,
      W / 2,
      nextY + 80,
      820,
      30
    );
  }

  // Bottom seal shifted slightly left so it never collides with the QR code
  const bottomCenterX = 460;
  ctx.fillStyle = '#C44A2D';
  ctx.fillRect(bottomCenterX - 48, 1244, 96, 2);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#B3A48D';
  ctx.font = '400 20px "Golos Text", sans-serif';
  ctx.fillText(
    `Вплетено нитей: ${opts.threadsDone} из ${opts.threadsTotal}  ·  д. Кобрино, д. 27`,
    bottomCenterX,
    1294
  );

  ctx.fillStyle = 'rgba(231, 183, 100, 0.75)';
  ctx.font = '400 18px "Golos Text", sans-serif';
  ctx.fillText('«Слово и язык — главные экспонаты»', bottomCenterX, 1334);

  // QR code in bottom-right inside frame
  if (qrImg) {
    const qrX = 864;
    const qrY = 1222;
    const qrSize = 140;
    ctx.fillStyle = '#EFE5D2';
    ctx.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E7B764';
    ctx.font = '500 16px "Golos Text", sans-serif';
    ctx.fillText('Цифровая изба', qrX + qrSize / 2, qrY - 16);
  }

  return canvas.toDataURL('image/png');
}
