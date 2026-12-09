import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Фото: media.blur_data_u_r_l, site_settings.hero_image_id / about_image_id. Написана вручную (без Postgres в среде разработки). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN "blur_data_u_r_l" varchar;
   ALTER TABLE "site_settings" ADD COLUMN "hero_image_id" integer;
   ALTER TABLE "site_settings" ADD COLUMN "about_image_id" integer;
   ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_about_image_id_media_id_fk" FOREIGN KEY ("about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
   CREATE INDEX "site_settings_hero_image_idx" ON "site_settings" USING btree ("hero_image_id");
   CREATE INDEX "site_settings_about_image_idx" ON "site_settings" USING btree ("about_image_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_hero_image_id_media_id_fk";
   ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_about_image_id_media_id_fk";
   DROP INDEX "site_settings_hero_image_idx";
   DROP INDEX "site_settings_about_image_idx";
   ALTER TABLE "site_settings" DROP COLUMN "hero_image_id";
   ALTER TABLE "site_settings" DROP COLUMN "about_image_id";
   ALTER TABLE "media" DROP COLUMN "blur_data_u_r_l";`)
}
