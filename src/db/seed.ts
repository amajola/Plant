import { type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { seed } from "drizzle-seed";
import { locationSchema as location } from "./schema/location.schema";
import { plantSchema as plant, type Plant } from "./schema/plant.schema";
import {
  plantTagSchema as tag,
  plantTagJunctionSchema as junction,
} from "./schema/plant_tags.schema";
import {
  PLANT_NAMES,
  SPECIES,
  BIOS,
  COMMON_PLANT_TAGS,
  WATER_TYPES,
  FERTILISER_NAMES,
  PESTICIDE_PRODUCTS,
  TARGET_PESTS,
  APPLICATION_METHODS,
  PRUNING_REASONS,
  PESTICIDE_REASONS,
  POT_TYPES,
  SOIL_TYPES,
  RELOCATION_REASONS,
  CUSTOM_EVENT_TITLES,
  EVENT_NOTES,
} from "./seed_data";
import {
  plantEventSchema as plantEvent,
  type CareEventDetails,
  type PlantEvent,
} from "./schema/plant_event";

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
  const locations = await db.select({ id: location.id }).from(location);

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

  console.log(`Created ${junctionData.length} plant-tag relationships.`);

  // Seed plant events
  console.log("Creating plant events...");

  const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]!;
  const randInt = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  const eventTypes: NonNullable<PlantEvent["event_type"]>[] = [
    "watering_event",
    "relocation_event",
    "pesticide_event",
    "pesticide_event",
    "pruning_event",
    "repotting_event",
    "custom_event",
  ];

  type EventRow = typeof plantEvent.$inferInsert;
  const eventData: EventRow[] = [];

  for (const p of plants) {
    const numEvents = randInt(1, 5);

    for (let i = 0; i < numEvents; i++) {
      const event_type = pick(eventTypes);
      let event: CareEventDetails;

      switch (event_type) {
        case "watering_event":
          event = { amount: randInt(50, 500), water_type: pick(WATER_TYPES) };
          break;
        case "relocation_event":
          const fromLocation = pick(locations).id;
          let toLocation = pick(locations).id;
          // Ensure from and to locations are different
          while (toLocation === fromLocation && locations.length > 1) {
            toLocation = pick(locations).id;
          }
          event = {
            from_location_id: fromLocation,
            to_location_id: toLocation,
            reason: pick(RELOCATION_REASONS),
          };
          break;
        case "fertiliser_event":
          event = {
            fertiliser_name: pick(FERTILISER_NAMES),
            amount: randInt(5, 50),
            dilution: randInt(1, 20),
          };
          break;
        case "pesticide_event":
          event = {
            product_name: pick(PESTICIDE_PRODUCTS),
            reason: pick(PESTICIDE_REASONS),
            target_pest: pick(TARGET_PESTS),
            application_method: pick(APPLICATION_METHODS),
          };
          break;
        case "pruning_event":
          event = { reason: pick(PRUNING_REASONS) };
          break;
        case "repotting_event":
          event = {
            new_pot_size: randInt(4, 30),
            new_pot_type: pick(POT_TYPES),
            new_soil_type: pick(SOIL_TYPES),
          };
          break;
        case "custom_event":
          event = { title: pick(CUSTOM_EVENT_TITLES) };
          break;
        default:
          continue;
      }

      eventData.push({
        plant_id: p.id,
        event_type,
        event,
        notes: pick(EVENT_NOTES),
      });
    }
  }

  await db.insert(plantEvent).values(eventData);

  console.log(`Seeding complete. Created ${eventData.length} plant events.`);
}
