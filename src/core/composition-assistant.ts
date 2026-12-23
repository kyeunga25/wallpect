import { calculateFitScale } from "./fit";
import { initialComposition, type ImageTransform } from "../types/editor";
import type { OrientedDevice } from "../types/device";

export const goals = ["cover", "contain", "clear"] as const;
export type Goal = (typeof goals)[number];

// Fit the whole image inside the estimated usable rectangle. Leave extra headroom
// for the mock clock and lower controls on phones and tablets.
export function compositionFor(
  goal: Goal,
  width: number,
  height: number,
  device: OrientedDevice,
): ImageTransform {
  if (goal !== "clear") return initialComposition(goal);
  const fit = initialComposition("contain");
  const { outputWidth: w, outputHeight: h, safeInsets: insets } = device;
  const desktop = device.platform === "macOS";
  const top = Math.max(insets.top, h * (desktop ? 0.06 : 0.34));
  const bottom = Math.max(insets.bottom, h * (desktop ? 0.13 : 0.2));
  const scale = calculateFitScale(
    width,
    height,
    w - insets.left - insets.right,
    h - top - bottom,
    "contain",
  );
  return {
    ...fit,
    scale: scale / calculateFitScale(width, height, w, h, "contain"),
    translateX: (insets.left - insets.right) / (2 * w),
    translateY: (top - bottom) / (2 * h),
  };
}

export function matchGoal(text: string): Goal | null {
  const query = text.normalize("NFKC").toLowerCase().trim();
  if (
    /時鐘|时钟|時間|时间|安全|遮擋|遮挡|選單列|菜单栏|留位|留空|\b(?:clock|time|safe|dock|menu bar|headroom)\b/.test(
      query,
    )
  )
    return "clear";
  if (
    /完整|全圖|全图|整張|整张|不裁|不要裁|唔裁|唔好裁|免裁|whole|entire|no crop|without cropping|\bfit\b/.test(
      query,
    )
  )
    return "contain";
  if (
    /填滿|填满|滿版|满版|全螢幕|全屏|鋪滿|铺满|不要留白|唔要留白|\b(?:cover|fill|edge[- ]to[- ]edge|no borders)\b/.test(
      query,
    )
  )
    return "cover";
  return null;
}
