import { type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { seed } from "drizzle-seed";
import { locationSchema as location } from "./schema/location.schema";
import { plantSchema as plant } from "./schema/plant.schema";
import { plantTagSchema as tag } from "./schema/plant_tags";
import { PLANT_NAMES, SPECIES, BIOS, COMMON_PLANT_TAGS } from "./seed_data";

export async function seedDatabase(db: NeonHttpDatabase) {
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

  console.log("Seeding complete.");
}
