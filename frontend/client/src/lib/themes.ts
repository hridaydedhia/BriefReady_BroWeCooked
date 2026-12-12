export type ThemeId =
  | "executive-slate"
  | "cool-harbor"
  | "nordic-steel"
  | "slate-night";

export type ThemeMode = "dark" | "light";
export type GlowLevel = "subtle" | "strong";

export interface BriefReadyThemeDefinition {
  id: ThemeId;
  name: string;
  tagline: string;
  defaultMode: ThemeMode;
  bgDark: string;
  bgLight: string;
  sidebarDark: string;
  sidebarLight: string;
  sidebarActiveDark: string;
  sidebarActiveLight: string;
  surfaceDark: string;
  surfaceLight: string;
  surfaceAltDark: string;
  surfaceAltLight: string;
  cardAlphaDefault: number;
  borderDark: string;
  borderLight: string;
  primaryAccent: string;
  secondaryAccent: string;
  textDark: string;
  textLight: string;
  textSecondaryDark: string;
  textSecondaryLight: string;
  mutedDark: string;
  mutedLight: string;
  chartColors: [string, string, string, string];
  swatchGradient: string;
}

export interface UserThemePreferences {
  themeId: ThemeId;
  mode: ThemeMode;
  accentOverride: string | null;
  glassTransparency: number;
  bgIntensity: number;
  glowLevel: GlowLevel;
}

export const BRIEFREADY_THEMES: BriefReadyThemeDefinition[] = [
  {
    id: "executive-slate",
    name: "Executive Slate",
    tagline: "Soft slate workspace with crisp white surfaces & enterprise blue",
    defaultMode: "light",
    bgDark: "#161E29",
    bgLight: "#F3F5F7",
    sidebarDark: "#242F3D",
    sidebarLight: "#3E4A5B",
    sidebarActiveDark: "#364559",
    sidebarActiveLight: "#53657C",
    surfaceDark: "#1D2735",
    surfaceLight: "#FFFFFF",
    surfaceAltDark: "#232F40",
    surfaceAltLight: "#F8FAFC",
    cardAlphaDefault: 1,
    borderDark: "#2D3B4E",
    borderLight: "#E6EAF0",
    primaryAccent: "#3478C8",
    secondaryAccent: "#5A9BE0",
    textDark: "#F1F5F9",
    textLight: "#202B3C",
    textSecondaryDark: "#94A3B8",
    textSecondaryLight: "#64748B",
    mutedDark: "#7E8DA3",
    mutedLight: "#8A95A5",
    chartColors: ["#3478C8", "#5DAA79", "#E7AD42", "#D85C57"],
    swatchGradient: "linear-gradient(135deg, #3E4A5B 0%, #3478C8 55%, #F3F5F7 100%)",
  },
  {
    id: "cool-harbor",
    name: "Cool Harbor",
    tagline: "Clean daylight canvas with harbor slate & sky blue accents",
    defaultMode: "light",
    bgDark: "#131C28",
    bgLight: "#F1F5F9",
    sidebarDark: "#1F2A3A",
    sidebarLight: "#334155",
    sidebarActiveDark: "#334155",
    sidebarActiveLight: "#475569",
    surfaceDark: "#1A2535",
    surfaceLight: "#FFFFFF",
    surfaceAltDark: "#212E42",
    surfaceAltLight: "#F8FAFC",
    cardAlphaDefault: 1,
    borderDark: "#2B394F",
    borderLight: "#E2E8F0",
    primaryAccent: "#2B6CB0",
    secondaryAccent: "#49A8CF",
    textDark: "#F8FAFC",
    textLight: "#1E293B",
    textSecondaryDark: "#94A3B8",
    textSecondaryLight: "#64748B",
    mutedDark: "#7C8BA1",
    mutedLight: "#8A95A5",
    chartColors: ["#2B6CB0", "#5DAA79", "#E7AD42", "#D85C57"],
    swatchGradient: "linear-gradient(135deg, #334155 0%, #2B6CB0 55%, #49A8CF 100%)",
  },
  {
    id: "nordic-steel",
    name: "Nordic Steel",
    tagline: "High-clarity stone workspace with muted steel blue focus",
    defaultMode: "light",
    bgDark: "#18202B",
    bgLight: "#F4F6F8",
    sidebarDark: "#242E3B",
    sidebarLight: "#374151",
    sidebarActiveDark: "#374151",
    sidebarActiveLight: "#4B5563",
    surfaceDark: "#1F2937",
    surfaceLight: "#FFFFFF",
    surfaceAltDark: "#263242",
    surfaceAltLight: "#F9FAFB",
    cardAlphaDefault: 1,
    borderDark: "#313E50",
    borderLight: "#E5E7EB",
    primaryAccent: "#3B82F6",
    secondaryAccent: "#5A9BE0",
    textDark: "#F3F4F6",
    textLight: "#1F2937",
    textSecondaryDark: "#9CA3AF",
    textSecondaryLight: "#6B7280",
    mutedDark: "#828C9B",
    mutedLight: "#8A95A5",
    chartColors: ["#3B82F6", "#5DAA79", "#E7AD42", "#D85C57"],
    swatchGradient: "linear-gradient(135deg, #374151 0%, #3B82F6 55%, #E5E7EB 100%)",
  },
  {
    id: "slate-night",
    name: "Slate Night",
    tagline: "Low-glare dark slate executive surface with steel blue",
    defaultMode: "dark",
    bgDark: "#161E29",
    bgLight: "#F3F5F7",
    sidebarDark: "#222D3C",
    sidebarLight: "#3E4A5B",
    sidebarActiveDark: "#334358",
    sidebarActiveLight: "#53657C",
    surfaceDark: "#1E2837",
    surfaceLight: "#FFFFFF",
    surfaceAltDark: "#253143",
    surfaceAltLight: "#F8FAFC",
    cardAlphaDefault: 1,
    borderDark: "#2E3C4F",
    borderLight: "#E6EAF0",
    primaryAccent: "#5A9BE0",
    secondaryAccent: "#49A8CF",
    textDark: "#F1F5F9",
    textLight: "#202B3C",
    textSecondaryDark: "#94A3B8",
    textSecondaryLight: "#64748B",
    mutedDark: "#7C8BA1",
    mutedLight: "#8A95A5",
    chartColors: ["#5A9BE0", "#5DAA79", "#E7AD42", "#D85C57"],
    swatchGradient: "linear-gradient(135deg, #161E29 0%, #222D3C 55%, #5A9BE0 100%)",
  },
];

export const ACCENT_PRESETS = [
  "#3478C8",
  "#5A9BE0",
  "#2B6CB0",
  "#49A8CF",
  "#5DAA79",
  "#3B82F6",
];

export function getThemeById(id: ThemeId): BriefReadyThemeDefinition {
  return (
    BRIEFREADY_THEMES.find((t) => t.id === id) || BRIEFREADY_THEMES[0]
  );
}

export function getDefaultPreferencesForTheme(
  id: ThemeId = "executive-slate"
): UserThemePreferences {
  const def = getThemeById(id);
  return {
    themeId: def.id,
    mode: def.defaultMode,
    accentOverride: null,
    glassTransparency: def.cardAlphaDefault,
    bgIntensity: 1,
    glowLevel: "subtle",
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(52, 120, 200, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function resolveThemeVariables(prefs: UserThemePreferences): Record<string, string> {
  const def = getThemeById(prefs.themeId);
  const isLight = prefs.mode === "light";
  const accent = prefs.accentOverride || def.primaryAccent;
  const accent2 = def.secondaryAccent;

  const bg = isLight ? def.bgLight : def.bgDark;
  const sidebar = isLight ? def.sidebarLight : def.sidebarDark;
  const sidebarActive = isLight ? def.sidebarActiveLight : def.sidebarActiveDark;
  const surface = isLight ? def.surfaceLight : def.surfaceDark;
  const surfaceAlt = isLight ? def.surfaceAltLight : def.surfaceAltDark;
  const border = isLight ? def.borderLight : def.borderDark;
  const text = isLight ? def.textLight : def.textDark;
  const textSecondary = isLight ? def.textSecondaryLight : def.textSecondaryDark;
  const muted = isLight ? def.mutedLight : def.mutedDark;

  const shadow = isLight
    ? "0 1px 3px rgba(32, 43, 60, 0.05), 0 1px 2px rgba(32, 43, 60, 0.03)"
    : "0 2px 8px rgba(0, 0, 0, 0.25)";

  return {
    "--br-bg": bg,
    "--br-sidebar": sidebar,
    "--br-sidebar-active": sidebarActive,
    "--br-sidebar-text": "#F4F8FF",
    "--br-sidebar-muted": "#CBD5E1",
    "--br-sidebar-border": "rgba(255, 255, 255, 0.10)",
    "--br-surface": surface,
    "--br-surface-alt": surfaceAlt,
    "--br-card-rgb": isLight ? "255, 255, 255" : "30, 40, 55",
    "--br-card-alpha": "1",
    "--br-card-bg": surface,
    "--br-border": border,
    "--br-accent": accent,
    "--br-accent-2": accent2,
    "--br-accent-soft": hexToRgba(accent, isLight ? 0.10 : 0.16),
    "--br-text": text,
    "--br-text-secondary": textSecondary,
    "--br-muted": muted,
    "--br-success": "#5DAA79",
    "--br-warning": "#E7AD42",
    "--br-danger": "#D85C57",
    "--br-info": "#49A8CF",
    "--br-gradient": "none",
    "--br-shadow": shadow,
    "--br-chart-1": accent,
    "--br-chart-2": "#5DAA79",
    "--br-chart-3": "#E7AD42",
    "--br-chart-4": "#D85C57",
  };
}
