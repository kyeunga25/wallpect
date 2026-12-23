import { LockKeyhole, Replace, Trash2, UploadCloud } from "lucide-react";
import { useId, useRef } from "react";
import { SUPPORTED_IMAGE_TYPES } from "../../core/image-decoder";
import { useI18n } from "../../i18n/i18n";
import { useEditor } from "../../state/editor-context";
import { PanelSection } from "../ui";

function formatBytes(bytes: number, bundledDemo: string) {
  if (!bytes) return bundledDemo;
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.round(bytes / 1024)} KB`;
}

export function UploadPanel() {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useI18n();
  const { image, loading, error, loadImage, removeImage } = useEditor();
  return (
    <PanelSection title={t("Image")} className="upload-section">
      <input
        ref={inputRef}
        id={inputId}
        className="visually-hidden"
        type="file"
        disabled={loading}
        accept={[...SUPPORTED_IMAGE_TYPES].join(",")}
        aria-label={t("Choose an image")}
        tabIndex={-1}
        onChange={(event) => {
          void loadImage(event.target.files?.[0]);
          event.target.value = "";
        }}
        aria-describedby={error ? `${inputId}-error` : undefined}
      />
      {image ? (
        <div className="image-summary">
          <div className="image-thumb" aria-hidden="true" style={{ overflow: "hidden" }}>
            <img
              src={image.previewUrl}
              alt=""
              style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <div className="image-meta">
            <strong title={image.name}>{image.name}</strong>
            <span>
              {image.width} × {image.height}
            </span>
            <span>{formatBytes(image.size, t("Bundled demo"))}</span>
          </div>
          <button
            className="compact-button"
            type="button"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
          >
            <Replace size={15} />{" "}
            {t(loading ? "Processing image…" : image.isDemo ? "Choose photo" : "Replace")}
          </button>
          <button
            className="icon-button danger"
            type="button"
            aria-label={t("Remove image")}
            title={t("Remove image")}
            disabled={loading}
            onClick={removeImage}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ) : (
        <div className="drop-zone" aria-busy={loading}>
          <UploadCloud />
          <strong>{t("Drop an image here")}</strong>
          <span>{t("PNG, JPEG or WebP · Up to 30 MB")}</span>
          <button type="button" disabled={loading} onClick={() => inputRef.current?.click()}>
            {loading ? t("Processing image…") : t("Browse files")}
          </button>
        </div>
      )}
      {error ? (
        <p className="field-error" id={`${inputId}-error`} role="alert">
          {t(error)}
        </p>
      ) : null}
      <p className="privacy-note">
        <LockKeyhole size={14} /> {t("Choose or drop an image. It stays in this browser.")}
      </p>
    </PanelSection>
  );
}
