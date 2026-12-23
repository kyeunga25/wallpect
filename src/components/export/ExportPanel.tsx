import { CheckCircle2, Download, FileImage, LoaderCircle } from "lucide-react";
import { useMemo, useState } from "react";
import {
  downloadBlob,
  ensureFilenameExtension,
  exportWallpaper,
  generateFilename,
} from "../../core/export";
import {
  calculateImageEnlargement,
  formatImageEnlargement,
  getImageResolutionSummary,
} from "../../core/image-quality";
import { useI18n } from "../../i18n/i18n";
import { useEditor } from "../../state/editor-context";
import type { ExportFormat } from "../../types/editor";
import { PanelSection, RangeControl, Segmented } from "../ui";

function formatBytes(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function ExportPanel({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const {
    profile,
    orientedDevice,
    orientation,
    image,
    loading,
    transform,
    backgroundMode,
    backgroundColor,
    exportSettings,
    setExportSettings,
    setAnnouncement,
  } = useEditor();
  const [state, setState] = useState<"idle" | "working" | "done" | "error">("idle");
  const [result, setResult] = useState<{ key: string; message: string } | null>(null);
  const resultKey = JSON.stringify([
    image?.previewUrl,
    profile.id,
    orientation,
    transform,
    backgroundMode,
    backgroundColor,
    exportSettings,
  ]);
  const defaultFilename = useMemo(
    () =>
      generateFilename(
        profile.slug,
        orientation,
        orientedDevice.outputWidth,
        orientedDevice.outputHeight,
        exportSettings.format,
      ),
    [
      exportSettings.format,
      orientation,
      orientedDevice.outputHeight,
      orientedDevice.outputWidth,
      profile.slug,
    ],
  );
  const imageEnlargement = image
    ? calculateImageEnlargement(
        image.width,
        image.height,
        orientedDevice.outputWidth,
        orientedDevice.outputHeight,
        transform,
      )
    : null;
  const imageResolution =
    imageEnlargement === null ? null : getImageResolutionSummary(imageEnlargement);
  const formattedEnlargement =
    imageEnlargement === null ? null : formatImageEnlargement(imageEnlargement);

  function setFormat(format: ExportFormat) {
    setResult(null);
    if (state !== "working") setState("idle");
    setExportSettings((current) => ({
      ...current,
      format,
      filename: ensureFilenameExtension(current.filename || defaultFilename, format),
    }));
  }

  async function download() {
    if (!image) return;
    setState("working");
    setResult(null);
    try {
      const blob = await exportWallpaper({
        width: orientedDevice.outputWidth,
        height: orientedDevice.outputHeight,
        image,
        transform,
        backgroundMode,
        backgroundColor,
        format: exportSettings.format,
        quality: exportSettings.quality,
        includeGuides: exportSettings.includeGuides,
        safeInsets: orientedDevice.safeInsets,
      });
      const filename = ensureFilenameExtension(
        exportSettings.filename || defaultFilename,
        exportSettings.format,
      );
      downloadBlob(blob, filename);
      const message = t("{filename} exported at {width} × {height} ({size}).", {
        filename,
        width: orientedDevice.outputWidth,
        height: orientedDevice.outputHeight,
        size: formatBytes(blob.size),
      });
      setResult({ key: resultKey, message });
      setState("done");
      setAnnouncement(message);
    } catch (reason) {
      const message = t(
        reason instanceof Error ? reason.message : "The wallpaper could not be exported.",
      );
      setResult({ key: resultKey, message });
      setState("error");
    }
  }

  const content = (
    <>
      <div className="export-resolution">
        <FileImage />
        <span>
          <small>{t("Exact output")}</small>
          <strong>
            {orientedDevice.outputWidth} × {orientedDevice.outputHeight} px
          </strong>
          {imageResolution ? (
            <small aria-label={t("Image resolution")}>
              {t("Source image")} · {t(imageResolution.label)}
              {formattedEnlargement ? ` · ${formattedEnlargement}` : ""}
            </small>
          ) : null}
        </span>
      </div>
      <button
        type="button"
        className="primary-button"
        disabled={!image || loading || state === "working"}
        onClick={() => void download()}
      >
        {state === "working" ? <LoaderCircle className="spin" /> : <Download />}{" "}
        {t(state === "working" ? "Preparing…" : "Download wallpaper")}
      </button>
      {backgroundMode === "transparent" && exportSettings.format === "jpeg" && (
        <p className="control-help">
          {t("JPEG uses a white background. Choose PNG to keep transparency.")}
        </p>
      )}
      {exportSettings.includeGuides && (
        <p className="control-help">
          {t("The dashed safe-area outline will be saved in the image.")}
        </p>
      )}
      {result?.key === resultKey ? (
        <p className={`export-result ${state}`} role="status">
          {state === "done" ? <CheckCircle2 /> : null}
          {result.message}
        </p>
      ) : null}
      <details className="disclosure export-options" open={compact || undefined}>
        <summary>
          <strong>{t("Export options")}</strong>
          <small>
            {exportSettings.format.toUpperCase()} · {t("Format, filename, and guides")}
          </small>
        </summary>
        <div className="disclosure-body export-options-body">
          <Segmented<ExportFormat>
            value={exportSettings.format}
            onChange={setFormat}
            label={t("Export format")}
            options={[
              { value: "png", label: "PNG" },
              { value: "jpeg", label: "JPEG" },
            ]}
          />
          {exportSettings.format !== "png" ? (
            <RangeControl
              label={t("Quality")}
              value={exportSettings.quality * 100}
              min={40}
              max={100}
              step={1}
              unit="%"
              onChange={(quality) =>
                setExportSettings((current) => ({ ...current, quality: quality / 100 }))
              }
            />
          ) : null}
          <label className="text-field">
            <span>{t("Filename")}</span>
            <input
              value={exportSettings.filename}
              onChange={(event) =>
                setExportSettings((current) => ({ ...current, filename: event.target.value }))
              }
              onBlur={() =>
                setExportSettings((current) => ({
                  ...current,
                  filename: ensureFilenameExtension(current.filename, current.format),
                }))
              }
            />
          </label>
          <label className="guide-checkbox">
            <input
              type="checkbox"
              checked={exportSettings.includeGuides}
              onChange={(event) =>
                setExportSettings((current) => ({
                  ...current,
                  includeGuides: event.target.checked,
                }))
              }
            />
            <span>{t("Export preview with safe-area guides")}</span>
          </label>
        </div>
      </details>
      <p className="export-tip">
        {t(
          profile.platform === "macOS"
            ? "After downloading, choose it in System Settings → Wallpaper."
            : "After downloading, choose it in Photos or Settings → Wallpaper. The system may still apply Extend or Perspective effects.",
        )}
      </p>
    </>
  );

  return compact ? (
    <div className="export-panel compact">{content}</div>
  ) : (
    <PanelSection title={t("Export")} className="export-panel">
      {content}
    </PanelSection>
  );
}
