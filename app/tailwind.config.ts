import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./pages/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        phoenix: {
          orange: "#ff6b35",
          charcoal: "#27272a",
          ash: "#f1f5f9"
        }
      }
    }
  },
  plugins: []
};

export default config;
