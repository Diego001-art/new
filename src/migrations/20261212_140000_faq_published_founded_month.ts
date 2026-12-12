import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** faq.published (скрытие вопроса) и site_settings.founded_month. Написана вручную. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "faq" ADD COLUMN "published" boolean DEFAULT true;
   ALTER TABLE "site_settings" ADD COLUMN "founded_month" numeric;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "faq" DROP COLUMN "published";
   ALTER TABLE "site_settings" DROP COLUMN "founded_month";`)
}
