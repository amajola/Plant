import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { plantSchema } from "./plant.schema";
import type { InferInsertModel, InferSelectModel } from "drizzle-orm";

type Water_Event = {
  amount: number;
  water_type: string;
};

type Relocation_Event = {
  from_location_id: string;
  to_location_id: string;
  reason: string;
};

type Fertiliser_Event = {
  fertiliser_name: string;
  amount: number;
  dilution: number;
};

type Pesticide_Event = {
  product_name: string;
  reason: string;
  target_pest: string;
  application_method: string;
};

type Pruning_Event = {
  reason: string;
};

type Repotting_Event = {
  new_pot_size: number;
  new_pot_type: string;
  new_soil_type: string;
};

type Custom_Event = {
  title: string;
};

export type CareEventDetails =
  | Pruning_Event
  | Repotting_Event
  | Custom_Event
  | Water_Event
  | Relocation_Event
  | Fertiliser_Event
  | Pesticide_Event;

export const plantEventSchema = pgTable("plant_event", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  plant_id: integer("plant_id")
    .references(() => plantSchema.id, {
      onDelete: "cascade",
    })
    .notNull(),
  created_at: timestamp().defaultNow(),
  deleted_at: timestamp(),
  notes: text(),
  event_type: varchar({
    enum: [
      "watering_event",
      "relocation_event",
      "fertilizing_event",
      "pesticide_event",
      "pruning_event",
      "repotting_event",
      "custom_event",
    ],
  }).notNull(),
  event: jsonb().$type<CareEventDetails>().notNull(),
});

export type PlantEvent = InferSelectModel<typeof plantEventSchema>;
export type NewPlantEvent = InferInsertModel<typeof plantEventSchema>;
