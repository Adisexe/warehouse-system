import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import basicSsl from "@vitejs/plugin-basic-ssl";
import { defineConfig } from "vite";
import { attachWarehouseApi } from "./server/warehouseApi.ts";

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    basicSsl(),
    {
      name: "warehouse-api",
      configureServer(server) {
        attachWarehouseApi(server, process.cwd());
      },
      configurePreviewServer(server) {
        attachWarehouseApi(server, process.cwd());
      },
    },
  ],
  optimizeDeps: {
    include: ["@zxing/browser", "@zxing/library"],
  },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
