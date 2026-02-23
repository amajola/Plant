import { defineRelations } from "drizzle-orm";
import { plantSchema } from "../plant.schema";
import { plantTagSchema } from "../plant_tags";

export const locationPlantRelations = defineRelations(
  { plantSchema, plantTagSchema },
  (relation) => ({
    plantSchema: {
      tags: relation.many.plantSchema({
        to: relation.plantTagSchema.id,
        from: relation.plantSchema.id,
      }),
    },
    plantTagSchema: {
      plants: relation.many.plantTagSchema({
        to: relation.plantTagSchema.id,
        from: relation.plantSchema.id,
      }),
    },
  }),
);
