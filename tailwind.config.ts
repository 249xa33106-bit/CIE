import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: "#F0EFE0",
          50: "#FAF9F2",
          100: "#F0EFE0",
          200: "#E2E0C8",
        },
        cyan: {
          sky: "#83D7EA",
          50: "#EFFBFE",
          100: "#D6F3FA",
          400: "#83D7EA",
        },
        ocean: {
          DEFAULT: "#4688BD",
          50: "#EEF5FA",
          100: "#D4E6F4",
          500: "#4688BD",
          600: "#3772A3",
        },
        deepblue: {
          DEFAULT: "#304B8E",
          50: "#EDF1F9",
          100: "#D2DCF0",
          700: "#304B8E",
          800: "#243970",
          900: "#192852",
        },
        // Semantic aliases mapped to official IGNITE palette
        navy: {
          DEFAULT: "#304B8E",
          50: "#EDF1F9",
          100: "#D2DCF0",
          700: "#304B8E",
          800: "#243970",
          900: "#192852",
        },
        royal: {
          DEFAULT: "#4688BD",
          50: "#EEF5FA",
          100: "#D4E6F4",
          600: "#4688BD",
          700: "#3772A3",
        },
        gold: {
          DEFAULT: "#83D7EA",
          50: "#EFFBFE",
          100: "#D6F3FA",
          500: "#83D7EA",
          600: "#5EC3DC",
        },
        softgrey: "#F0EFE0",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
