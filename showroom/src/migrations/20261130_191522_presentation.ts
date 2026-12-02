import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_sections_device" AS ENUM('all', 'desktop', 'mobile');
  CREATE TYPE "public"."enum__pages_v_version_sections_device" AS ENUM('all', 'desktop', 'mobile');
  CREATE TYPE "public"."enum_media_media_group" AS ENUM('Logo', 'Favicon', 'Banner', 'Product', 'Category', 'Workshop', 'Showroom', 'Gallery', 'About', 'Custom furniture', 'Bulk orders', 'Social sharing', 'Other');
  CREATE TYPE "public"."enum_settings_daily_hours_day" AS ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday');
  CREATE TYPE "public"."enum_settings_background_tone" AS ENUM('ivory', 'cream', 'white');
  CREATE TYPE "public"."enum_settings_secondary_tone" AS ENUM('sand', 'linen', 'clay');
  CREATE TYPE "public"."enum_settings_highlight_tone" AS ENUM('antique-gold', 'champagne', 'copper');
  CREATE TYPE "public"."enum_settings_font_preset" AS ENUM('heritage', 'editorial', 'modern');
  CREATE TYPE "public"."enum_settings_header_preset" AS ENUM('spacious', 'compact');
  CREATE TYPE "public"."enum_settings_footer_preset" AS ENUM('standard', 'compact');
  CREATE TYPE "public"."enum_settings_card_preset" AS ENUM('editorial', 'bordered');
  CREATE TYPE "public"."enum_settings_button_preset" AS ENUM('classic', 'rounded');
  CREATE TYPE "public"."enum_settings_radius_preset" AS ENUM('soft', 'square', 'rounded');
  CREATE TYPE "public"."enum__settings_v_version_daily_hours_day" AS ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday');
  CREATE TYPE "public"."enum__settings_v_version_background_tone" AS ENUM('ivory', 'cream', 'white');
  CREATE TYPE "public"."enum__settings_v_version_secondary_tone" AS ENUM('sand', 'linen', 'clay');
  CREATE TYPE "public"."enum__settings_v_version_highlight_tone" AS ENUM('antique-gold', 'champagne', 'copper');
  CREATE TYPE "public"."enum__settings_v_version_font_preset" AS ENUM('heritage', 'editorial', 'modern');
  CREATE TYPE "public"."enum__settings_v_version_header_preset" AS ENUM('spacious', 'compact');
  CREATE TYPE "public"."enum__settings_v_version_footer_preset" AS ENUM('standard', 'compact');
  CREATE TYPE "public"."enum__settings_v_version_card_preset" AS ENUM('editorial', 'bordered');
  CREATE TYPE "public"."enum__settings_v_version_button_preset" AS ENUM('classic', 'rounded');
  CREATE TYPE "public"."enum__settings_v_version_radius_preset" AS ENUM('soft', 'square', 'rounded');
  CREATE TABLE "settings_daily_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"day" "enum_settings_daily_hours_day",
  	"opens" varchar,
  	"closes" varchar,
  	"closed" boolean DEFAULT false,
  	"note" varchar
  );
  
  CREATE TABLE "_settings_v_version_daily_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"day" "enum__settings_v_version_daily_hours_day",
  	"opens" varchar,
  	"closes" varchar,
  	"closed" boolean DEFAULT false,
  	"note" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "pages_sections" ADD COLUMN "starts_at" timestamp(3) with time zone;
  ALTER TABLE "pages_sections" ADD COLUMN "ends_at" timestamp(3) with time zone;
  ALTER TABLE "pages_sections" ADD COLUMN "device" "enum_pages_sections_device" DEFAULT 'all';
  ALTER TABLE "_pages_v_version_sections" ADD COLUMN "starts_at" timestamp(3) with time zone;
  ALTER TABLE "_pages_v_version_sections" ADD COLUMN "ends_at" timestamp(3) with time zone;
  ALTER TABLE "_pages_v_version_sections" ADD COLUMN "device" "enum__pages_v_version_sections_device" DEFAULT 'all';
  ALTER TABLE "media" ADD COLUMN "media_group" "enum_media_media_group" DEFAULT 'Other';
  ALTER TABLE "settings" ADD COLUMN "location_note" varchar;
  ALTER TABLE "settings" ADD COLUMN "showroom_photo_id" integer;
  ALTER TABLE "settings" ADD COLUMN "latitude" numeric;
  ALTER TABLE "settings" ADD COLUMN "longitude" numeric;
  ALTER TABLE "settings" ADD COLUMN "map_embed" varchar;
  ALTER TABLE "settings" ADD COLUMN "background_tone" "enum_settings_background_tone" DEFAULT 'ivory';
  ALTER TABLE "settings" ADD COLUMN "secondary_tone" "enum_settings_secondary_tone" DEFAULT 'sand';
  ALTER TABLE "settings" ADD COLUMN "highlight_tone" "enum_settings_highlight_tone" DEFAULT 'antique-gold';
  ALTER TABLE "settings" ADD COLUMN "font_preset" "enum_settings_font_preset" DEFAULT 'heritage';
  ALTER TABLE "settings" ADD COLUMN "header_preset" "enum_settings_header_preset" DEFAULT 'spacious';
  ALTER TABLE "settings" ADD COLUMN "footer_preset" "enum_settings_footer_preset" DEFAULT 'standard';
  ALTER TABLE "settings" ADD COLUMN "card_preset" "enum_settings_card_preset" DEFAULT 'editorial';
  ALTER TABLE "settings" ADD COLUMN "button_preset" "enum_settings_button_preset" DEFAULT 'classic';
  ALTER TABLE "settings" ADD COLUMN "radius_preset" "enum_settings_radius_preset" DEFAULT 'soft';
  ALTER TABLE "settings" ADD COLUMN "announcement_visible" boolean DEFAULT true;
  ALTER TABLE "_settings_v" ADD COLUMN "version_location_note" varchar;
  ALTER TABLE "_settings_v" ADD COLUMN "version_showroom_photo_id" integer;
  ALTER TABLE "_settings_v" ADD COLUMN "version_latitude" numeric;
  ALTER TABLE "_settings_v" ADD COLUMN "version_longitude" numeric;
  ALTER TABLE "_settings_v" ADD COLUMN "version_map_embed" varchar;
  ALTER TABLE "_settings_v" ADD COLUMN "version_background_tone" "enum__settings_v_version_background_tone" DEFAULT 'ivory';
  ALTER TABLE "_settings_v" ADD COLUMN "version_secondary_tone" "enum__settings_v_version_secondary_tone" DEFAULT 'sand';
  ALTER TABLE "_settings_v" ADD COLUMN "version_highlight_tone" "enum__settings_v_version_highlight_tone" DEFAULT 'antique-gold';
  ALTER TABLE "_settings_v" ADD COLUMN "version_font_preset" "enum__settings_v_version_font_preset" DEFAULT 'heritage';
  ALTER TABLE "_settings_v" ADD COLUMN "version_header_preset" "enum__settings_v_version_header_preset" DEFAULT 'spacious';
  ALTER TABLE "_settings_v" ADD COLUMN "version_footer_preset" "enum__settings_v_version_footer_preset" DEFAULT 'standard';
  ALTER TABLE "_settings_v" ADD COLUMN "version_card_preset" "enum__settings_v_version_card_preset" DEFAULT 'editorial';
  ALTER TABLE "_settings_v" ADD COLUMN "version_button_preset" "enum__settings_v_version_button_preset" DEFAULT 'classic';
  ALTER TABLE "_settings_v" ADD COLUMN "version_radius_preset" "enum__settings_v_version_radius_preset" DEFAULT 'soft';
  ALTER TABLE "_settings_v" ADD COLUMN "version_announcement_visible" boolean DEFAULT true;
  ALTER TABLE "settings_daily_hours" ADD CONSTRAINT "settings_daily_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_settings_v_version_daily_hours" ADD CONSTRAINT "_settings_v_version_daily_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "settings_daily_hours_order_idx" ON "settings_daily_hours" USING btree ("_order");
  CREATE INDEX "settings_daily_hours_parent_id_idx" ON "settings_daily_hours" USING btree ("_parent_id");
  CREATE INDEX "_settings_v_version_daily_hours_order_idx" ON "_settings_v_version_daily_hours" USING btree ("_order");
  CREATE INDEX "_settings_v_version_daily_hours_parent_id_idx" ON "_settings_v_version_daily_hours" USING btree ("_parent_id");
  ALTER TABLE "settings" ADD CONSTRAINT "settings_showroom_photo_id_media_id_fk" FOREIGN KEY ("showroom_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_settings_v" ADD CONSTRAINT "_settings_v_version_showroom_photo_id_media_id_fk" FOREIGN KEY ("version_showroom_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "settings_showroom_photo_idx" ON "settings" USING btree ("showroom_photo_id");
  CREATE INDEX "_settings_v_version_version_showroom_photo_idx" ON "_settings_v" USING btree ("version_showroom_photo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings_daily_hours" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_settings_v_version_daily_hours" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "settings_daily_hours" CASCADE;
  DROP TABLE "_settings_v_version_daily_hours" CASCADE;
  ALTER TABLE "settings" DROP CONSTRAINT "settings_showroom_photo_id_media_id_fk";
  
  ALTER TABLE "_settings_v" DROP CONSTRAINT "_settings_v_version_showroom_photo_id_media_id_fk";
  
  DROP INDEX "settings_showroom_photo_idx";
  DROP INDEX "_settings_v_version_version_showroom_photo_idx";
  ALTER TABLE "pages_sections" DROP COLUMN "starts_at";
  ALTER TABLE "pages_sections" DROP COLUMN "ends_at";
  ALTER TABLE "pages_sections" DROP COLUMN "device";
  ALTER TABLE "_pages_v_version_sections" DROP COLUMN "starts_at";
  ALTER TABLE "_pages_v_version_sections" DROP COLUMN "ends_at";
  ALTER TABLE "_pages_v_version_sections" DROP COLUMN "device";
  ALTER TABLE "media" DROP COLUMN "media_group";
  ALTER TABLE "settings" DROP COLUMN "location_note";
  ALTER TABLE "settings" DROP COLUMN "showroom_photo_id";
  ALTER TABLE "settings" DROP COLUMN "latitude";
  ALTER TABLE "settings" DROP COLUMN "longitude";
  ALTER TABLE "settings" DROP COLUMN "map_embed";
  ALTER TABLE "settings" DROP COLUMN "background_tone";
  ALTER TABLE "settings" DROP COLUMN "secondary_tone";
  ALTER TABLE "settings" DROP COLUMN "highlight_tone";
  ALTER TABLE "settings" DROP COLUMN "font_preset";
  ALTER TABLE "settings" DROP COLUMN "header_preset";
  ALTER TABLE "settings" DROP COLUMN "footer_preset";
  ALTER TABLE "settings" DROP COLUMN "card_preset";
  ALTER TABLE "settings" DROP COLUMN "button_preset";
  ALTER TABLE "settings" DROP COLUMN "radius_preset";
  ALTER TABLE "settings" DROP COLUMN "announcement_visible";
  ALTER TABLE "_settings_v" DROP COLUMN "version_location_note";
  ALTER TABLE "_settings_v" DROP COLUMN "version_showroom_photo_id";
  ALTER TABLE "_settings_v" DROP COLUMN "version_latitude";
  ALTER TABLE "_settings_v" DROP COLUMN "version_longitude";
  ALTER TABLE "_settings_v" DROP COLUMN "version_map_embed";
  ALTER TABLE "_settings_v" DROP COLUMN "version_background_tone";
  ALTER TABLE "_settings_v" DROP COLUMN "version_secondary_tone";
  ALTER TABLE "_settings_v" DROP COLUMN "version_highlight_tone";
  ALTER TABLE "_settings_v" DROP COLUMN "version_font_preset";
  ALTER TABLE "_settings_v" DROP COLUMN "version_header_preset";
  ALTER TABLE "_settings_v" DROP COLUMN "version_footer_preset";
  ALTER TABLE "_settings_v" DROP COLUMN "version_card_preset";
  ALTER TABLE "_settings_v" DROP COLUMN "version_button_preset";
  ALTER TABLE "_settings_v" DROP COLUMN "version_radius_preset";
  ALTER TABLE "_settings_v" DROP COLUMN "version_announcement_visible";
  DROP TYPE "public"."enum_pages_sections_device";
  DROP TYPE "public"."enum__pages_v_version_sections_device";
  DROP TYPE "public"."enum_media_media_group";
  DROP TYPE "public"."enum_settings_daily_hours_day";
  DROP TYPE "public"."enum_settings_background_tone";
  DROP TYPE "public"."enum_settings_secondary_tone";
  DROP TYPE "public"."enum_settings_highlight_tone";
  DROP TYPE "public"."enum_settings_font_preset";
  DROP TYPE "public"."enum_settings_header_preset";
  DROP TYPE "public"."enum_settings_footer_preset";
  DROP TYPE "public"."enum_settings_card_preset";
  DROP TYPE "public"."enum_settings_button_preset";
  DROP TYPE "public"."enum_settings_radius_preset";
  DROP TYPE "public"."enum__settings_v_version_daily_hours_day";
  DROP TYPE "public"."enum__settings_v_version_background_tone";
  DROP TYPE "public"."enum__settings_v_version_secondary_tone";
  DROP TYPE "public"."enum__settings_v_version_highlight_tone";
  DROP TYPE "public"."enum__settings_v_version_font_preset";
  DROP TYPE "public"."enum__settings_v_version_header_preset";
  DROP TYPE "public"."enum__settings_v_version_footer_preset";
  DROP TYPE "public"."enum__settings_v_version_card_preset";
  DROP TYPE "public"."enum__settings_v_version_button_preset";
  DROP TYPE "public"."enum__settings_v_version_radius_preset";`)
}
