import {
  BatteryFull,
  Signal,
  Wifi,
  Camera,
  Eye,
  Flashlight,
  Hand,
  Maximize2,
  Minimize2,
  Monitor,
  Move,
  RotateCw,
  ZoomIn,
} from "lucide-react";
import type { CSSProperties } from "react";
import { orientRect } from "../../core/transforms";
import { useI18n } from "../../i18n/i18n";
import { useEditor } from "../../state/editor-context";
import { Segmented } from "../ui";
import { WallpaperCanvas } from "./WallpaperCanvas";

function pct(value: number, total: number) {
  return `${(value / total) * 100}%`;
}

function Cutout() {
  const { t } = useI18n();
  const { profile, orientedDevice, orientation, overlays } = useEditor();
  if (!overlays.enabled || !overlays.cutout || profile.cutout.type === "none") return null;
  const bounds = orientRect(
    profile.cutout.boundsPx,
    profile.display.physicalWidthPx,
    profile.display.physicalHeightPx,
    orientation,
    profile.display.orientation,
  );
  if (!bounds) return null;
  const style = {
    left: pct(bounds.x, orientedDevice.outputWidth),
    top: pct(bounds.y, orientedDevice.outputHeight),
    width: pct(bounds.width, orientedDevice.outputWidth),
    height: pct(bounds.height, orientedDevice.outputHeight),
  };
  const label = t(
    profile.cutout.type === "dynamic-island"
      ? "Dynamic Island area"
      : profile.cutout.type === "notch"
        ? "Notch area"
        : "Cutout area",
  );
  return (
    <div
      className={`device-cutout ${profile.cutout.type}`}
      style={style}
      aria-label={label}
      title={label}
    />
  );
}

function SafeAreaOverlay() {
  const { t } = useI18n();
  const { orientedDevice, overlays, previewMode } = useEditor();
  if (!overlays.enabled || previewMode !== "safe" || !overlays.safeArea) return null;
  const { safeInsets, outputWidth, outputHeight } = orientedDevice;
  return (
    <div
      className="safe-area-overlay"
      style={{
        top: pct(safeInsets.top, outputHeight),
        right: pct(safeInsets.right, outputWidth),
        bottom: pct(safeInsets.bottom, outputHeight),
        left: pct(safeInsets.left, outputWidth),
      }}
    >
      {previewMode === "safe" ? <span>{t("SAFE AREA")}</span> : null}
    </div>
  );
}

function GridOverlay() {
  const { t } = useI18n();
  const { overlays } = useEditor();
  if (!overlays.enabled || !overlays.grid) return null;
  return (
    <div className="grid-overlay" aria-label={t("Composition grid")}>
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}

function PhoneLockOverlay() {
  const { t } = useI18n();
  const { previewMode, overlays, orientedDevice } = useEditor();
  if (!overlays.enabled || previewMode !== "lock") return null;
  return (
    <div className="lock-overlay" aria-label={t("Approximate lock screen overlay")}>
      {overlays.statusBar ? (
        <div className="status-bar">
          <span>9:41</span>
          <span>
            <Signal />
            <Wifi />
            <BatteryFull />
          </span>
        </div>
      ) : null}
      {overlays.clock ? (
        <div className="lock-clock">
          <span>{t("Monday, July 13")}</span>
          <strong>{orientedDevice.activeOrientation === "portrait" ? "9:41" : "09:41"}</strong>
        </div>
      ) : null}
      {overlays.bottomActions && orientedDevice.overlays.bottomActions ? (
        <div className="bottom-actions">
          <span>
            <Flashlight />
          </span>
          <span>
            <Camera />
          </span>
        </div>
      ) : null}
      {overlays.homeIndicator && orientedDevice.overlays.homeIndicator ? (
        <div className="home-indicator" />
      ) : null}
    </div>
  );
}

function MacOverlay() {
  const { t } = useI18n();
  const { profile, previewMode, overlays } = useEditor();
  if (profile.platform !== "macOS" || !overlays.enabled || previewMode === "clean") return null;
  return (
    <div className="mac-overlay">
      {overlays.menuBar ? (
        <div className="menu-bar">
          <strong>Wallpect</strong>
          <span>
            {t("File")}&nbsp;&nbsp; {t("Edit")}&nbsp;&nbsp; {t("View")}
          </span>
          <i>● ◒ ▰&nbsp;&nbsp;9:41</i>
        </div>
      ) : null}
      {overlays.dock ? (
        <div className="dock">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      ) : null}
    </div>
  );
}

export function DevicePreview({
  previewFocused,
  onPreviewFocusChange,
}: {
  previewFocused: boolean;
  onPreviewFocusChange: (focused: boolean) => void;
}) {
  const { t } = useI18n();
  const {
    image,
    profile,
    orientedDevice,
    orientation,
    setOrientation,
    previewMode,
    setPreviewMode,
    frameVisible,
    setFrameVisible,
    showOriginalComposition,
    setShowOriginalComposition,
  } = useEditor();
  const isMac = profile.platform === "macOS";
  const isMacBook = profile.category === "macbook";
  const ratio = orientedDevice.outputWidth / orientedDevice.outputHeight;
  const cornerX = `${(profile.display.cornerRadiusPx / orientedDevice.outputWidth) * 100}%`;
  const cornerY = `${(profile.display.cornerRadiusPx / orientedDevice.outputHeight) * 100}%`;
  const alternateOrientation = profile.supportedOrientations.find(
    (supportedOrientation) => supportedOrientation !== orientation,
  );
  return (
    <main className={`preview-stage${showOriginalComposition ? " is-comparing-original" : ""}`}>
      <div className="stage-toolbar">
        <Segmented
          value={previewMode}
          onChange={setPreviewMode}
          label={t("Preview mode")}
          options={[
            { value: "clean", label: t("Clean") },
            { value: "lock", label: t(isMac ? "Desktop" : "Lock Screen") },
            { value: "safe", label: t("Safe area") },
          ]}
        />
        <div className="stage-toolbar-actions">
          <Segmented
            value={frameVisible ? "frame" : "screen"}
            onChange={(value) => setFrameVisible(value === "frame")}
            label={t("Device frame visibility")}
            options={[
              { value: "frame", label: t("Frame") },
              { value: "screen", label: t("Screen only") },
            ]}
          />
          <button
            type="button"
            className="composition-compare-button compact-button"
            aria-label={t("Compare original composition")}
            aria-pressed={showOriginalComposition}
            title={t("Compare original composition")}
            disabled={!image}
            onClick={() => setShowOriginalComposition(!showOriginalComposition)}
          >
            <Eye size={16} />
            <span>{t(showOriginalComposition ? "Edited" : "Original")}</span>
          </button>
        </div>
      </div>
      <div className="device-viewport">
        <div
          className={`device-scaler ${isMac ? `is-mac ${isMacBook ? "is-macbook" : "is-desktop-mac"}` : profile.category === "ipad" ? "is-ipad" : "is-phone"} is-${orientedDevice.activeOrientation} ${frameVisible ? "has-frame" : "screen-only"}`}
          style={
            {
              "--screen-ratio": ratio,
              "--screen-corner-x": cornerX,
              "--screen-corner-y": cornerY,
            } as CSSProperties
          }
        >
          <div className="device-shell">
            <div className="screen-bezel">
              <div className="device-screen">
                <WallpaperCanvas />
                {image && (
                  <>
                    <GridOverlay />
                    <SafeAreaOverlay />
                    {isMac ? <MacOverlay /> : <PhoneLockOverlay />}
                    <Cutout />
                  </>
                )}
              </div>
            </div>
            {isMac && !isMacBook && frameVisible ? (
              <div className="computer-chin">
                <span>
                  <Monitor size={14} />
                </span>
              </div>
            ) : null}
            {isMac && !isMacBook && frameVisible ? (
              <div className="computer-stand">
                <i />
              </div>
            ) : null}
            {isMacBook && frameVisible ? (
              <div className="laptop-base">
                <i />
              </div>
            ) : null}
            {!isMac && frameVisible ? (
              <>
                <i className="side-button left" />
                <i className="side-button right" />
              </>
            ) : null}
          </div>
        </div>
      </div>
      <div className={`stage-hint${showOriginalComposition ? " is-comparing" : ""}`}>
        {showOriginalComposition ? (
          <>
            <Eye size={17} />
            <strong>{t("Original composition")}</strong>
            <span>{t("Preview only — edited values and export remain unchanged.")}</span>
          </>
        ) : (
          <>
            <Hand size={17} />
            <span>{t("Drag to reposition")}</span>
            <ZoomIn size={17} />
            <span>{t("Scroll or pinch to zoom")}</span>
            <Move size={17} />
            <span>{t("Arrow keys to nudge")}</span>
          </>
        )}
      </div>
      {alternateOrientation ? (
        <button
          type="button"
          className="preview-orientation-button compact-button"
          aria-label={t("Switch preview to {orientation}", {
            orientation: t(alternateOrientation === "portrait" ? "Portrait" : "Landscape"),
          })}
          title={t("Switch preview to {orientation}", {
            orientation: t(alternateOrientation === "portrait" ? "Portrait" : "Landscape"),
          })}
          onClick={() => setOrientation(alternateOrientation)}
        >
          <RotateCw size={17} aria-hidden="true" />
          <span>{t(alternateOrientation === "portrait" ? "Portrait" : "Landscape")}</span>
        </button>
      ) : null}
      <button
        type="button"
        className="preview-focus-button compact-button"
        aria-label={t(previewFocused ? "Return to editor" : "Focus preview")}
        aria-pressed={previewFocused}
        aria-keyshortcuts={previewFocused ? "Escape" : undefined}
        title={t(
          previewFocused ? "Return to editor" : "Enlarge the preview and hide editing panels.",
        )}
        onClick={() => onPreviewFocusChange(!previewFocused)}
      >
        {previewFocused ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        <span>{t(previewFocused ? "Return to editor" : "Focus preview")}</span>
        {previewFocused ? <kbd aria-hidden="true">Esc</kbd> : null}
      </button>
    </main>
  );
}
