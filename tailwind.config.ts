import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FFF1E5",
        "paper-alt": "#F2DFCE",
        ink: "#1A1A1A",
        muted: "#595959",
        rule: "#D6C5B3",
        claret: "#990F3D",
        "claret-dark": "#7B0B31",
        teal: "#0D7680",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-atkinson)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
