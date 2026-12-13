import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** site_settings.legal_name стал необязательным. Написана вручную (без Postgres в среде разработки). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "legal_name" DROP NOT NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "site_settings" SET "legal_name" = '' WHERE "legal_name" IS NULL;
   ALTER TABLE "site_settings" ALTER COLUMN "legal_name" SET NOT NULL;`)
}
