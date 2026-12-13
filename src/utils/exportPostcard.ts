import type { PostcardTheme, StampType } from '../data/greetings';

interface ExportPostcardOptions {
  headline: string;
  language: string;
  to: string;
  from: string;
  city: string;
  message: string;
  theme: PostcardTheme;
  stamp: StampType;
  dateLabel: string;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const paragraphs = text.split('\n');
  let cursorY = y;
  let lineCount = 0;

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    let line = '';

    for (let i = 0; i < words.length; i++) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && line) {
        ctx.fillText(line, x, cursorY);
        cursorY += lineHeight;
        lineCount += 1;
        line = words[i];
        if (lineCount >= maxLines - 1) break;
      } else {
        line = testLine;
      }
    }

    if (line && lineCount < maxLines) {
      ctx.fillText(line, x, cursorY);
      cursorY += lineHeight;
      lineCount += 1;
    }

    if (lineCount >= maxLines) break;
  }
}

function drawStampIcon(
  ctx: CanvasRenderingContext2D,
  type: StampType,
  cx: number,
  cy: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (type === 'sunburst') {
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.globalAlpha = 0.16;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 20, cy + Math.sin(angle) * 20);
      ctx.lineTo(cx + Math.cos(angle) * 28, cy + Math.sin(angle) * 28);
      ctx.stroke();
    }
  } else if (type === 'olive') {
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 20);
    ctx.quadraticCurveTo(cx - 2, cy, cx + 18, cy - 20);
    ctx.stroke();

    const leaves = [
      { x: cx - 7, y: cy - 3, rx: 10, ry: 5, rot: -0.9 },
      { x: cx + 9, y: cy - 11, rx: 10, ry: 5, rot: -0.3 },
      { x: cx + 8, y: cy + 5, rx: 10, ry: 5, rot: 0.25 },
    ];
    leaves.forEach((leaf) => {
      ctx.beginPath();
      ctx.ellipse(leaf.x, leaf.y, leaf.rx, leaf.ry, leaf.rot, 0, Math.PI * 2);
      ctx.globalAlpha = 0.18;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
    });
  } else if (type === 'coffee') {
    ctx.beginPath();
    ctx.roundRect(cx - 18, cy - 6, 30, 26, [2, 2, 12, 12]);
    ctx.globalAlpha = 0.16;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx + 13, cy + 5, 8, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    [-8, 0, 8].forEach((dx) => {
      ctx.beginPath();
      ctx.moveTo(cx - 3 + dx, cy - 14);
      ctx.quadraticCurveTo(cx + dx, cy - 20, cx - 3 + dx, cy - 24);
      ctx.stroke();
    });
  } else if (type === 'wave') {
    [-6, 8].forEach((dy) => {
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + dy);
      ctx.bezierCurveTo(cx - 12, cy + dy - 12, cx - 4, cy + dy + 12, cx + 8, cy + dy);
      ctx.bezierCurveTo(cx + 16, cy + dy - 8, cx + 20, cy + dy - 4, cx + 24, cy + dy);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(cx + 12, cy - 18, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx - 2, cy + 2, 18, 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(cx - 8, cy + 2, cx + 14, cy + 8);
    ctx.globalAlpha = 0.16;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 15, cy - 18);
    ctx.lineTo(cx + 15, cy - 8);
    ctx.moveTo(cx + 10, cy - 13);
    ctx.lineTo(cx + 20, cy - 13);
    ctx.stroke();
  }

  ctx.restore();
}

export async function downloadPostcardPng(options: ExportPostcardOptions): Promise<void> {
  const { headline, language, to, from, city, message, theme, stamp, dateLabel } = options;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1400;
  const height = 920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base archival card surface
  ctx.fillStyle = theme.paperBg;
  ctx.fillRect(0, 0, width, height);

  // Delicate outer letterpress frame
  ctx.strokeStyle = theme.borderColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Secondary subtle hairline
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.globalAlpha = 1;

  // Top-left header label
  ctx.fillStyle = theme.mutedInk;
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(`POSTCARD · ${language.toUpperCase()}`, 92, 118);

  // Accent divider dot
  ctx.fillStyle = theme.accentColor;
  ctx.beginPath();
  ctx.arc(92, 150, 6, 0, Math.PI * 2);
  ctx.fill();

  // Postage Stamp (top-right)
  const stampX = width - 224;
  const stampY = 82;
  const stampW = 132;
  const stampH = 160;

  ctx.save();
  ctx.fillStyle = theme.stampBg;
  ctx.fillRect(stampX, stampY, stampW, stampH);
  ctx.strokeStyle = theme.borderColor;
  ctx.setLineDash([7, 5]);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(stampX, stampY, stampW, stampH);
  ctx.setLineDash([]);

  ctx.fillStyle = theme.mutedInk;
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText('HI', stampX + 14, stampY + 26);
  const stampVal =
    stamp === 'sunburst'
      ? '01¢'
      : stamp === 'olive'
        ? '05¢'
        : stamp === 'coffee'
          ? '12¢'
          : stamp === 'wave'
            ? '24¢'
            : '48¢';
  ctx.fillText(stampVal, stampX + stampW - 44, stampY + 26);

  drawStampIcon(ctx, stamp, stampX + stampW / 2, stampY + stampH / 2 + 2, theme.accentColor);

  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AIR MAIL', stampX + stampW / 2, stampY + stampH - 16);
  ctx.restore();

  // Circular postmark stamp next to postage stamp
  ctx.save();
  const pmX = stampX - 78;
  const pmY = stampY + 84;
  ctx.translate(pmX, pmY);
  ctx.rotate(-0.14);
  ctx.strokeStyle = theme.mutedInk;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = theme.mutedInk;
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText((city || 'WORLDWIDE').slice(0, 11).toUpperCase(), 0, -6);
  ctx.fillText(dateLabel.toUpperCase(), 0, 15);
  ctx.restore();

  // Editorial Display Greeting Headline
  ctx.fillStyle = theme.inkColor;
  const headlineSize = headline.length > 10 ? 112 : 148;
  ctx.font = `400 ${headlineSize}px "Instrument Serif", Georgia, serif`;
  ctx.fillText(headline, 92, 345);

  // Subtle horizontal rule
  ctx.strokeStyle = theme.borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 412);
  ctx.lineTo(width - 92, 412);
  ctx.stroke();

  // Left Column: Message body
  ctx.fillStyle = theme.mutedInk;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`DEAR ${(to || 'FRIEND').toUpperCase()},`, 92, 478);

  ctx.fillStyle = theme.inkColor;
  ctx.font = '400 32px "Plus Jakarta Sans", -apple-system, sans-serif';
  drawWrappedText(
    ctx,
    message || 'Just stopped by to say hi and send a warm hello your way.',
    92,
    542,
    760,
    48,
    5
  );

  // Vertical postcard divider
  ctx.strokeStyle = theme.borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(915, 456);
  ctx.lineTo(915, height - 110);
  ctx.stroke();

  // Right Column: Correspondence Address Block
  const addrX = 964;
  ctx.fillStyle = theme.mutedInk;
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('TO', addrX, 496);

  ctx.fillStyle = theme.inkColor;
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(to || 'A Kind Soul', addrX, 540);

  ctx.strokeStyle = theme.borderColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(addrX, 560);
  ctx.lineTo(width - 92, 560);
  ctx.stroke();

  ctx.fillStyle = theme.mutedInk;
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('FROM', addrX, 622);

  ctx.fillStyle = theme.inkColor;
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(from || 'Someone saying hi', addrX, 666);

  ctx.beginPath();
  ctx.moveTo(addrX, 686);
  ctx.lineTo(width - 92, 686);
  ctx.stroke();

  ctx.fillStyle = theme.mutedInk;
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillText('DISPATCHED FROM', addrX, 748);

  ctx.fillStyle = theme.accentColor;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(`${city || 'Right here'} · ${dateLabel}`, addrX, 788);

  // Subtle archival colophon bottom-left
  ctx.fillStyle = theme.mutedInk;
  ctx.globalAlpha = 0.7;
  ctx.font = '400 16px "JetBrains Mono", monospace';
  ctx.fillText('hi. — warm greeting studio', 92, height - 80);
  ctx.globalAlpha = 1;

  const link = document.createElement('a');
  const safeName = (to || 'friend').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `hi-postcard-${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
