import type { Config } from "tailwindcss";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcssAnimate from "tailwindcss-animate";

const currentDir =
  typeof __dirname !== "undefined"
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));
const clientSrc = path.join(currentDir, "src").replace(/\\/g, "/");

const config: Config = {
  darkMode: ["class"],
  content: [
    `${clientSrc}/pages/**/*.{js,ts,jsx,tsx,mdx}`,
    `${clientSrc}/components/**/*.{js,ts,jsx,tsx,mdx}`,
    `${clientSrc}/app/**/*.{js,ts,jsx,tsx,mdx}`,
  ],
  theme: {
    extend: {
      colors: {
        workspace: {
          bg: "#F3F5F7",
          surface: "#FFFFFF",
          secondary: "#F8FAFC",
          sidebar: "#3E4A5B",
          "sidebar-active": "#53657C",
        },
        accent: {
          primary: "#3478C8",
          secondary: "#5A9BE0",
          DEFAULT: "rgba(52, 120, 200, 0.10)",
          foreground: "#202B3C",
        },
        text: {
          primary: "#202B3C",
          secondary: "#64748B",
          muted: "#8A95A5",
        },
        status: {
          success: "#5DAA79",
          warning: "#E7AD42",
          error: "#D85C57",
          info: "#49A8CF",
        },
        background: "#F3F5F7",
        foreground: "#202B3C",
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#202B3C",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#202B3C",
        },
        primary: {
          DEFAULT: "#3478C8",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#F8FAFC",
          foreground: "#202B3C",
        },
        muted: {
          DEFAULT: "#F8FAFC",
          foreground: "#64748B",
        },
        destructive: {
          DEFAULT: "#D85C57",
          foreground: "#FFFFFF",
        },
        border: "#E6EAF0",
        input: "#E6EAF0",
        ring: "#3478C8",
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "-apple-system", "sans-serif"],
        handwriting: ["var(--font-caveat)", "Caveat", "cursive"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glass: "0 1px 2px rgba(16, 24, 40, 0.04), 0 4px 12px rgba(16, 24, 40, 0.03)",
        "glass-sm": "0 1px 2px rgba(16, 24, 40, 0.05)",
        "glass-lg": "0 10px 30px rgba(16, 24, 40, 0.10), 0 2px 8px rgba(16, 24, 40, 0.05)",
        exec: "0 1px 3px rgba(32, 43, 60, 0.05), 0 1px 2px rgba(32, 43, 60, 0.03)",
        "exec-md": "0 4px 14px rgba(32, 43, 60, 0.07), 0 1px 3px rgba(32, 43, 60, 0.04)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
