import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite-plus";
import { docsPlugin } from "./src/docs/plugin";

export default defineConfig({
  plugins: [...tailwindcss(), docsPlugin()],
  server: {
    host: "0.0.0.0",
  },
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        docsClient: "src/docs/client.ts",
      },
    },
  },
  fmt: {
    // 译文逐字对应上游英文文档，格式器不要去改写其中的代码示例。
    ignorePatterns: ["docs/**"],
  },
});
