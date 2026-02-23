import {
  check,
  integer,
  pgTable,
  primaryKey,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { plantSchema } from "./plant.schema";
import { sql, type InferInsertModel, type InferSelectModel } from "drizzle-orm";

// To-do add a user to map the tag to the user that created it
export const plantTagSchema = pgTable(
  "plant_tag",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: varchar({ length: 160 }).notNull().unique(),
    created_at: timestamp().defaultNow(),
  },
  (table) => [
    check("tag_name_lowercase", sql`${table.name} = lower(${table.name})`),
    // This will come once we have BetterAuth
    // uniqueIndex("unique_tag_per_user").on(table.name, table.username)
  ],
);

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

export type Tag = InferSelectModel<typeof plantTagSchema>;
export type NewTag = InferInsertModel<typeof plantTagSchema>;

export type PlantTagJunction = InferSelectModel<typeof plantTagJunctionSchema>;
export type NewPlantTagJunction = InferInsertModel<
  typeof plantTagJunctionSchema
>;
