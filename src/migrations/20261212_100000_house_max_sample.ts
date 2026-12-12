import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** site_settings.address_house, site_settings.max_url, reviews.is_sample. Написана вручную (без Postgres в среде разработки). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN "address_house" varchar;
   ALTER TABLE "site_settings" ADD COLUMN "max_url" varchar;
   ALTER TABLE "reviews" ADD COLUMN "is_sample" boolean DEFAULT false;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP COLUMN "address_house";
   ALTER TABLE "site_settings" DROP COLUMN "max_url";
   ALTER TABLE "reviews" DROP COLUMN "is_sample";`)
}
