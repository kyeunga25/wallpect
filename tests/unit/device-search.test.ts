import { describe, expect, it } from "vitest";
import {
  deviceProfiles,
  getDeviceSearchRank,
  matchesDeviceSearch,
  normalizeDeviceSearchQuery,
} from "../../src/data/devices";

function profileFor(modelName: string) {
  const profile = deviceProfiles.find((item) =>
    item.compatibleModels.some((model) => model.name === modelName),
  );
  if (!profile) throw new Error(`Missing test profile for ${modelName}`);
  return profile;
}

describe("device search", () => {
  it("normalizes pasted multiplication signs and punctuation", () => {
    expect(normalizeDeviceSearchQuery("  5120 × 2880  ")).toBe("5120 x 2880");
    expect(normalizeDeviceSearchQuery("MacBook-Pro (14-inch)")).toBe("macbook pro 14 inch");
  });

  it("matches models, categories, dimensions, and unordered terms", () => {
    const studioDisplay = profileFor("Studio Display XDR");
    const macBookNeo = profileFor("MacBook Neo");

    expect(matchesDeviceSearch(studioDisplay, "Studio Display")).toBe(true);
    expect(matchesDeviceSearch(studioDisplay, "5120x2880")).toBe(true);
    expect(matchesDeviceSearch(macBookNeo, "2026 neo mac")).toBe(true);
    expect(matchesDeviceSearch(macBookNeo, "iPad")).toBe(false);
  });

  it("ranks an exact compatible model ahead of a partial name match", () => {
    const exact = profileFor("iPhone 14 Pro");
    const partial = profileFor("iPhone 14 Pro Max");

    expect(getDeviceSearchRank(exact, "iPhone 14 Pro")).toBeLessThan(
      getDeviceSearchRank(partial, "iPhone 14 Pro"),
    );
  });
});

it("finds the distinct 2026 displays with compact names and Chinese search terms", () => {
  const find = (query: string) =>
    deviceProfiles.filter((profile) => matchesDeviceSearch(profile, query)).map((p) => p.slug);
  expect(find("iPhone 18")).toEqual(["iphone-18-pro", "iphone-18-pro-max"]);
  expect(find("iPhone18ProMax")).toEqual(["iphone-18-pro-max"]);
  expect(find("Duo 內螢幕")).toEqual(["iphone-duo-inner"]);
  expect(find("外屏 2034×1398")).toEqual(["iphone-duo-outer"]);
  expect(find("8.5 吋")).toEqual(["ipad-mini-a20-pro"]);
  expect(find("MacBook Pro 14 吋 M6")).toEqual(["macbook-pro-14-m1-pro-max"]);
  expect(find("iMac M6")).toEqual(["imac-24-m1"]);
});
