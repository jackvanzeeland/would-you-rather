import type { CategoryName, CategoryTheme } from "./types";

export const CATEGORY_ORDER: CategoryName[] = [
  "Deep Thoughts",
  "Family",
  "Friends",
  "Dating",
  "Occupation",
  "Dreams",
  "Recreation",
  "Less of Two Evils",
];

export const CATEGORY_THEMES: Record<CategoryName, CategoryTheme> = {
  "Deep Thoughts": {
    name: "Deep Thoughts",
    accent: "#6C4FF6",
    accentSoft: "#EDE9FE",
    onAccent: "#FFFFFF",
    ink: "#5636E0",
    tagline: "Big questions, no easy outs",
  },
  Family: {
    name: "Family",
    accent: "#F5A623",
    accentSoft: "#FEF3D9",
    onAccent: "#17151F",
    ink: "#8F5A00",
    tagline: "For the whole crew",
  },
  Friends: {
    name: "Friends",
    accent: "#14B8A6",
    accentSoft: "#DBF6F1",
    onAccent: "#17151F",
    ink: "#0B6B60",
    tagline: "Group chat energy",
  },
  Dating: {
    name: "Dating",
    accent: "#F0537D",
    accentSoft: "#FDE3EA",
    onAccent: "#17151F",
    ink: "#B91C4B",
    tagline: "Love, tested",
  },
  Occupation: {
    name: "Occupation",
    accent: "#3B82F6",
    accentSoft: "#DFEAFE",
    onAccent: "#17151F",
    ink: "#1D4ED8",
    tagline: "Career curveballs",
  },
  Dreams: {
    name: "Dreams",
    accent: "#C026D3",
    accentSoft: "#F7DFF7",
    onAccent: "#FFFFFF",
    ink: "#9A1BAA",
    tagline: "If anything were possible",
  },
  Recreation: {
    name: "Recreation",
    accent: "#22C55E",
    accentSoft: "#DEFBE7",
    onAccent: "#17151F",
    ink: "#15702F",
    tagline: "Food, sports & fun",
  },
  "Less of Two Evils": {
    name: "Less of Two Evils",
    accent: "#B3122A",
    accentSoft: "#FBE0E3",
    onAccent: "#FFFFFF",
    ink: "#B3122A",
    tagline: "Pick your poison",
  },
};
