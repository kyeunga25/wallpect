import { describe, expect, it } from "vitest";
import { compositionFor, matchGoal } from "../../src/core/composition-assistant";
import { calculateCoverage, calculateRenderGeometry, zoomAround } from "../../src/core/fit";
import { orientDevice } from "../../src/core/transforms";
import { deviceProfiles } from "../../src/data/devices";
import { DEFAULT_TRANSFORM } from "../../src/types/editor";

describe("layout proposals", () => {
  it("keeps the full image inside estimated insets across every device and orientation", () => {
    for (const profile of deviceProfiles) {
      for (const direction of profile.supportedOrientations) {
        const device = orientDevice(profile, direction);
        const { outputWidth: w, outputHeight: h, safeInsets: insets } = device;
        for (const [iw, ih] of [
          [4000, 3000],
          [1800, 4000],
          [8000, 800],
        ]) {
          const next = compositionFor("clear", iw, ih, device);
          const g = calculateRenderGeometry(iw, ih, w, h, next);
          expect(next.scale).toBeGreaterThanOrEqual(0.25);
          expect(g.centerX - g.renderedWidth / 2).toBeGreaterThanOrEqual(insets.left - 0.001);
          expect(g.centerX + g.renderedWidth / 2).toBeLessThanOrEqual(w - insets.right + 0.001);
          expect(g.centerY - g.renderedHeight / 2).toBeGreaterThanOrEqual(insets.top - 0.001);
          expect(g.centerY + g.renderedHeight / 2).toBeLessThanOrEqual(h - insets.bottom + 0.001);
          expect(calculateCoverage(iw, ih, w, h, next).crop).toBeCloseTo(0);
        }
      }
    }
  });

  it("distinguishes empty canvas from image clipping", () => {
    expect(calculateCoverage(100, 100, 100, 100, { ...DEFAULT_TRANSFORM, scale: 0.5 })).toEqual({
      crop: 0,
      uncovered: 75,
    });
    expect(calculateCoverage(100, 100, 100, 100, { ...DEFAULT_TRANSFORM, scale: 2 })).toEqual({
      crop: 75,
      uncovered: 0,
    });
    const rotated = calculateCoverage(100, 100, 100, 100, {
      ...DEFAULT_TRANSFORM,
      rotationDeg: 45,
    });
    expect(rotated.crop).toBeCloseTo(17.16);
    expect(rotated.uncovered).toBeCloseTo(rotated.crop);
  });

  it("keeps the original point under a moving pinch center at the zoom limit", () => {
    const next = zoomAround(
      { ...DEFAULT_TRANSFORM, scale: 2, translateY: 0.1 },
      8,
      { x: 0.2, y: 0.2 },
      { x: 0.25, y: 0.3 },
    );
    expect(next.scale).toBe(4);
    expect(next.translateX).toBeCloseTo(-0.15);
    expect(next.translateY).toBeCloseTo(0.1);
  });

  it.each([
    ["不要裁切", "contain"],
    ["唔好裁走幅相", "contain"],
    ["不要留白", "cover"],
    ["铺满屏幕", "cover"],
    ["避開時鐘", "clear"],
    ["no crop", "contain"],
    ["no borders", "cover"],
    ["unknown", null],
  ])("matches %s with the same local rules", (request, expected) => {
    expect(matchGoal(request!)).toBe(expected);
  });
});
