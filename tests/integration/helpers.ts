import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { createNeighborhood } from "@/features/neighborhoods/service";

/** Synthetic fixtures only. Each call creates fresh, uniquely named records. */
export async function makeUser(name = "Neighbor") {
  const id = randomUUID().slice(0, 8);
  return db.user.create({
    data: { email: `${name.toLowerCase()}-${id}@test.boohood.local`, passwordHash: "x", displayName: `${name} ${id}` },
  });
}

export async function makeNeighborhood(adminName = "Keeper") {
  const admin = await makeUser(adminName);
  const n = await createNeighborhood(admin.id, { name: `Test village ${randomUUID().slice(0, 6)}` });
  return { admin, neighborhood: n };
}

export async function addMember(userId: string, neighborhoodId: string, role: "ADMIN" | "MEMBER" = "MEMBER") {
  return db.membership.create({ data: { userId, neighborhoodId, role } });
}

export const sampleRecipe = {
  title: "Ghostly cupcakes",
  description: "Vanilla cupcakes with meringue ghosts.",
  servings: 12,
  ingredients: [
    { name: "Flour", quantity: "200 g" },
    { name: "Eggs", quantity: "3" },
  ],
  steps: ["Mix", "Bake for 20 minutes"],
  allergens: ["GLUTEN", "EGGS"],
  allergenStatus: "DECLARED",
  crossContact: "MAY_CONTAIN",
  mayContain: ["TREE_NUTS"],
  dietaryTags: ["VEGETARIAN"],
};
