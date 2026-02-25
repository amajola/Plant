import { drizzle } from "drizzle-orm/neon-http";
import { seedDatabase } from "./src/db/seed";
import { reset } from "drizzle-seed";
import { locationSchema } from "./src/db/schema/location.schema";
import { plantSchema } from "./src/db/schema/plant.schema";
import { plantEventSchema } from "./src/db/schema/plant_event";
import {
  plantTagJunctionSchema,
  plantTagSchema,
} from "./src/db/schema/plant_tags.schema";

// Interface Merged the .env file
declare module "bun" {
  interface Env {
    DATABASE_URL: string;
  }
}

async function main() {
  const db = drizzle(process.env.DATABASE_URL);
  await reset(db, {
    plantSchema,
    locationSchema,
    plantEventSchema,
    plantTagSchema,
    plantTagJunctionSchema,
  });
  await seedDatabase(db);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
