import { calculateFitScale, calculateRenderGeometry } from "./fit";
import type { BackgroundMode, ExportFormat, ImageAsset, ImageTransform } from "../types/editor";

export interface RenderOptions {
  width: number;
  height: number;
  image: ImageAsset;
  transform: ImageTransform;
  backgroundMode: BackgroundMode;
  backgroundColor: string;
  format?: ExportFormat;
}

function drawCenteredImage(context: CanvasRenderingContext2D, options: RenderOptions) {
  const { image, transform, width, height } = options;
  const geometry = calculateRenderGeometry(image.width, image.height, width, height, transform);
  context.save();
  context.translate(geometry.centerX, geometry.centerY);
  context.rotate((transform.rotationDeg * Math.PI) / 180);
  context.drawImage(
    image.source,
    -geometry.renderedWidth / 2,
    -geometry.renderedHeight / 2,
    geometry.renderedWidth,
    geometry.renderedHeight,
  );
  context.restore();
}

// Build one small backdrop per image/aspect ratio, independent of the preview DPR.
// This keeps a 6K export and a phone preview on the same blur radius.
const backdrops = new WeakMap<ImageAsset, { ratio: number; canvas: HTMLCanvasElement }>();

function layer(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not create an export canvas.");
  return context;
}

// Two passes of the same small binomial kernel, using only Canvas 2D compositing.
// Each pass consumes its padded edges so no transparent border bleeds into the result.
const weights = [1, 8, 28, 56, 70, 56, 28, 8, 1];
const padding = weights.length - 1;

function soften(source: HTMLCanvasElement, horizontal: boolean) {
  const out = layer(
    source.width - (horizontal ? padding : 0),
    source.height - (horizontal ? 0 : padding),
  );
  let total = 0;
  for (const [offset, weight] of weights.entries()) {
    total += weight;
    // The source is opaque. Blend the next sample into the running weighted mean.
    out.globalAlpha = weight / total;
    out.drawImage(source, horizontal ? -offset : 0, horizontal ? 0 : -offset);
  }
  out.globalAlpha = 1;
  return out;
}

function blurredBackground({ image, width, height }: RenderOptions) {
  const ratio = width / height;
  const cached = backdrops.get(image);
  if (cached?.ratio === ratio) return cached.canvas;
  const side = 40;
  const source = layer(
    Math.round(side * Math.max(1, ratio)) + padding,
    Math.round(side * Math.max(1, 1 / ratio)) + padding,
  );
  const { width: w, height: h } = source.canvas;
  const scale = calculateFitScale(image.width, image.height, w, h, "cover");
  source.fillStyle = "#0b0f14";
  source.fillRect(0, 0, w, h);
  source.drawImage(
    image.source,
    (w - image.width * scale) / 2,
    (h - image.height * scale) / 2,
    image.width * scale,
    image.height * scale,
  );

  const background = soften(soften(source.canvas, true).canvas, false);
  const { canvas } = background;
  background.fillStyle = "rgba(0,0,0,0.26)";
  background.fillRect(0, 0, canvas.width, canvas.height);
  backdrops.set(image, { ratio, canvas });
  return canvas;
}

export function renderWallpaper(context: CanvasRenderingContext2D, options: RenderOptions) {
  const { width, height, backgroundMode, backgroundColor } = options;
  context.clearRect(0, 0, width, height);
  if (
    backgroundMode === "solid" ||
    (backgroundMode === "transparent" && options.format === "jpeg")
  ) {
    context.fillStyle = backgroundMode === "solid" ? backgroundColor : "#ffffff";
    context.fillRect(0, 0, width, height);
  } else if (backgroundMode === "blur") {
    context.drawImage(blurredBackground(options), 0, 0, width, height);
  }
  drawCenteredImage(context, options);
}

export function renderGuides(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  safeInsets: { top: number; right: number; bottom: number; left: number },
) {
  context.save();
  context.strokeStyle = "#9eff00";
  context.lineWidth = Math.max(2, width / 600);
  context.setLineDash([width / 80, width / 120]);
  context.strokeRect(
    safeInsets.left,
    safeInsets.top,
    width - safeInsets.left - safeInsets.right,
    height - safeInsets.top - safeInsets.bottom,
  );
  context.restore();
}
