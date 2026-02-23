import { defineRelations } from "drizzle-orm";
import { plantSchema } from "../plant.schema";
import { plantTagSchema, plantTagJunctionSchema } from "../plant_tags.schema";

// Relations for plantSchema
export const plantTagRelations = defineRelations(
  { plantSchema, plantTagSchema, plantTagJunctionSchema },
  (relation) => ({
    plantSchema: {
      plantTags: relation.many.plantTagJunctionSchema(),
    },
    plantTagSchema: {
      plantTags: relation.many.plantTagJunctionSchema(),
    },
    plantTagJunctionSchema: {
      plant: relation.one.plantSchema({
        from: relation.plantTagJunctionSchema.plant_id,
        to: relation.plantSchema.id,
      }),
      tag: relation.one.plantTagSchema({
        from: relation.plantTagJunctionSchema.tag_id,
        to: relation.plantTagSchema.id,
      }),
    },
  }),
);
