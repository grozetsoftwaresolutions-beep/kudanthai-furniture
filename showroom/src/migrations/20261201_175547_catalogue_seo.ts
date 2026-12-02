import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "products_variants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"description" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "_products_v_version_variants" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"description" varchar,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "redirects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"from_path" varchar NOT NULL,
  	"to_path" varchar NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"permanent" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "pages" ADD COLUMN "canonical_path" varchar;
  ALTER TABLE "pages" ADD COLUMN "no_index" boolean DEFAULT false;
  ALTER TABLE "_pages_v" ADD COLUMN "version_canonical_path" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_no_index" boolean DEFAULT false;
  ALTER TABLE "categories" ADD COLUMN "canonical_path" varchar;
  ALTER TABLE "categories" ADD COLUMN "no_index" boolean DEFAULT false;
  ALTER TABLE "_categories_v" ADD COLUMN "version_canonical_path" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_no_index" boolean DEFAULT false;
  ALTER TABLE "products" ADD COLUMN "canonical_path" varchar;
  ALTER TABLE "products" ADD COLUMN "no_index" boolean DEFAULT false;
  ALTER TABLE "_products_v" ADD COLUMN "version_canonical_path" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_no_index" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "redirects_id" integer;
  ALTER TABLE "settings" ADD COLUMN "canonical_path" varchar;
  ALTER TABLE "settings" ADD COLUMN "no_index" boolean DEFAULT false;
  ALTER TABLE "_settings_v" ADD COLUMN "version_canonical_path" varchar;
  ALTER TABLE "_settings_v" ADD COLUMN "version_no_index" boolean DEFAULT false;
  ALTER TABLE "products_variants" ADD CONSTRAINT "products_variants_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_variants" ADD CONSTRAINT "products_variants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_variants" ADD CONSTRAINT "_products_v_version_variants_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_version_variants" ADD CONSTRAINT "_products_v_version_variants_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_variants_order_idx" ON "products_variants" USING btree ("_order");
  CREATE INDEX "products_variants_parent_id_idx" ON "products_variants" USING btree ("_parent_id");
  CREATE INDEX "products_variants_image_idx" ON "products_variants" USING btree ("image_id");
  CREATE INDEX "_products_v_version_variants_order_idx" ON "_products_v_version_variants" USING btree ("_order");
  CREATE INDEX "_products_v_version_variants_parent_id_idx" ON "_products_v_version_variants" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_variants_image_idx" ON "_products_v_version_variants" USING btree ("image_id");
  CREATE UNIQUE INDEX "redirects_from_path_idx" ON "redirects" USING btree ("from_path");
  CREATE INDEX "redirects_updated_at_idx" ON "redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "redirects" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_redirects_id_idx" ON "payload_locked_documents_rels" USING btree ("redirects_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_variants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_variants" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "redirects" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "products_variants" CASCADE;
  DROP TABLE "_products_v_version_variants" CASCADE;
  DROP TABLE "redirects" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_redirects_fk";
  
  DROP INDEX "payload_locked_documents_rels_redirects_id_idx";
  ALTER TABLE "pages" DROP COLUMN "canonical_path";
  ALTER TABLE "pages" DROP COLUMN "no_index";
  ALTER TABLE "_pages_v" DROP COLUMN "version_canonical_path";
  ALTER TABLE "_pages_v" DROP COLUMN "version_no_index";
  ALTER TABLE "categories" DROP COLUMN "canonical_path";
  ALTER TABLE "categories" DROP COLUMN "no_index";
  ALTER TABLE "_categories_v" DROP COLUMN "version_canonical_path";
  ALTER TABLE "_categories_v" DROP COLUMN "version_no_index";
  ALTER TABLE "products" DROP COLUMN "canonical_path";
  ALTER TABLE "products" DROP COLUMN "no_index";
  ALTER TABLE "_products_v" DROP COLUMN "version_canonical_path";
  ALTER TABLE "_products_v" DROP COLUMN "version_no_index";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "redirects_id";
  ALTER TABLE "settings" DROP COLUMN "canonical_path";
  ALTER TABLE "settings" DROP COLUMN "no_index";
  ALTER TABLE "_settings_v" DROP COLUMN "version_canonical_path";
  ALTER TABLE "_settings_v" DROP COLUMN "version_no_index";`)
}
