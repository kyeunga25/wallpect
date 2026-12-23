import { describe, expect, it } from "vitest";
import { MAX_FILE_SIZE, validateImageFile } from "../../src/core/image-decoder";

describe("local image validation", () => {
  it.each(["image/png", "image/jpeg", "image/webp"])("accepts %s", (type) => {
    expect(() => validateImageFile(new File(["image"], "art", { type }))).not.toThrow();
  });

  it("rejects SVG and oversized files with actionable errors", () => {
    expect(() => validateImageFile(new File(["x"], "art.svg", { type: "image/svg+xml" }))).toThrow(
      /PNG, JPEG, or WebP/,
    );
    const huge = new File(["x"], "huge.png", { type: "image/png" });
    Object.defineProperty(huge, "size", { value: MAX_FILE_SIZE + 1 });
    expect(() => validateImageFile(huge)).toThrow(/30 MB/);
  });
});

it.each(["image/avif", "image/heic", "image/heif"])(
  "rejects %s before browser-specific decoding",
  (type) => {
    expect(() => validateImageFile(new File(["data"], "photo", { type }))).toThrow(
      /PNG, JPEG, or WebP/,
    );
  },
);
