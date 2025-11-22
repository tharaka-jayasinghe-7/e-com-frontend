import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api/order": {
        target: "https://xbrc55ifpc.execute-api.us-east-1.amazonaws.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/order/, "/Prod/order"),
        secure: true,
      },
      "/api": {
        target: "https://m9txoctake.execute-api.us-east-1.amazonaws.com/Prod",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
        secure: true,
      },
    },
  },
});
