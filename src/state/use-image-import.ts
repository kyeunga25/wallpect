import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { decodeImageFile } from "../core/image-decoder";
import { useI18n } from "../i18n/i18n";
import type { ImageAsset } from "../types/editor";
import type { MobileTab } from "./editor-context";

// Own the pending decode above the panels. Mobile tabs can unmount mid-import.
export function useImageImport(
  setImage: (image: ImageAsset | null) => boolean,
  setMobileTab: (tab: MobileTab) => void,
  announce: (text: string) => void,
) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<File | null>(null);
  const loadImage = useCallback(
    async (file?: File) => {
      if (!file || pending.current) return;
      pending.current = file;
      setLoading(true);
      setError("");
      try {
        const asset = await decodeImageFile(file);
        if (pending.current !== file) {
          if (asset.objectUrl) URL.revokeObjectURL(asset.objectUrl);
          return;
        }
        const replaced = setImage(asset);
        setMobileTab("adjust");
        announce(
          t(
            replaced
              ? "{name} loaded locally. Composition reset for the new image."
              : "{name} loaded locally.",
            { name: file.name },
          ),
        );
      } catch (reason) {
        if (pending.current !== file) return;
        setError(reason instanceof Error ? reason.message : "The image could not be loaded.");
        setMobileTab("image");
      } finally {
        if (pending.current === file) {
          pending.current = null;
          setLoading(false);
        }
      }
    },
    [setImage, setMobileTab, announce, t],
  );

  const removeImage = useCallback(() => {
    setImage(null);
    setError("");
    setMobileTab("image");
    announce(t("Image removed. Composition cleared."));
  }, [setImage, setMobileTab, announce, t]);

  const receive = useEffectEvent((file: File) => void loadImage(file));
  useEffect(() => {
    function drag(event: DragEvent) {
      if (!event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      if (event.type !== "drop" || document.querySelector("dialog[open]")) return;
      const file = event.dataTransfer.files[0];
      if (file) receive(file);
    }
    window.addEventListener("dragover", drag);
    window.addEventListener("drop", drag);
    return () => {
      pending.current = null;
      window.removeEventListener("dragover", drag);
      window.removeEventListener("drop", drag);
    };
  }, []);
  return { loading, error, loadImage, removeImage };
}
