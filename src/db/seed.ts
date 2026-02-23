import { type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { seed } from "drizzle-seed";
import { locationSchema as location } from "./schema/location.schema";
import { plantSchema as plant } from "./schema/plant.schema";
import {
  plantTagSchema as tag,
  plantTagJunctionSchema as junction,
} from "./schema/plant_tags.schema";
import { PLANT_NAMES, SPECIES, BIOS, COMMON_PLANT_TAGS } from "./seed_data";

export async function seedDatabase(db: NeonHttpDatabase) {
  // Check if data already exists to prevent duplicate seeding
  const existingTags = await db.select().from(tag).limit(1);
  if (existingTags.length > 0) {
    console.log("Database already seeded. Skipping.");
    return;
  }

  console.log("Seeding database...");

  await seed(db, { location, plant, tag }).refine((functions) => ({
    tag: {
      count: 10,
      columns: {
        name: functions.valuesFromArray({ values: COMMON_PLANT_TAGS }),
      },
    },
    plant: {
      count: 40,
      columns: {
        name: functions.valuesFromArray({ values: PLANT_NAMES }),
        species: functions.valuesFromArray({ values: SPECIES }),
        bio: functions.valuesFromArray({ values: BIOS }),
        status: functions.valuesFromArray({
          values: [...plant.status.enumValues],
        }),
        pot_type: functions.valuesFromArray({
          values: [...plant.pot_type.enumValues],
        }),
        soil_type: functions.valuesFromArray({
          values: [...plant.soil_type.enumValues],
        }),
        pot_size: functions.int({ minValue: 4, maxValue: 30 }),
        height: functions.int({ minValue: 5, maxValue: 200 }),
        spread: functions.int({ minValue: 5, maxValue: 100 }),
      },
    },
    location: {
      count: 10,
      columns: {
        indoor_outdoor: functions.valuesFromArray({
          values: [...location.indoor_outdoor.enumValues],
        }),
        light_direction: functions.valuesFromArray({
          values: [...location.light_direction.enumValues],
        }),
        light_type: functions.valuesFromArray({
          values: [...location.light_type.enumValues],
        }),
        window_proximity: functions.int({ maxValue: 100, minValue: 0 }),
        notes: functions.loremIpsum({ sentencesCount: 1 }),
        light_value: functions.valuesFromArray({
          values: [...location.light_value.enumValues],
        }),
      },
    },
  }));

  // Seed the junction table to create plant-tag relationships
  console.log("Creating plant-tag relationships...");

  // Get all plants and tags from the database
  const plants = await db.select({ id: plant.id }).from(plant);
  const tags = await db.select({ id: tag.id }).from(tag);

  // Create random plant-tag relationships
  // Each plant gets 1-4 random tags
  const junctionData = [];

  for (const p of plants) {
    // Random number of tags per plant (1-4)
    const numTags = Math.floor(Math.random() * 4) + 1;

    // Shuffle tags using Fisher-Yates algorithm for proper randomization
    const shuffledTags = [...tags];
    for (let i = shuffledTags.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledTags[i], shuffledTags[j]] = [shuffledTags[j]!, shuffledTags[i]!];
    }
    const selectedTags = shuffledTags.slice(0, numTags);

    for (const t of selectedTags) {
      junctionData.push({
        plant_id: p.id,
        tag_id: t.id,
      });
    }
  }

  // Insert all junction relationships
  await db.insert(junction).values(junctionData);

  console.log(
    `Seeding complete. Created ${junctionData.length} plant-tag relationships.`,
  );
}
