import { loadFont as loadOrbitron } from "@remotion/google-fonts/Orbitron";
import { loadFont as loadExo } from "@remotion/google-fonts/Exo2";

export const TITLE_FONT = loadOrbitron("normal", {
  weights: ["700", "900"],
  subsets: ["latin"],
}).fontFamily;

export const HUD_FONT = loadExo("normal", {
  weights: ["500", "700", "800"],
  subsets: ["latin"],
}).fontFamily;

// Solari Dominion: the warm empire (molten magentas, oranges, ambers)
export const SOL = {
  deep: "#4A0630",
  wine: "#8C0B45",
  magenta: "#C2185B",
  crimson: "#E8174A",
  orange: "#FF7A1A",
  amber: "#FFB31A",
  yellow: "#FFE14D",
  pink: "#FF6FB5",
  cream: "#FFE6B0",
  lavender: "#B9C8FF",
};

// Azure Covenant: the cool empire (teals, cyans, indigos, lime accents)
export const COV = {
  navy: "#060A2E",
  night: "#0B1450",
  indigo: "#2B1A7A",
  purple: "#7B2CFF",
  blue: "#1E5BFF",
  cyan: "#2EC4F1",
  teal: "#5FE0C0",
  mint: "#A8F5DC",
  dark: "#2B6E78",
  steel: "#3E7F8C",
  lime: "#B8FF3C",
  yellow: "#F4FF5A",
};
