/**
 * Seasonal Theme Engine registry.
 *
 * "Halloween is our starting point, not our limitation. One platform. Endless celebrations."
 *
 * A theme changes presentation only: tokens (src/theme/tokens.css), the village
 * scene, ambient motion, the invitation pass style, and wording. It never changes
 * users, recipes, dietary profiles, permissions, invitation tokens or URLs.
 * Domain code stores only a theme id and neutral recipe category codes.
 * Allergen warning wording is not themeable, so its meaning is identical everywhere.
 */
import type { RecipeCategory } from "@/features/recipes/categories";

/** primary: polished hackathon experience. full: complete and tested. preview: tokens, scene and copy only. */
export type ThemeTier = "primary" | "full" | "preview";

export type Ornament =
  | "pumpkin"
  | "gift"
  | "egg"
  | "lantern"
  | "heart"
  | "mask"
  | "leaf"
  | "balloons";

export type Ambient =
  | "ghosts"
  | "snow"
  | "butterflies"
  | "fireflies"
  | "hearts"
  | "confetti"
  | "leaves"
  | "balloons";

export type PassStyle = "scroll" | "postcard" | "egg" | "ticket";

export interface ThemeDefinition {
  id: string;
  /** Product skin name. Provisional, not trademark-checked. */
  brand: string;
  season: string;
  tier: ThemeTier;
  ornament: Ornament;
  ambient: Ambient;
  passStyle: PassStyle;
  /** Two swatch colors for the picker (sky, accent). */
  swatch: [string, string];
  copy: {
    tagline: string;
    community: string;
    menuTitle: string;
    pass: string;
    passArtifact: string;
    cookbook: string;
    loading: string;
  };
  /** Themed labels for neutral recipe categories stored in the database. */
  categories: Record<RecipeCategory, string>;
  /** Planned features: named per theme, not implemented in the MVP. */
  planned: {
    assistant: string;
    points: string;
    contest: string;
  };
}

export const THEMES = {
  halloween: {
    id: "halloween",
    brand: "BooHood",
    season: "Halloween",
    tier: "primary",
    ornament: "pumpkin",
    ambient: "ghosts",
    passStyle: "scroll",
    swatch: ["#34235a", "#ffab52"],
    copy: {
      tagline: "Your neighborhood. Your magic.",
      community: "enchanted village",
      menuTitle: "Tonight's magical menu",
      pass: "Ghost Pass",
      passArtifact: "magic scroll",
      cookbook: "The Witch's Cookbook",
      loading: "Brewing…",
    },
    categories: {
      SWEET: "Spooky sweets",
      SAVORY: "Haunted bites",
      DRINK: "Potions",
      BAKED: "Cauldron bakes",
      MAIN: "Feast of the night",
    },
    planned: { assistant: "The AI Witch", points: "Pumpkin points", contest: "Best costume" },
  },
  christmas: {
    id: "christmas",
    brand: "HollyHood",
    season: "Christmas",
    tier: "full",
    ornament: "gift",
    ambient: "snow",
    passStyle: "postcard",
    swatch: ["#26476a", "#ffd58a"],
    copy: {
      tagline: "Warm kitchens, bright windows.",
      community: "snowy village",
      menuTitle: "Tonight's festive menu",
      pass: "Holly Pass",
      passArtifact: "festive postcard",
      cookbook: "The Christmas Recipe Book",
      loading: "Baking…",
    },
    categories: {
      SWEET: "Festive sweets",
      SAVORY: "Party nibbles",
      DRINK: "Warm drinks",
      BAKED: "Christmas bakes",
      MAIN: "Holiday feast",
    },
    planned: { assistant: "The Kitchen Elf", points: "Stars", contest: "Best decorated house" },
  },
  easter: {
    id: "easter",
    brand: "BunnyHood",
    season: "Easter",
    tier: "full",
    ornament: "egg",
    ambient: "butterflies",
    passStyle: "egg",
    swatch: ["#77455f", "#f4c4d7"],
    copy: {
      tagline: "Share what is blooming in your kitchen.",
      community: "spring garden",
      menuTitle: "Today's spring basket",
      pass: "Bunny Pass",
      passArtifact: "decorated egg",
      cookbook: "The Recipe Basket",
      loading: "Simmering…",
    },
    categories: {
      SWEET: "Spring sweets",
      SAVORY: "Picnic bites",
      DRINK: "Garden drinks",
      BAKED: "Easter bakes",
      MAIN: "Family brunch",
    },
    planned: { assistant: "The Kitchen Bunny", points: "Golden eggs", contest: "Egg hunt" },
  },
  summer: {
    id: "summer",
    brand: "FiestaHood",
    season: "Summer festivals",
    tier: "preview",
    ornament: "lantern",
    ambient: "fireflies",
    passStyle: "ticket",
    swatch: ["#566f86", "#ffe29a"],
    copy: {
      tagline: "Your street. Your party.",
      community: "street party",
      menuTitle: "Tonight's street feast",
      pass: "Fiesta Pass",
      passArtifact: "lantern ticket",
      cookbook: "The Street Feast Book",
      loading: "Grilling…",
    },
    categories: {
      SWEET: "Summer sweets",
      SAVORY: "Tapas",
      DRINK: "Cool drinks",
      BAKED: "Fiesta bakes",
      MAIN: "Barbecue",
    },
    planned: { assistant: "The Party Chef", points: "Lanterns", contest: "Best street table" },
  },
  valentine: {
    id: "valentine",
    brand: "LoveHood",
    season: "Valentine's Day",
    tier: "preview",
    ornament: "heart",
    ambient: "hearts",
    passStyle: "ticket",
    swatch: ["#783854", "#ffb9cf"],
    copy: {
      tagline: "Cook something for someone you love.",
      community: "sweetheart street",
      menuTitle: "Tonight's sweetheart menu",
      pass: "Love Pass",
      passArtifact: "love letter",
      cookbook: "The Sweetheart Recipe Book",
      loading: "Melting chocolate…",
    },
    categories: {
      SWEET: "Chocolates",
      SAVORY: "Shared plates",
      DRINK: "Pink drinks",
      BAKED: "Heart bakes",
      MAIN: "Dinner for two",
    },
    planned: { assistant: "Cupid's Kitchen", points: "Hearts", contest: "Sweetest dessert" },
  },
  carnival: {
    id: "carnival",
    brand: "CarnivalHood",
    season: "Carnival",
    tier: "preview",
    ornament: "mask",
    ambient: "confetti",
    passStyle: "ticket",
    swatch: ["#393277", "#ffd264"],
    copy: {
      tagline: "Masks on, ovens on.",
      community: "masked parade",
      menuTitle: "Tonight's parade menu",
      pass: "Carnival Pass",
      passArtifact: "parade ticket",
      cookbook: "The Carnival Recipe Book",
      loading: "Frying…",
    },
    categories: {
      SWEET: "Carnival sweets",
      SAVORY: "Street snacks",
      DRINK: "Parade drinks",
      BAKED: "Fried and baked",
      MAIN: "Parade feast",
    },
    planned: { assistant: "The Masked Chef", points: "Masks", contest: "Best mask" },
  },
  harvest: {
    id: "harvest",
    brand: "HarvestHood",
    season: "Autumn harvest",
    tier: "preview",
    ornament: "leaf",
    ambient: "leaves",
    passStyle: "ticket",
    swatch: ["#925b39", "#f9c66c"],
    copy: {
      tagline: "Local produce, shared tables.",
      community: "harvest market",
      menuTitle: "Today's market menu",
      pass: "Harvest Pass",
      passArtifact: "market ticket",
      cookbook: "The Harvest Recipe Book",
      loading: "Roasting…",
    },
    categories: {
      SWEET: "Orchard sweets",
      SAVORY: "Market bites",
      DRINK: "Cider and warm drinks",
      BAKED: "Harvest bakes",
      MAIN: "Traditional stews",
    },
    planned: { assistant: "The Market Cook", points: "Acorns", contest: "Best local recipe" },
  },
  birthday: {
    id: "birthday",
    brand: "PartyHood",
    season: "Birthdays",
    tier: "preview",
    ornament: "balloons",
    ambient: "balloons",
    passStyle: "ticket",
    swatch: ["#516b9c", "#ffcae5"],
    copy: {
      tagline: "Every birthday is a neighborhood party.",
      community: "party street",
      menuTitle: "Today's party menu",
      pass: "Party Pass",
      passArtifact: "party ticket",
      cookbook: "The Party Recipe Book",
      loading: "Frosting…",
    },
    categories: {
      SWEET: "Party sweets",
      SAVORY: "Party snacks",
      DRINK: "Party drinks",
      BAKED: "Birthday cakes",
      MAIN: "Party mains",
    },
    planned: { assistant: "The Party Planner", points: "Balloons", contest: "Best birthday cake" },
  },
} as const satisfies Record<string, ThemeDefinition>;

export type ThemeId = keyof typeof THEMES;

export const THEME_IDS = Object.keys(THEMES) as [ThemeId, ...ThemeId[]];

export const DEFAULT_THEME: ThemeId = "halloween";

/** Fallback to the default theme for unknown or missing ids. */
export function resolveTheme(id: string | null | undefined): ThemeId {
  return typeof id === "string" && Object.hasOwn(THEMES, id) ? (id as ThemeId) : DEFAULT_THEME;
}

export function getTheme(id: string | null | undefined): ThemeDefinition {
  return THEMES[resolveTheme(id)];
}

export const TIER_LABEL: Record<ThemeTier, string> = {
  primary: "Primary experience",
  full: "Complete theme",
  preview: "Preview",
};
