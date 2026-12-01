/**
 * Synthetic demo data. All people, households and profiles are fictional.
 * Re-running the seed replaces the demo records (emails ending in @demo.boohood.app).
 *
 *   npm run db:seed
 *
 * Demo password: DEMO_PASSWORD from the environment (never commit a real one).
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { createHash, randomBytes } from "node:crypto";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const DOMAIN = "demo.boohood.app";
const password = process.env.DEMO_PASSWORD;

type Recipe = {
  title: string;
  description: string;
  servings: number;
  emoji: string;
  category: "SWEET" | "SAVORY" | "DRINK" | "BAKED" | "MAIN";
  ingredients: { quantity: string; name: string }[];
  steps: string[];
  allergens: string[];
  allergenStatus: "DECLARED" | "UNKNOWN";
  crossContact: "NONE" | "MAY_CONTAIN" | "UNKNOWN";
  mayContain: string[];
  dietaryTags: string[];
  author: "sarah" | "peter" | "lucia";
};

const RECIPES: Recipe[] = [
  {
    title: "Ghostly cupcakes",
    description: "Vanilla cupcakes topped with little meringue ghosts. The kids draw the faces.",
    servings: 12,
    emoji: "🧁",
    category: "BAKED",
    ingredients: [
      { quantity: "200 g", name: "wheat flour" },
      { quantity: "150 g", name: "sugar" },
      { quantity: "3", name: "eggs" },
      { quantity: "120 g", name: "butter" },
      { quantity: "1 tsp", name: "vanilla extract" },
    ],
    steps: ["Beat butter and sugar.", "Add eggs one by one, then flour.", "Bake at 180 °C for 20 minutes.", "Pipe meringue ghosts and draw faces with chocolate."],
    allergens: ["GLUTEN", "EGGS", "MILK"],
    allergenStatus: "DECLARED",
    crossContact: "NONE",
    mayContain: [],
    dietaryTags: ["VEGETARIAN"],
    author: "sarah",
  },
  {
    title: "Witch's pumpkin potion",
    description: "A warm spiced pumpkin drink, bubbling like a cauldron.",
    servings: 8,
    emoji: "🧪",
    category: "DRINK",
    ingredients: [
      { quantity: "500 g", name: "roasted pumpkin" },
      { quantity: "1 l", name: "oat drink" },
      { quantity: "2 tbsp", name: "maple syrup" },
      { quantity: "1 tsp", name: "cinnamon" },
    ],
    steps: ["Blend the pumpkin with the oat drink.", "Warm gently with syrup and cinnamon.", "Serve in mugs with a cinnamon stick wand."],
    allergens: [],
    allergenStatus: "DECLARED",
    crossContact: "MAY_CONTAIN",
    mayContain: ["GLUTEN"],
    dietaryTags: ["VEGAN", "VEGETARIAN"],
    author: "peter",
  },
  {
    title: "Meringue ghosts",
    description: "Crisp meringue ghosts that float off the plate.",
    servings: 20,
    emoji: "👻",
    category: "SWEET",
    ingredients: [
      { quantity: "3", name: "egg whites" },
      { quantity: "150 g", name: "caster sugar" },
      { quantity: "", name: "dark chocolate chips for eyes" },
    ],
    steps: ["Whisk egg whites to stiff peaks.", "Add sugar slowly.", "Pipe ghost shapes and bake at 100 °C for 90 minutes."],
    allergens: ["EGGS"],
    allergenStatus: "DECLARED",
    crossContact: "NONE",
    mayContain: [],
    dietaryTags: ["VEGETARIAN"],
    author: "lucia",
  },
  {
    title: "Monster cookies",
    description: "Chunky cookies with googly candy eyes.",
    servings: 16,
    emoji: "🍪",
    category: "BAKED",
    ingredients: [
      { quantity: "250 g", name: "wheat flour" },
      { quantity: "100 g", name: "chopped hazelnuts" },
      { quantity: "1", name: "egg" },
      { quantity: "120 g", name: "brown sugar" },
      { quantity: "", name: "candy eyes" },
    ],
    steps: ["Mix all ingredients.", "Shape into balls and press candy eyes on top.", "Bake at 180 °C for 12 minutes."],
    allergens: ["GLUTEN", "TREE_NUTS", "EGGS"],
    allergenStatus: "DECLARED",
    crossContact: "NONE",
    mayContain: [],
    dietaryTags: ["VEGETARIAN"],
    author: "sarah",
  },
  {
    title: "Chocolate pumpkins",
    description: "Little chocolate pumpkins with a soy-free filling… or so we think.",
    servings: 10,
    emoji: "🎃",
    category: "SWEET",
    ingredients: [
      { quantity: "200 g", name: "milk chocolate" },
      { quantity: "", name: "orange food colouring" },
    ],
    steps: ["Melt the chocolate.", "Pour into pumpkin moulds.", "Chill for one hour."],
    allergens: ["MILK", "SOYBEANS"],
    allergenStatus: "UNKNOWN",
    crossContact: "UNKNOWN",
    mayContain: [],
    dietaryTags: [],
    author: "lucia",
  },
  {
    title: "Haunted lentil stew",
    description: "A hearty stew for cold trick-or-treat nights.",
    servings: 6,
    emoji: "🦇",
    category: "MAIN",
    ingredients: [
      { quantity: "300 g", name: "red lentils" },
      { quantity: "2", name: "carrots" },
      { quantity: "1 stick", name: "celery" },
      { quantity: "1 tsp", name: "smoked paprika" },
    ],
    steps: ["Soften carrots and celery.", "Add lentils and water, simmer 25 minutes.", "Season and serve."],
    allergens: ["CELERY"],
    allergenStatus: "DECLARED",
    crossContact: "NONE",
    mayContain: [],
    dietaryTags: ["VEGAN", "VEGETARIAN"],
    author: "peter",
  },
];

async function main() {
  if (!password || password.length < 8) {
    throw new Error("Set DEMO_PASSWORD (at least 8 characters) in your environment before seeding.");
  }
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_SEED !== "1") {
    throw new Error("Refusing to seed in production without ALLOW_DEMO_SEED=1.");
  }

  // Remove previous demo data (cascades to sessions, profiles, memberships, recipes).
  const old = await db.user.findMany({ where: { email: { endsWith: `@${DOMAIN}` } }, select: { id: true } });
  await db.neighborhood.deleteMany({ where: { createdById: { in: old.map((u) => u.id) } } });
  await db.user.deleteMany({ where: { id: { in: old.map((u) => u.id) } } });

  const passwordHash = await bcrypt.hash(password, 10);
  const mk = (handle: string, displayName: string) =>
    db.user.create({ data: { email: `${handle}@${DOMAIN}`, passwordHash, displayName } });

  const sarah = await mk("sarah", "Sarah");
  const peter = await mk("peter", "Peter");
  const lucia = await mk("lucia", "Lucía");
  const judge = await mk("judge", "Guest Judge");
  const users = { sarah, peter, lucia };

  // Fictional profiles. The judge account gets gluten allergy + tree-nut intolerance
  // so the demo shows a conflict, a caution and a no-declared-conflict state.
  await db.dietaryProfile.createMany({
    data: [
      { userId: judge.id, allergies: ["GLUTEN"], intolerances: ["TREE_NUTS"], preferences: [] },
      { userId: peter.id, allergies: [], intolerances: ["MILK"], preferences: ["VEGAN"] },
    ],
  });

  const valley = await db.neighborhood.create({
    data: { name: "Pumpkin Valley", description: "Elm Street, houses 1–40 · Trick or treat from 18:00", createdById: sarah.id },
  });
  const hollow = await db.neighborhood.create({
    data: { name: "Hollow Lane", description: "A second, separate village for the tenant-isolation demo", createdById: peter.id },
  });

  await db.membership.createMany({
    data: [
      { userId: sarah.id, neighborhoodId: valley.id, role: "ADMIN" },
      { userId: judge.id, neighborhoodId: valley.id, role: "ADMIN" },
      { userId: peter.id, neighborhoodId: valley.id, role: "MEMBER" },
      { userId: lucia.id, neighborhoodId: valley.id, role: "MEMBER" },
      { userId: peter.id, neighborhoodId: hollow.id, role: "ADMIN" },
    ],
  });

  for (const r of RECIPES) {
    const { author, ...data } = r;
    await db.recipe.create({ data: { ...data, neighborhoodId: valley.id, authorId: users[author].id } });
  }
  await db.recipe.create({
    data: {
      title: "Hollow Lane secret soup",
      description: "Only visible to Hollow Lane members.",
      servings: 4,
      emoji: "🧪",
      category: "MAIN",
      ingredients: [{ quantity: "1", name: "secret" }],
      steps: ["Keep it secret."],
      allergens: [],
      allergenStatus: "DECLARED",
      crossContact: "NONE",
      mayContain: [],
      dietaryTags: [],
      neighborhoodId: hollow.id,
      authorId: peter.id,
    },
  });

  // One fresh invitation; the raw token is printed once and never stored.
  const token = randomBytes(32).toString("base64url");
  await db.invitation.create({
    data: {
      neighborhoodId: valley.id,
      tokenHash: createHash("sha256").update(token).digest("hex"),
      expiresAt: new Date(Date.now() + 14 * 24 * 3600 * 1000),
      createdById: sarah.id,
    },
  });
  const base = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

  console.log("Seeded synthetic demo data.");
  console.log(`  Accounts: sarah@, peter@, lucia@, judge@${DOMAIN} (password from DEMO_PASSWORD)`);
  console.log(`  Demo invitation to Pumpkin Valley: ${base}/join/${token}`);
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
