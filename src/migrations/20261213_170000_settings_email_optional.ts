import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** site_settings.email стал необязательным. Написана вручную (без Postgres в среде разработки). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "email" DROP NOT NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "site_settings" SET "email" = '' WHERE "email" IS NULL;
   ALTER TABLE "site_settings" ALTER COLUMN "email" SET NOT NULL;`)
}
