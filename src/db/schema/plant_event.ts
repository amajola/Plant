import {
  check,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { plantSchema } from "./plant.schema";
import { sql, type InferInsertModel, type InferSelectModel } from "drizzle-orm";

type Water_Event = {
  amount: number;
  water_type: string | null;
};

type Relocation_Event = {
  from_location_id: number;
  to_location_id: number;
  reason: string | null;
};

type Fertiliser_Event = {
  fertiliser_name: string | null;
  amount: number;
  dilution: number;
};

type Pesticide_Event = {
  product_name: string | null;
  reason: string | null;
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

export const plantEventSchema = pgTable(
  "plant_event",
  {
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
        "fertiliser_event",
        "pesticide_event",
        "pruning_event",
        "repotting_event",
        "custom_event",
      ],
    }).notNull(),
    event: jsonb().$type<CareEventDetails>().notNull(),
  },
  (table) => [
    check(
      "event_matches_event_type",
      sql`
        (${table.event_type} = 'watering_event'    AND (${table.event} ? 'amount'))
        OR (${table.event_type} = 'relocation_event'  AND (${table.event} ? 'from_location_id') AND (${table.event} ? 'to_location_id'))
        OR (${table.event_type} = 'fertiliser_event' AND (${table.event} ? 'amount') AND (${table.event} ? 'dilution'))
        OR (${table.event_type} = 'pesticide_event'   AND (${table.event} ? 'target_pest') AND (${table.event} ? 'application_method'))
        OR (${table.event_type} = 'pruning_event'     AND (${table.event} ? 'reason'))
        OR (${table.event_type} = 'repotting_event'   AND (${table.event} ? 'new_pot_size') AND (${table.event} ? 'new_pot_type') AND (${table.event} ? 'new_soil_type'))
        OR (${table.event_type} = 'custom_event'      AND (${table.event} ? 'title'))
      `,
    ),
  ],
);

export type PlantEvent = InferSelectModel<typeof plantEventSchema>;
export type NewPlantEvent = InferInsertModel<typeof plantEventSchema>;
