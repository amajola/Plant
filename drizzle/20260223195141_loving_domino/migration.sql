CREATE TABLE "plant_tag_junction" (
	"plant_id" integer,
	"tag_id" integer,
	CONSTRAINT "plant_tag_junction_pkey" PRIMARY KEY("plant_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "plant_tag" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "plant_tag_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" varchar(160) NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "tag_name_lowercase" CHECK ("name" = lower("name"))
);
--> statement-breakpoint
ALTER TABLE "location" ALTER COLUMN "created_at" SET DATA TYPE timestamp USING "created_at"::timestamp;--> statement-breakpoint
ALTER TABLE "plant" ALTER COLUMN "deleted_at" SET DATA TYPE timestamp USING "deleted_at"::timestamp;--> statement-breakpoint
ALTER TABLE "plant_tag_junction" ADD CONSTRAINT "plant_tag_junction_plant_id_plant_id_fkey" FOREIGN KEY ("plant_id") REFERENCES "plant"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "plant_tag_junction" ADD CONSTRAINT "plant_tag_junction_tag_id_plant_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "plant_tag"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "plant" DROP CONSTRAINT "plant_location_id_location_id_fkey", ADD CONSTRAINT "plant_location_id_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "location"("id") ON DELETE SET NULL;