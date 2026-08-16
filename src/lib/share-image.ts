export interface ShareCardInput {
  day?: number;
  title: string;
  message: string;
  quranArabic: string;
  quranMessage: string;
  /** Overrides the small gold line above the title. */
  eyebrow?: string;
  /** Overrides the footer line. */
  footer?: string;
}

const W = 1080;
const H = 1350;

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function ensureFonts() {
  if (typeof document === "undefined" || !document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('700 64px "Amiri"'),
      document.fonts.load('700 56px "Playfair Display"'),
      document.fonts.load('400 34px "Inter"'),
      document.fonts.ready,
    ]);
  } catch {
    /* fonts are best-effort */
  }
}

export async function renderShareCard(input: ShareCardInput): Promise<Blob> {
  await ensureFonts();

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser");

  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#2c1145");
  bg.addColorStop(1, "#4a1d6e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 260, 40, W / 2, 260, 620);
  glow.addColorStop(0, "rgba(212, 175, 55, 0.28)");
  glow.addColorStop(1, "rgba(212, 175, 55, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Gold frame
  ctx.strokeStyle = "rgba(212, 175, 55, 0.65)";
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.textAlign = "center";

  // Day badge
  ctx.font = '500 32px "Inter", sans-serif';
  ctx.fillStyle = "#d4af37";
  ctx.fillText(
    (input.eyebrow ?? `Ramadan · Day ${input.day}`).toUpperCase(),
    W / 2,
    176,
  );

  // Title
  ctx.font = 'italic 700 72px "Playfair Display", serif';
  ctx.fillStyle = "#fdf8ef";
  let y = 280;
  for (const line of wrap(ctx, input.title, W - 220)) {
    ctx.fillText(line, W / 2, y);
    y += 84;
  }

  // Arabic verse
  y += 40;
  ctx.font = '700 58px "Amiri", "Noto Naskh Arabic", serif';
  ctx.fillStyle = "#f6e6bd";
  ctx.direction = "rtl";
  for (const line of wrap(ctx, input.quranArabic, W - 200)) {
    ctx.fillText(line, W / 2, y);
    y += 92;
  }
  ctx.direction = "ltr";

  // Divider
  y += 24;
  ctx.strokeStyle = "rgba(212, 175, 55, 0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, y);
  ctx.lineTo(W / 2 + 140, y);
  ctx.stroke();
  y += 70;

  // English verse
  ctx.font = 'italic 400 38px "Inter", sans-serif';
  ctx.fillStyle = "rgba(253, 248, 239, 0.92)";
  for (const line of wrap(ctx, input.quranMessage, W - 200)) {
    ctx.fillText(line, W / 2, y);
    y += 54;
  }

  // Reflection
  y += 40;
  ctx.font = '400 32px "Inter", sans-serif';
  ctx.fillStyle = "rgba(253, 248, 239, 0.72)";
  const reflection = wrap(ctx, input.message, W - 220).slice(0, 6);
  for (const line of reflection) {
    if (y > H - 220) break;
    ctx.fillText(line, W / 2, y);
    y += 46;
  }

  // Footer
  ctx.font = '500 30px "Inter", sans-serif';
  ctx.fillStyle = "#d4af37";
  ctx.fillText(input.footer ?? "Bu-ka Ramadan Journey · bu-ka.co.za", W / 2, H - 110);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not create the image"))),
      "image/png",
      0.95,
    );
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function canShareFiles(files: File[]): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.canShare === "function" &&
    typeof navigator.share === "function" &&
    navigator.canShare({ files })
  );
}

export interface VerseCardInput {
  /** Full localised date, e.g. "Saturday, 16 August 2025". */
  dateLabel: string;
  theme: string;
  arabic: string;
  translation: string;
  reference?: string;
}

/**
 * Branded "Today's Verse" card: Bu-ka branding, date, theme, Arabic verse,
 * English translation and reference only — never the reflection or prayer.
 */
export async function renderVerseCard(input: VerseCardInput): Promise<Blob> {
  await ensureFonts();

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser");

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#1c0a2e");
  bg.addColorStop(1, "#4a1d6e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 320, 40, W / 2, 320, 700);
  glow.addColorStop(0, "rgba(212, 175, 55, 0.24)");
  glow.addColorStop(1, "rgba(212, 175, 55, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(212, 175, 55, 0.6)";
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.strokeStyle = "rgba(212, 175, 55, 0.25)";
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 70, W - 140, H - 140);

  ctx.textAlign = "center";

  ctx.font = '600 30px "Inter", sans-serif';
  ctx.fillStyle = "#d4af37";
  ctx.fillText("BU-KA · TODAY'S VERSE", W / 2, 170);

  ctx.font = '400 28px "Inter", sans-serif';
  ctx.fillStyle = "rgba(253, 248, 239, 0.7)";
  ctx.fillText(input.dateLabel, W / 2, 220);

  ctx.font = 'italic 700 66px "Playfair Display", serif';
  ctx.fillStyle = "#fdf8ef";
  let y = 330;
  for (const line of wrap(ctx, input.theme, W - 240)) {
    ctx.fillText(line, W / 2, y);
    y += 78;
  }

  y += 50;
  ctx.font = '700 56px "Amiri", "Noto Naskh Arabic", serif';
  ctx.fillStyle = "#f6e6bd";
  ctx.direction = "rtl";
  for (const line of wrap(ctx, input.arabic, W - 220)) {
    if (y > H - 520) break;
    ctx.fillText(line, W / 2, y);
    y += 90;
  }
  ctx.direction = "ltr";

  y += 26;
  ctx.strokeStyle = "rgba(212, 175, 55, 0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, y);
  ctx.lineTo(W / 2 + 140, y);
  ctx.stroke();
  y += 70;

  ctx.font = 'italic 400 36px "Inter", sans-serif';
  ctx.fillStyle = "rgba(253, 248, 239, 0.94)";
  for (const line of wrap(ctx, input.translation, W - 220)) {
    if (y > H - 240) break;
    ctx.fillText(line, W / 2, y);
    y += 52;
  }

  if (input.reference) {
    y += 34;
    ctx.font = '500 30px "Inter", sans-serif';
    ctx.fillStyle = "#d4af37";
    ctx.fillText(input.reference, W / 2, Math.min(y, H - 170));
  }

  ctx.font = '500 28px "Inter", sans-serif';
  ctx.fillStyle = "rgba(212, 175, 55, 0.9)";
  ctx.fillText("bu-ka.co.za", W / 2, H - 110);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not create the image"))),
      "image/png",
      0.95,
    );
  });
}
