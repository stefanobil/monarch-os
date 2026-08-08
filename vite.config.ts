import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import path from "node:path";

// Set SINGLEFILE=1 to inline all JS/CSS into one self-contained index.html
// (used to publish the app as a shareable, no-install artifact).
const singleFile = process.env.SINGLEFILE === "1";

export default defineConfig({
  plugins: [react(), ...(singleFile ? [viteSingleFile()] : [])],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // In single-file mode, inline every asset (incl. the intro video) as a
    // data URL so the published artifact stays fully self-contained.
    assetsInlineLimit: singleFile ? 20_000_000 : 4096,
  },
  server: {
    host: true,
    port: 5173,
  },
});
