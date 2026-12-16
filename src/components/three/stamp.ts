import * as THREE from "three";

/**
 * The engraving artwork of the bullion bar is painted onto canvases so the
 * scene ships with no external texture assets. The artwork is deliberately
 * minimal — a hallmark, a wordmark, a rule and the purity line — so it stays
 * crisp when the bar is seen at a shallow angle.
 */

const INK = "rgba(30, 19, 2, 0.96)";
const INK_SOFT = "rgba(30, 19, 2, 0.68)";
const INK_FAINT = "rgba(30, 19, 2, 0.42)";
const RIM = "rgba(255, 248, 222, 0.46)";
const FAMILY = "'Vazirmatn Variable', Vazirmatn, 'Segoe UI', system-ui, sans-serif";

/**
 * Uppercase type sits above the em-box centre, so anchors are nudged down by
 * this factor to make `y` mean the optical centre of the engraved word.
 */
const CAP_BIAS = 0.2;

/**
 * The engraving is minified roughly five times under the hero camera, so
 * hairlines are painted several canvas pixels thick to survive mipmapping.
 */
const HAIRLINE = 8;

type Align = "center" | "left" | "right";

type TextOptions = {
  value: string;
  x: number;
  y: number;
  size: number;
  weight?: number;
  tracking?: number;
  align?: Align;
  color?: string;
  rim?: boolean;
};

const repaints: Array<() => void> = [];
const previews: HTMLCanvasElement[] = [];
let fontRepaintDone = false;

function fontOf(weight: number, size: number) {
  return `${weight} ${size}px ${FAMILY}`;
}

/**
 * Draws letters with manual tracking (canvas `letterSpacing` is not available
 * everywhere) and offsets a dim highlight to the lower right of every stroke,
 * so the type reads as cut into the metal instead of painted onto it.
 */
function engravedText(context: CanvasRenderingContext2D, options: TextOptions) {
  context.font = fontOf(options.weight ?? 600, options.size);
  const y = options.y + options.size * CAP_BIAS;

  const glyphs = Array.from(options.value);
  const widths = glyphs.map((glyph) => context.measureText(glyph).width);
  const tracking = options.tracking ?? 0;
  const total =
    widths.reduce((sum, width) => sum + width, 0) + tracking * Math.max(0, glyphs.length - 1);
  const start =
    options.align === "left"
      ? options.x
      : options.align === "right"
        ? options.x - total
        : options.x - total / 2;

  const run = (shift: number) => {
    let cursor = start;
    for (let index = 0; index < glyphs.length; index += 1) {
      context.fillText(glyphs[index], cursor + widths[index] / 2 + shift, y + shift);
      cursor += widths[index] + tracking;
    }
  };

  if (options.rim !== false) {
    context.fillStyle = RIM;
    run(Math.max(3, options.size * 0.04));
  }
  context.fillStyle = options.color ?? INK;
  run(0);
}

function roundedPath(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  context.moveTo(x + r, y);
  context.lineTo(x + width - r, y);
  context.arcTo(x + width, y, x + width, y + r, r);
  context.lineTo(x + width, y + height - r);
  context.arcTo(x + width, y + height, x + width - r, y + height, r);
  context.lineTo(x + r, y + height);
  context.arcTo(x, y + height, x, y + height - r, r);
  context.lineTo(x, y + r);
  context.arcTo(x, y, x + r, y, r);
  context.closePath();
}

/** Ingot hallmark, the same silhouette the navigation mark uses. */
function hallmark(context: CanvasRenderingContext2D, cx: number, cy: number, width: number) {
  const scale = width / 18;
  const outline = () => {
    context.beginPath();
    context.moveTo(3, 8.5);
    context.lineTo(6.2, 15);
    context.lineTo(17.8, 15);
    context.lineTo(21, 8.5);
    context.lineTo(18, 5);
    context.lineTo(6, 5);
    context.closePath();
  };

  context.save();
  context.translate(cx, cy);
  context.scale(scale, scale);
  context.translate(-12, -10);

  const bevel = HAIRLINE / scale;
  context.translate(bevel / 2, bevel / 2);
  context.fillStyle = RIM;
  outline();
  context.fill();
  context.translate(-bevel / 2, -bevel / 2);

  context.fillStyle = INK;
  outline();
  context.fill();

  context.strokeStyle = RIM;
  context.lineWidth = HAIRLINE / 2.2 / scale;
  context.beginPath();
  context.moveTo(8.6, 12);
  context.lineTo(15.4, 12);
  context.stroke();
  context.restore();
}

function rule(context: CanvasRenderingContext2D, cx: number, y: number, half: number) {
  context.save();
  context.strokeStyle = INK_FAINT;
  context.lineWidth = HAIRLINE;
  context.beginPath();
  context.moveTo(cx - half, y);
  context.lineTo(cx - 74, y);
  context.moveTo(cx + 74, y);
  context.lineTo(cx + half, y);
  context.stroke();

  context.fillStyle = INK_SOFT;
  context.beginPath();
  context.moveTo(cx, y - 25);
  context.lineTo(cx + 25, y);
  context.lineTo(cx, y + 25);
  context.lineTo(cx - 25, y);
  context.closePath();
  context.fill();
  context.restore();
}

function ruleLine(
  context: CanvasRenderingContext2D,
  y: number,
  from: number,
  to: number,
  color: string,
) {
  context.strokeStyle = color;
  context.lineWidth = HAIRLINE;
  context.beginPath();
  context.moveTo(from, y);
  context.lineTo(to, y);
  context.stroke();
}

/** Top face of the bar: the hallmark engraving. */
function paintTopFace(context: CanvasRenderingContext2D) {
  const width = 2048;
  const height = 856;
  const cx = width / 2;

  context.strokeStyle = INK_FAINT;
  context.lineWidth = HAIRLINE;
  context.beginPath();
  roundedPath(context, 52, 52, width - 104, height - 104, 28);
  context.stroke();

  hallmark(context, cx, 213, 200);

  engravedText(context, { value: "GOLEDIX", x: cx, y: 396, size: 236, weight: 700, tracking: 60 });

  rule(context, cx, 558, 320);

  engravedText(context, {
    value: "FINE GOLD · 999.9",
    x: cx,
    y: 676,
    size: 66,
    weight: 500,
    tracking: 24,
    color: INK_SOFT,
  });
}

/** Long faces of the bar: brand above a rule, purity below. */
function paintSideFace(context: CanvasRenderingContext2D) {
  const width = 2048;
  const height = 436;

  engravedText(context, {
    value: "GOLEDIX",
    x: 150,
    y: 126,
    size: 126,
    weight: 700,
    tracking: 34,
    align: "left",
  });

  ruleLine(context, 236, 150, width - 150, INK_SOFT);

  engravedText(context, {
    value: "FINE GOLD 999.9",
    x: width - 150,
    y: 322,
    size: 82,
    weight: 500,
    tracking: 18,
    color: INK_SOFT,
    align: "right",
  });
}

function makeStamp(
  width: number,
  height: number,
  paint: (context: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");

  if (context) {
    const repaint = () => {
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.clearRect(0, 0, width, height);
      paint(context);
    };
    repaint();
    repaints.push(repaint);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  previews.push(canvas);
  return texture;
}

/** The variable font may still be loading during the first frames — redraw once it is ready. */
function ensureFontLoaded() {
  if (fontRepaintDone || typeof document === "undefined" || !document.fonts) return;
  fontRepaintDone = true;
  document.fonts
    .load(fontOf(700, 200), "GOLEDIX 0123456789.")
    .then(() => repaints.forEach((repaint) => repaint()))
    .catch(() => undefined);
}

let topStamp: THREE.CanvasTexture | null = null;
let sideStamp: THREE.CanvasTexture | null = null;

export function getTopStampTexture(): THREE.CanvasTexture {
  if (!topStamp) {
    topStamp = makeStamp(2048, 856, paintTopFace);
    ensureFontLoaded();
  }
  return topStamp;
}

export function getSideStampTexture(): THREE.CanvasTexture {
  if (!sideStamp) {
    sideStamp = makeStamp(2048, 436, paintSideFace);
    ensureFontLoaded();
  }
  return sideStamp;
}

// Dev-only hook so the local screenshot harness can inspect the engraving artwork.
if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
  (window as Window & { __glxStamps?: HTMLCanvasElement[] }).__glxStamps = previews;
}
