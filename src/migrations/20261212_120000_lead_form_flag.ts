import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** site_settings.lead_form_enabled. Написана вручную (без Postgres в среде разработки). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN "lead_form_enabled" boolean DEFAULT false;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP COLUMN "lead_form_enabled";`)
}
