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
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "-apple-system", "sans-serif"],
        handwriting: ["var(--font-caveat)", "Caveat", "cursive"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(2, 6, 23, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        "glass-sm": "0 4px 16px rgba(2, 6, 23, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.06)",
        "glass-lg": "0 20px 50px rgba(2, 6, 23, 0.60), inset 0 1px 0 rgba(255, 255, 255, 0.10)",
        exec: "0 1px 3px rgba(2, 6, 23, 0.25), 0 1px 2px rgba(2, 6, 23, 0.15)",
        "exec-md": "0 4px 14px rgba(2, 6, 23, 0.35), 0 1px 3px rgba(2, 6, 23, 0.2)",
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
