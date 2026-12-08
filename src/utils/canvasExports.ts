import { BirthdayConfig, PhotoItem } from "../config/birthdayConfig";
import { resolvePhotoSrc } from "../config/loveNotesData";

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src || src.trim() === "" || src.startsWith("PLACEHOLDER")) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = resolvePhotoSrc(src);
  });
}

function drawPlaceholderArtFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  photo: PhotoItem
): void {
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#4e101c");
  grad.addColorStop(0.5, "#7a1b2e");
  grad.addColorStop(1, "#2a080f");
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = "rgba(201, 164, 92, 0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);

  ctx.fillStyle = "#e8a7b5";
  ctx.font = "28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("♥", x + w / 2, y + h / 2 - 10);

  ctx.fillStyle = "#f3e6e0";
  ctx.font = "bold 20px Courier New, monospace";
  ctx.fillText(photo.label, x + w / 2, y + h / 2 + 24);
}

export type BoothFilmFilter = "none" | "vintage" | "rose" | "bw";
export type BoothPaperTheme = "cream" | "blush" | "midnight";

export function getFilmFilterCss(filter: BoothFilmFilter): string {
  switch (filter) {
    case "vintage":
      return "sepia(0.24) contrast(1.06) saturate(1.08) brightness(1.02)";
    case "rose":
      return "sepia(0.14) hue-rotate(-14deg) saturate(1.14) brightness(1.03)";
    case "bw":
      return "grayscale(1) contrast(1.14) brightness(1.02)";
    default:
      return "none";
  }
}

export interface BoothStripExportOptions {
  frames?: PhotoItem[];
  filmFilter?: BoothFilmFilter;
  paperTheme?: BoothPaperTheme;
  footerText?: string;
}

/**
 * Generates and downloads a vintage 4-frame Photo Booth Strip PNG offline on client canvas.
 * Supports custom frames, paper tone, film filter, and footer text.
 */
export async function exportPhotoBoothStripPng(
  config: BirthdayConfig,
  options?: BoothStripExportOptions
): Promise<{ ok: boolean; error?: string }> {
  try {
    const canvas = document.createElement("canvas");
    const width = 620;
    const height = 1660;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { ok: false, error: "Canvas rendering is not supported in this browser." };
    }

    const paperTheme = options?.paperTheme ?? "cream";
    const filmFilter = options?.filmFilter ?? "none";
    const bgHex =
      paperTheme === "blush" ? "#f6e5e9" : paperTheme === "midnight" ? "#1c070c" : "#f4ead7";
    const borderHex = paperTheme === "midnight" ? "#c9a45c" : "#8b1a2b";
    const primaryInk = paperTheme === "midnight" ? "#f3e6e0" : "#5c0f1e";
    const accentInk = paperTheme === "midnight" ? "#e8a7b5" : "#8b1a2b";
    const bodyInk = paperTheme === "midnight" ? "#e8dcc4" : "#3b1219";

    // Photo strip background
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);

    // Subtle film border
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, width - 36, height - 36);

    // Side film sprocket holes
    ctx.fillStyle = paperTheme === "midnight" ? "rgba(201, 164, 92, 0.35)" : "#3b1219";
    for (let y = 36; y < height - 36; y += 54) {
      ctx.fillRect(28, y, 16, 26);
      ctx.fillRect(width - 44, y, 16, 26);
    }

    // Header text
    ctx.fillStyle = primaryInk;
    ctx.textAlign = "center";
    ctx.font = "bold 24px Courier New, monospace";
    ctx.fillText("VINTAGE PHOTO BOOTH · 09 DEC 2026", width / 2, 74);

    ctx.fillStyle = accentInk;
    ctx.font = "italic 34px Georgia, serif";
    ctx.fillText(`${config.girlName}'s Sweet 16`, width / 2, 116);

    const frames = (options?.frames ?? config.photoBoothStrip).slice(0, 4);
    const frameW = 460;
    const frameH = 315;
    const startY = 148;
    const gapY = 350;
    const cssFilter = getFilmFilterCss(filmFilter);

    for (let i = 0; i < frames.length; i++) {
      const photo = frames[i];
      const fx = (width - frameW) / 2;
      const fy = startY + i * gapY;

      ctx.fillStyle = "#1c0a0e";
      ctx.fillRect(fx - 4, fy - 4, frameW + 8, frameH + 8);

      const loaded = await loadImageSafe(photo.src);
      if (loaded) {
        const scale = Math.max(frameW / loaded.width, frameH / loaded.height);
        const sw = frameW / scale;
        const sh = frameH / scale;
        const sx = (loaded.width - sw) / 2;
        const sy = Math.max(0, (loaded.height - sh) * 0.35);
        ctx.save();
        if (cssFilter !== "none" && typeof ctx.filter === "string") {
          ctx.filter = cssFilter;
        }
        ctx.drawImage(loaded, sx, sy, sw, sh, fx, fy, frameW, frameH);
        ctx.restore();
      } else {
        drawPlaceholderArtFrame(ctx, fx, fy, frameW, frameH, photo);
      }

      ctx.fillStyle = bodyInk;
      ctx.font = "italic 20px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(photo.caption || photo.label, width / 2, fy + frameH + 26);
    }

    // Footer signature
    ctx.fillStyle = primaryInk;
    ctx.font = "italic 28px Georgia, serif";
    ctx.fillText(
      options?.footerText?.trim() || `Forever yours, ${config.yourName} ♥`,
      width / 2,
      height - 52
    );

    return await new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve({ ok: false, error: "Could not encode photo strip image." });
          return;
        }
        triggerDownload(blob, `prachi-16th-photobooth.png`);
        resolve({ ok: true });
      }, "image/png");
    });
  } catch {
    return {
      ok: false,
      error: "Cross-origin image blocked canvas export. Use local images in public/photos/ or take a screenshot.",
    };
  }
}

/**
 * Generates and downloads a vintage floral "Keep This Forever" 16th Birthday Card PNG offline.
 */
export async function exportGiftCardPng(
  config: BirthdayConfig,
  personalReply?: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const canvas = document.createElement("canvas");
    const width = 1080;
    const height = 1350;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { ok: false, error: "Canvas not supported." };

    // Deep burgundy outer velvet
    const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 120, width / 2, height / 2, 820);
    bgGrad.addColorStop(0, "#5c0f1e");
    bgGrad.addColorStop(1, "#120508");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Cream parchment card center
    ctx.fillStyle = "#e8dcc4";
    ctx.fillRect(76, 86, width - 152, height - 172);

    // Gold and crimson double border
    ctx.strokeStyle = "#c9a45c";
    ctx.lineWidth = 5;
    ctx.strokeRect(102, 112, width - 204, height - 224);

    ctx.strokeStyle = "rgba(139, 26, 43, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(120, 130, width - 240, height - 260);

    // Corner floral accents
    const drawCornerFlower = (cx: number, cy: number) => {
      ctx.fillStyle = "#8b1a2b";
      for (let a = 0; a < 5; a++) {
        const ang = (a * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * 16, cy + Math.sin(ang) * 16, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#e8a7b5";
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c9a45c";
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCornerFlower(152, 162);
    drawCornerFlower(width - 152, 162);
    drawCornerFlower(152, height - 162);
    drawCornerFlower(width - 152, height - 162);

    // Typography
    ctx.textAlign = "center";
    ctx.fillStyle = "#8b1a2b";
    ctx.font = "22px Courier New, monospace";
    ctx.fillText("DECEMBER 9, 2026 · SWEET SIXTEEN KEEPSAKE", width / 2, 238);

    ctx.fillStyle = "#5c0f1e";
    ctx.font = "italic bold 72px Georgia, serif";
    ctx.fillText(`Happy 16th Birthday,`, width / 2, 345);
    ctx.fillStyle = "#8b1a2b";
    ctx.font = "italic bold 82px Georgia, serif";
    ctx.fillText(`${config.girlName} ♥`, width / 2, 445);

    // Word-wrapped note
    const note = personalReply?.trim()
      ? `${config.finalWish}\n\nHer Birthday Wish:\n"${personalReply.trim()}"`
      : config.finalWish;

    ctx.fillStyle = "#3b1219";
    ctx.font = "29px Georgia, serif";
    const paragraphs = note.split("\n");
    let y = 550;
    const maxW = width - 290;

    for (const para of paragraphs) {
      if (!para.trim()) {
        y += 26;
        continue;
      }
      const words = para.split(" ");
      let line = "";
      for (const word of words) {
        const testLine = line ? `${line} ${word}` : word;
        if (ctx.measureText(testLine).width > maxW) {
          ctx.fillText(line, width / 2, y);
          line = word;
          y += 44;
        } else {
          line = testLine;
        }
      }
      if (line) {
        ctx.fillText(line, width / 2, y);
        y += 46;
      }
    }

    // Divider heart
    ctx.fillStyle = "#c9a45c";
    ctx.font = "34px Georgia, serif";
    ctx.fillText("— ♥ —", width / 2, height - 290);

    // Signature
    ctx.fillStyle = "#5c0f1e";
    ctx.font = "italic 36px Georgia, serif";
    ctx.fillText(`Forever yours, ${config.yourName}`, width / 2, height - 220);

    return await new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve({ ok: false, error: "Unable to create card file." });
          return;
        }
        triggerDownload(blob, `happy-16th-birthday-prachi-card.png`);
        resolve({ ok: true });
      }, "image/png");
    });
  } catch {
    return { ok: false, error: "Could not export birthday card in this browser." };
  }
}

export function exportWishReplyText(wishText: string, girlName: string): void {
  const content = [
    `${girlName}'s 16th Birthday Wish Keepsake`,
    `Saved locally on ${new Date().toLocaleDateString()}`,
    "----------------------------------------",
    wishText.trim(),
    "",
  ].join("\n");
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  triggerDownload(blob, "prachi-16th-birthday-wish.txt");
}

/**
 * Generates and downloads an individual vintage Polaroid PNG locally on canvas
 * (with warm ivory paper frame, subtle tape accent, and handwritten caption).
 */
export async function exportPolaroidCardPng(
  photo: PhotoItem
): Promise<{ ok: boolean; error?: string }> {
  try {
    const isLandscape = photo.aspectMode === "landscape";
    const isSquare = photo.aspectMode === "square";
    const width = isLandscape ? 1120 : 880;
    const padX = 48;
    const padTop = 52;
    const padBottom = 188;
    const frameW = width - padX * 2;
    const frameH = isLandscape
      ? Math.round(frameW * 0.62)
      : isSquare
      ? frameW
      : Math.round(frameW * 1.18);
    const height = padTop + frameH + padBottom;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { ok: false, error: "Canvas export is unavailable in this browser." };

    // Warm ivory or midnight Polaroid paper
    const paperHex = photo.paperColor || "#f6efe2";
    const isDarkPaper = paperHex.toLowerCase() === "#1c070c" || paperHex.toLowerCase() === "#20090f";
    ctx.fillStyle = paperHex;
    ctx.fillRect(0, 0, width, height);

    // Subtle paper edge aging
    ctx.strokeStyle = isDarkPaper ? "#c9a45c" : "#cbb692";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, width - 4, height - 4);

    // Decorative tape at top centre
    ctx.save();
    ctx.translate(width / 2, 18);
    ctx.rotate(0.03);
    ctx.fillStyle = "rgba(216, 196, 154, 0.85)";
    ctx.fillRect(-75, -14, 150, 32);
    ctx.restore();

    // Inner photo frame
    const img = await loadImageSafe(photo.src);
    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(padX, padTop, frameW, frameH);
      ctx.clip();

      if (photo.objectFit === "contain") {
        ctx.fillStyle = "#1c070b";
        ctx.fillRect(padX, padTop, frameW, frameH);
        const scale = Math.min(frameW / img.width, frameH / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, padX + (frameW - dw) / 2, padTop + (frameH - dh) / 2, dw, dh);
      } else {
        const scale = Math.max(frameW / img.width, frameH / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const dx = padX + (frameW - dw) / 2;
        const dy = padTop + (frameH - dh) * 0.28;
        ctx.drawImage(img, dx, dy, dw, dh);
      }
      ctx.restore();
    } else {
      drawPlaceholderArtFrame(ctx, padX, padTop, frameW, frameH, photo);
    }

    // Fine photo border
    ctx.strokeStyle = "rgba(59, 18, 25, 0.16)";
    ctx.lineWidth = 2;
    ctx.strokeRect(padX, padTop, frameW, frameH);

    // Handwritten caption on thick bottom margin
    ctx.fillStyle = isDarkPaper ? "#f3e6e0" : "#3b1219";
    ctx.textAlign = "center";
    ctx.font = "italic 36px Georgia, serif";
    const words = (photo.caption || photo.label).split(" ");
    const lines: string[] = [];
    let current = "";
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > frameW - 24) {
        if (current) lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    let textY = padTop + frameH + 74;
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, width / 2, textY);
      textY += 44;
    }

    // Small antique gold signature mark
    ctx.fillStyle = isDarkPaper ? "#e8a7b5" : "#8b1a2b";
    ctx.font = "18px Courier New, monospace";
    ctx.fillText("PRACHI · SWEET SIXTEEN ♥", width / 2, height - 30);

    const safeSlug = (photo.label || photo.id)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    return await new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve({ ok: false, error: "Unable to create Polaroid PNG." });
          return;
        }
        triggerDownload(blob, `prachi-polaroid-${safeSlug || "memory"}.png`);
        resolve({ ok: true });
      }, "image/png");
    });
  } catch {
    return { ok: false, error: "Could not export Polaroid in this browser." };
  }
}
