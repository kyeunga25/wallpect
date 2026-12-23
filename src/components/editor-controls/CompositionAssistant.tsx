import { useEffect, useId, useMemo, useRef, useState } from "react";
import { WandSparkles, X } from "lucide-react";
import { compositionFor, goals, matchGoal, type Goal } from "../../core/composition-assistant";
import { calculateCoverage } from "../../core/fit";
import { renderWallpaper } from "../../core/renderer";
import { useI18n } from "../../i18n/i18n";
import { useEditor } from "../../state/editor-context";
import type { ImageAsset } from "../../types/editor";

const labels = { cover: "Fill", contain: "Fit", clear: "Leave room" };
const explanations = {
  cover: "Fill the screen. Edges may be cropped.",
  contain: "Keep the entire image. Choose a background for any gaps.",
  clear: "Keep the image away from estimated system controls. Check the preview on your device.",
};

function Option({
  goal,
  image,
  selected,
  choose,
}: {
  goal: Goal;
  image: ImageAsset;
  selected: boolean;
  choose: () => void;
}) {
  const { t } = useI18n();
  const {
    orientedDevice,
    backgroundColor,
    backgroundMode,
    exportSettings: { format },
  } = useEditor();
  const ref = useRef<HTMLCanvasElement>(null);
  const { outputWidth: w, outputHeight: h } = orientedDevice;
  const transform = useMemo(
    () => compositionFor(goal, image.width, image.height, orientedDevice),
    [goal, image, orientedDevice],
  );
  const { crop, uncovered } = calculateCoverage(image.width, image.height, w, h, transform);
  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!context || !canvas) return;
    context.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    renderWallpaper(context, {
      width: w,
      height: h,
      image,
      transform,
      backgroundColor,
      backgroundMode,
      format,
    });
  }, [w, h, image, transform, backgroundColor, backgroundMode, format]);
  return (
    <button type="button" aria-pressed={selected} onClick={choose}>
      <canvas
        ref={ref}
        width={Math.round((320 * w) / Math.max(w, h))}
        height={Math.round((320 * h) / Math.max(w, h))}
        aria-hidden="true"
      />
      <strong>{t(labels[goal])}</strong>
      <small>
        {t(goal === "cover" ? "Crop {value}%" : "Background {value}%", {
          value: (goal === "cover" ? crop : uncovered).toFixed(1),
        })}
      </small>
    </button>
  );
}

function AssistantDialog({ image, close }: { image: ImageAsset; close: () => void }) {
  const { t } = useI18n();
  const { orientedDevice, setTransform, setAnnouncement, commitTransformEdit } = useEditor();
  const [goal, setGoal] = useState<Goal>("contain");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  const title = useId();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  function choose(next: Goal) {
    setMessage("");
    setGoal(next);
  }
  function suggest() {
    if (!query.trim()) return;
    const suggestion = matchGoal(query);
    if (suggestion) setGoal(suggestion);
    setMessage(
      suggestion
        ? "Keyword match"
        : "No match. Select a layout above or try “keep the whole image”.",
    );
  }
  function apply() {
    commitTransformEdit();
    setTransform(compositionFor(goal, image.width, image.height, orientedDevice));
    setAnnouncement(t("Layout applied. Undo to restore the previous composition."));
    ref.current?.close();
  }
  return (
    <dialog
      className="info-dialog"
      aria-labelledby={title}
      ref={ref}
      onClose={(event) => {
        if (!event.currentTarget.open) close();
      }}
    >
      <button
        type="button"
        className="dialog-close"
        aria-label={t("Close")}
        onClick={() => ref.current?.close()}
      >
        <X />
      </button>
      <h2 id={title}>{t("Layout assistant")}</h2>
      <p className="dialog-intro">
        {t(
          "Choose an image and device, compare layouts, then download. Applying a layout resets rotation and can be undone.",
        )}
      </p>
      <div className="layouts">
        {goals.map((key) => (
          <Option
            key={key}
            goal={key}
            image={image}
            selected={goal === key}
            choose={() => choose(key)}
          />
        ))}
      </div>
      <p aria-live="polite">{t(explanations[goal])}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          suggest();
        }}
      >
        <label className="text-field">
          {t("Describe a goal")}
          <input
            value={query}
            maxLength={180}
            autoComplete="off"
            spellCheck={false}
            placeholder={t("Try “avoid the clock” or “fill the screen”")}
            onChange={(event) => {
              setQuery(event.target.value);
              setMessage("");
            }}
          />
        </label>
        <p className="control-help">
          {t("Matches Chinese and English keywords locally. No image analysis.")}
        </p>
        <p role="status">{message && t(message)}</p>
        <div className="button-pair">
          <button className="secondary-button" disabled={!query.trim()}>
            {t("Suggest")}
          </button>
          <button type="button" className="primary-button" onClick={apply}>
            {t("Apply {layout}", { layout: t(labels[goal]) })}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export function CompositionAssistant() {
  const { image } = useEditor();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="compact-button assistant-trigger"
        aria-haspopup="dialog"
        aria-label={t("Layout assistant")}
        disabled={!image}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setOpen(true);
        }}
      >
        <WandSparkles size={16} />
        <span>{t("Layout assistant")}</span>
      </button>
      {open && image && <AssistantDialog image={image} close={() => setOpen(false)} />}
    </>
  );
}
