import { plantSchema } from "../plant.schema";
import { plantTagSchema } from "../plant_tags";
import { integer, pgTable, primaryKey } from "drizzle-orm/pg-core";

export const plantTagJunctionSchema = pgTable(
  "plant_tag_junction",
  {
    plant_id: integer("plant_id")
      .references(() => plantSchema.id, { onDelete: "cascade" })
      .notNull(),
    tag_id: integer("tag_id")
      .references(() => plantTagSchema.id, { onDelete: "cascade" })
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.plant_id, table.tag_id] })],
);
