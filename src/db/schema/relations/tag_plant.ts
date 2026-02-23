import { relations } from "drizzle-orm";
import { plantSchema } from "../plant.schema";
import { plantTagSchema, plantTagJunctionSchema } from "../plant_tags.schema";

// Relations for plantSchema
export const plantRelations = relations(plantSchema, ({ many }) => ({
  plantTags: many(plantTagJunctionSchema),
}));

// Relations for plantTagSchema
export const plantTagRelations = relations(plantTagSchema, ({ many }) => ({
  plantTags: many(plantTagJunctionSchema),
}));

// Relations for plantTagJunctionSchema
export const plantTagJunctionRelations = relations(
  plantTagJunctionSchema,
  ({ one }) => ({
    plant: one(plantSchema, {
      fields: [plantTagJunctionSchema.plant_id],
      references: [plantSchema.id],
    }),
    tag: one(plantTagSchema, {
      fields: [plantTagJunctionSchema.tag_id],
      references: [plantTagSchema.id],
    }),
  }),
);
