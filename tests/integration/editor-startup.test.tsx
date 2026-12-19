import { act, renderHook, waitFor } from "@testing-library/react";
import { type ReactNode } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { decodeBundledImage } from "../../src/core/image-decoder";
import { I18nProvider, useI18n } from "../../src/i18n/i18n";
import { EditorProvider, useEditor } from "../../src/state/editor-context";
import type { ImageAsset } from "../../src/types/editor";

vi.mock("../../src/core/image-decoder", () => ({ decodeBundledImage: vi.fn() }));

const sample: ImageAsset = {
  name: "sample.png",
  source: new Image(),
  previewUrl: "sample.png",
  width: 100,
  height: 100,
  size: 0,
  isDemo: true,
};

function startEditor() {
  return renderHook(() => ({ ...useEditor(), ...useI18n() }), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <I18nProvider>
        <EditorProvider>{children}</EditorProvider>
      </I18nProvider>
    ),
  }).result;
}

beforeEach(() => {
  localStorage.clear();
  vi.mocked(decodeBundledImage).mockReset().mockResolvedValue(sample);
});

it("keeps the editor, device history and locale usable when reading localStorage throws", async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage")!;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new DOMException("Blocked", "SecurityError");
    },
  });
  try {
    const result = startEditor();
    await waitFor(() => expect(result.current.image).toBe(sample));
    const id = result.current.profiles.find((p) => p.id !== result.current.deviceId)!.id;
    act(() => result.current.setDeviceId(id));
    act(() => result.current.setLocale("en"));
    expect(result.current.recentDeviceIds).toEqual([id]);
    expect(result.current.deviceId).toBe(id);
    expect(result.current.locale).toBe("en");
  } finally {
    Object.defineProperty(globalThis, "localStorage", original);
  }
});

it("does not load the sample again when changing language after removal", async () => {
  const result = startEditor();
  await waitFor(() => expect(result.current.image).toBe(sample));
  act(() => {
    result.current.setImage(null);
  });
  await act(async () => result.current.setLocale("en"));
  expect(decodeBundledImage).toHaveBeenCalledTimes(1);
  expect(result.current.image).toBeNull();
});

it("keeps a late sample from undoing an upload and removal", async () => {
  let finish!: (asset: ImageAsset) => void;
  vi.mocked(decodeBundledImage).mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  const result = startEditor();
  act(() => {
    result.current.setImage({ ...sample, isDemo: false });
  });
  act(() => {
    result.current.setImage(null);
  });
  await act(async () => finish(sample));
  expect(result.current.image).toBeNull();
});
