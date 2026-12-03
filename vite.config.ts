import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";

export default defineConfig({
  base: process.env.GITHUB_ACTIONS === "true" ? "/shopping/" : "/",
  plugins: [solid()],
  server: {
    port: 5500,
    strictPort: true
  }
});
