import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        slate: "#5b6475",
        mist: "#eef2ff",
        panel: "#f8fafc",
        accent: "#0f766e",
        accentSoft: "#ccfbf1",
        danger: "#be123c"
      },
      boxShadow: {
        panel: "0 24px 60px rgba(15, 23, 42, 0.08)"
      },
      backgroundImage: {
        hero: "radial-gradient(circle at top left, rgba(15, 118, 110, 0.16), transparent 32%), radial-gradient(circle at top right, rgba(14, 116, 144, 0.12), transparent 28%), linear-gradient(180deg, #f8fafc 0%, #eef6f7 100%)"
      }
    }
  },
  plugins: []
};

export default config;
