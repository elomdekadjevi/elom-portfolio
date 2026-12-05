import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import visitorsDev from "./server/vite-visitors.js";

export default defineConfig({
  plugins: [react(), tailwindcss(), visitorsDev()],
});
