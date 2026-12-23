import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "wallpect-offline-shell",
      apply: "build",
      async writeBundle({ dir }, bundle) {
        if (!dir) throw new Error("Expected an output directory");
        const assets = Object.keys(bundle)
          .filter((path) => /^assets\/.*\.(js|css)$/.test(path))
          .sort()
          .map((path) => "/" + path);
        if (
          !assets.some((path) => path.endsWith(".js")) ||
          !assets.some((path) => path.endsWith(".css"))
        )
          throw new Error("Incomplete offline asset list");
        // In SPA mode a missing chunk can resolve to index.html. Only real build
        // outputs should ever get immutable caching.
        const headers = await readFile(new URL("./public/_headers", import.meta.url), "utf8");
        const immutable = assets.map(
          (path) => path + "\n  Cache-Control: public, max-age=31536000, immutable\n",
        );
        await writeFile(join(dir, "_headers"), [headers, ...immutable].join("\n"));
        const template = await readFile(new URL("./public/sw.js", import.meta.url), "utf8");
        await writeFile(
          join(dir, "sw.js"),
          "self.shellAssets = " + JSON.stringify(assets) + ";\n" + template,
        );
      },
    },
  ],
  build: {
    target: "es2022",
    sourcemap: false,
  },
  test: {
    environment: "jsdom",
    environmentOptions: { jsdom: { url: "http://localhost/" } },
    setupFiles: "./tests/setup.ts",
    exclude: ["tests/e2e/**", "node_modules/**", "dist/**"],
    css: true,
  },
});
