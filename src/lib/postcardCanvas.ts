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

function drawLinenTexture(ctx: CanvasRenderingContext2D, W: number, H: number): void {
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.strokeStyle = '#EFE5D2';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 6) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLaceCorner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sx: number,
  sy: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);
  ctx.strokeStyle = 'rgba(231, 183, 100, 0.72)';
  ctx.lineWidth = 1.8;

  const arch = new Path2D('M 0 68 L 0 22 Q 0 0 22 0 L 68 0');
  ctx.stroke(arch);

  const inner = new Path2D('M 8 56 L 8 24 Q 8 8 24 8 L 56 8');
  ctx.globalAlpha = 0.45;
  ctx.stroke(inner);

  const petal = new Path2D('M 14 14 L 28 28 M 14 26 L 20 20 M 26 14 L 20 20');
  ctx.globalAlpha = 0.85;
  ctx.stroke(petal);

  ctx.beginPath();
  ctx.arc(16, 16, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#E7B764';
  ctx.fill();
  ctx.restore();
}

function drawDiamondChain(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number,
  step = 26
): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(231, 183, 100, 0.32)';
  ctx.lineWidth = 1;
  for (let x = x1; x <= x2 - step; x += step) {
    const mid = x + step / 2;
    const diamond = new Path2D(`M ${x} ${y} L ${mid} ${y - 5} L ${x + step} ${y} L ${mid} ${y + 5} Z`);
    ctx.stroke(diamond);
  }
  ctx.restore();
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
  ctx.fillStyle = '#1B130C';
  ctx.fillRect(0, 0, W, H);

  // Subtle woven linen warp & weft (opacity 0.05)
  drawLinenTexture(ctx, W, H);

  // Ambient candle halo
  const glow = ctx.createRadialGradient(W / 2, 420, 60, W / 2, 420, 640);
  glow.addColorStop(0, 'rgba(255, 217, 138, 0.24)');
  glow.addColorStop(0.55, 'rgba(231, 183, 100, 0.08)');
  glow.addColorStop(1, 'rgba(27, 19, 12, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Outer brass hairline border + lace corners
  ctx.strokeStyle = 'rgba(231, 183, 100, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, W - 84, H - 84);
  ctx.strokeStyle = 'rgba(231, 183, 100, 0.2)';
  ctx.lineWidth = 1;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  drawLaceCorner(ctx, 42, 42, 1, 1);
  drawLaceCorner(ctx, W - 42, 42, -1, 1);
  drawLaceCorner(ctx, 42, H - 42, 1, -1);
  drawLaceCorner(ctx, W - 42, H - 42, -1, -1);

  drawDiamondChain(ctx, 130, W - 130, 56);
  drawDiamondChain(ctx, 130, W - 130, H - 56);

  // Header caption
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E7B764';
  ctx.font = '500 21px "Golos Text", sans-serif';
  ctx.fillText('МУЗЕЙ «ДОМИК НЯНИ А. С. ПУШКИНА» · Д. КОБРИНО', W / 2, 114);

  // Center arch artwork
  const artW = 520;
  const artH = 620;
  const artX = (W - artW) / 2;
  const artY = 152;

  const [img, cameoImg, qrDataUrl] = await Promise.all([
    loadImage(opts.artworkSrc),
    loadImage('./art/logo-sacred-dark-1280.webp'),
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
    ctx.fillStyle = '#2A1D12';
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

  // Circular cameo seal (top edge of arch)
  if (cameoImg) {
    const cameoR = 44;
    const cameoX = artX + artW - 38;
    const cameoY = artY + artH - 42;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cameoX, cameoY, cameoR, 0, Math.PI * 2);
    ctx.fillStyle = '#1B130C';
    ctx.fill();
    ctx.clip();
    const s = Math.max((cameoR * 2) / cameoImg.width, (cameoR * 2) / cameoImg.height);
    ctx.drawImage(
      cameoImg,
      cameoX - (cameoImg.width * s) / 2,
      cameoY - (cameoImg.height * s) / 2,
      cameoImg.width * s,
      cameoImg.height * s
    );
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cameoX, cameoY, cameoR, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFD98A';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Title in ZarubkaType (.font-folk)
  ctx.fillStyle = '#FAF2E3';
  ctx.font = '400 50px "ZarubkaType", "Oranienbaum", Georgia, serif';
  ctx.fillText('Код Арины · Памятная нить', W / 2, 858);

  // Verse quote
  ctx.fillStyle = '#F3D28C';
  ctx.font = 'italic 600 33px "Cormorant Infant", Georgia, serif';
  const nextY = wrapText(ctx, opts.quote, W / 2, 922, 820, 44);

  // Guest name with ornamental dropcap initial + Hero label
  const trimmedName = opts.visitorName.trim();
  const lineY = nextY + 34;
  ctx.textAlign = 'center';
  if (trimmedName) {
    const firstChar = trimmedName.charAt(0).toUpperCase();
    const restName = trimmedName.slice(1);
    ctx.font = '400 34px "ZarubkaType", "Oranienbaum", Georgia, serif';
    const firstW = ctx.measureText(firstChar).width;
    ctx.font = '400 24px "Literata", Georgia, serif';
    const prefix = 'Гость избы: ';
    const suffix = `  ·  Хранитель сказки: ${opts.heroName}`;
    const prefixW = ctx.measureText(prefix).width;
    const restW = ctx.measureText(restName).width;
    const suffixW = ctx.measureText(suffix).width;
    const totalW = prefixW + firstW + restW + suffixW;
    let cursorX = W / 2 - totalW / 2;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#D8CBB6';
    ctx.fillText(prefix, cursorX, lineY);
    cursorX += prefixW;

    ctx.fillStyle = '#FFD98A';
    ctx.font = '400 34px "ZarubkaType", "Oranienbaum", Georgia, serif';
    ctx.fillText(firstChar, cursorX, lineY + 2);
    cursorX += firstW;

    ctx.fillStyle = '#FAF2E3';
    ctx.font = '400 24px "Literata", Georgia, serif';
    ctx.fillText(restName, cursorX, lineY);
    cursorX += restW;

    ctx.fillStyle = '#D8CBB6';
    ctx.fillText(suffix, cursorX, lineY);
  } else {
    ctx.fillStyle = '#D8CBB6';
    ctx.font = '400 24px "Literata", Georgia, serif';
    ctx.fillText(`Хранитель сказки: ${opts.heroName}`, W / 2, lineY);
  }

  // Collected dialect words
  if (opts.wordsSummary.length > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#B3A48D';
    ctx.font = '400 20px "Golos Text", sans-serif';
    wrapText(
      ctx,
      `Собранные слова: ${opts.wordsSummary.slice(0, 6).join(' · ')}`,
      W / 2,
      lineY + 48,
      820,
      28
    );
  }

  // Bottom seal shifted slightly left so it never collides with the QR code
  const bottomCenterX = 450;
  ctx.fillStyle = '#C44A2D';
  ctx.fillRect(bottomCenterX - 48, 1240, 96, 2);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#C2B39B';
  ctx.font = '400 20px "Golos Text", sans-serif';
  ctx.fillText(
    `Вплетено нитей: ${opts.threadsDone} из ${opts.threadsTotal}  ·  д. Кобрино, д. 27`,
    bottomCenterX,
    1290
  );

  ctx.fillStyle = 'rgba(243, 210, 140, 0.8)';
  ctx.font = '400 18px "Golos Text", sans-serif';
  ctx.fillText('«Слово и язык — главные экспонаты»', bottomCenterX, 1328);

  // QR code in bottom-right inside frame
  if (qrImg) {
    const qrX = 860;
    const qrY = 1218;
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
