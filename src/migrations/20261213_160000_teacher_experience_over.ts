import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** teachers.experience_over («более N лет»). Написана вручную (без Postgres в среде разработки). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "teachers" ADD COLUMN "experience_over" boolean DEFAULT false;
   ALTER TABLE "_teachers_v" ADD COLUMN "version_experience_over" boolean DEFAULT false;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "teachers" DROP COLUMN "experience_over";
   ALTER TABLE "_teachers_v" DROP COLUMN "version_experience_over";`)
}
