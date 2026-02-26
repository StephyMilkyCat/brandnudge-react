import { defineConfig, loadEnv } from "vite"
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"

export default defineConfig(config => {
  const env = loadEnv(config.mode, process.cwd(), "")

  const allowedHosts = env.ALLOWED_HOSTS?.trim()
    ? env.ALLOWED_HOSTS.split(",")
        .map(s => s.trim())
        .filter(Boolean)
    : []
  const host = env.HOST?.trim() || "127.0.0.1"
  const port = (() => {
    const n = env.PORT?.trim() ? parseInt(env.PORT, 10) : NaN
    return Number.isFinite(n) ? n : 0
  })()

  return {
    plugins: [
      // The React and Tailwind plugins are both required for Make, even if
      // Tailwind is not being actively used – do not remove them
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        // Alias @ to the src directory
        "@": path.resolve(__dirname, "./src"),
      },
    },

    // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
    assetsInclude: ["**/*.svg", "**/*.csv"],
    server: {
      allowedHosts,
      host,
      port,
      open: true,
    },
  }
})
