import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_subjects_icon" AS ENUM('calculator', 'languages', 'book-open', 'flask-conical', 'atom', 'globe', 'landmark', 'laptop');
  CREATE TYPE "public"."enum_subjects_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__subjects_v_version_icon" AS ENUM('calculator', 'languages', 'book-open', 'flask-conical', 'atom', 'globe', 'landmark', 'laptop');
  CREATE TYPE "public"."enum__subjects_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_courses_formats" AS ENUM('group', 'individual', 'online');
  CREATE TYPE "public"."enum_courses_prices_by_format_format" AS ENUM('group', 'individual', 'online');
  CREATE TYPE "public"."enum_courses_level" AS ENUM('1-4-klass', '5-9-klass', '10-11-klass', 'oge', 'ege', 'ege-profil', 'ege-baza');
  CREATE TYPE "public"."enum_courses_level_kind" AS ENUM('class', 'exam');
  CREATE TYPE "public"."enum_courses_price_unit" AS ENUM('lesson', 'month', 'course');
  CREATE TYPE "public"."enum_courses_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__courses_v_version_formats" AS ENUM('group', 'individual', 'online');
  CREATE TYPE "public"."enum__courses_v_version_prices_by_format_format" AS ENUM('group', 'individual', 'online');
  CREATE TYPE "public"."enum__courses_v_version_level" AS ENUM('1-4-klass', '5-9-klass', '10-11-klass', 'oge', 'ege', 'ege-profil', 'ege-baza');
  CREATE TYPE "public"."enum__courses_v_version_level_kind" AS ENUM('class', 'exam');
  CREATE TYPE "public"."enum__courses_v_version_price_unit" AS ENUM('lesson', 'month', 'course');
  CREATE TYPE "public"."enum__courses_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_teachers_social_links_type" AS ENUM('vk', 'telegram', 'other');
  CREATE TYPE "public"."enum_teachers_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__teachers_v_version_social_links_type" AS ENUM('vk', 'telegram', 'other');
  CREATE TYPE "public"."enum__teachers_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_schedule_day_of_week" AS ENUM('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun');
  CREATE TYPE "public"."enum_schedule_place" AS ENUM('office', 'online');
  CREATE TYPE "public"."enum_reviews_author_role" AS ENUM('student', 'parent');
  CREATE TYPE "public"."enum_reviews_source" AS ENUM('site', 'yandex', '2gis', 'google', 'vk');
  CREATE TYPE "public"."enum_reviews_status" AS ENUM('pending', 'published', 'rejected');
  CREATE TYPE "public"."enum_posts_category" AS ENUM('ege', 'oge', 'school', 'parents', 'news');
  CREATE TYPE "public"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_version_category" AS ENUM('ege', 'oge', 'school', 'parents', 'news');
  CREATE TYPE "public"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_faq_scope" AS ENUM('global', 'subject', 'course');
  CREATE TYPE "public"."enum_faq_category" AS ENUM('booking', 'payment', 'lessons', 'online', 'other');
  CREATE TYPE "public"."enum_leads_messenger" AS ENUM('phone', 'whatsapp', 'telegram');
  CREATE TYPE "public"."enum_leads_status" AS ENUM('new', 'in-work', 'enrolled', 'rejected', 'spam');
  CREATE TYPE "public"."enum_leads_notifications_delivery_telegram" AS ENUM('pending', 'ok', 'failed', 'skipped');
  CREATE TYPE "public"."enum_leads_notifications_delivery_email" AS ENUM('pending', 'ok', 'failed', 'skipped');
  CREATE TYPE "public"."enum_media_kind" AS ENUM('photo', 'diploma', 'document', 'cover');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TYPE "public"."enum_redirects_to_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_redirects_type" AS ENUM('301', '302');
  CREATE TYPE "public"."enum_site_settings_work_hours_days" AS ENUM('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun');
  CREATE TYPE "public"."enum_navigation_header_children_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_navigation_header_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_navigation_footer_links_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_seo_defaults_twitter_card" AS ENUM('summary', 'summary_large_image');
  CREATE TABLE "subjects_how_it_works" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "subjects_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "subjects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"h1" varchar,
  	"short_description" varchar,
  	"intro" jsonb,
  	"icon" "enum_subjects_icon",
  	"image_id" integer,
  	"order" numeric DEFAULT 0,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_og_image_id" integer,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_canonical" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_subjects_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_subjects_v_version_how_it_works" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_subjects_v_version_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_subjects_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_h1" varchar,
  	"version_short_description" varchar,
  	"version_intro" jsonb,
  	"version_icon" "enum__subjects_v_version_icon",
  	"version_image_id" integer,
  	"version_order" numeric DEFAULT 0,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_og_image_id" integer,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_canonical" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__subjects_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "courses_formats" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_courses_formats",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "courses_prices_by_format" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"format" "enum_courses_prices_by_format_format",
  	"price" numeric
  );
  
  CREATE TABLE "courses_audience" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "courses_programme" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "courses_format_info" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "courses_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "courses_districts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar
  );
  
  CREATE TABLE "courses" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"h1" varchar,
  	"short_description" varchar,
  	"subject_id" integer,
  	"level" "enum_courses_level",
  	"level_kind" "enum_courses_level_kind",
  	"price" numeric,
  	"price_unit" "enum_courses_price_unit" DEFAULT 'lesson',
  	"trial_available" boolean DEFAULT true,
  	"duration_lesson_minutes" numeric,
  	"duration_lessons_per_week" numeric,
  	"duration_course_months" numeric,
  	"group_size_max" numeric,
  	"description" jsonb,
  	"result" varchar,
  	"image_id" integer,
  	"is_placeholder" boolean DEFAULT false,
  	"order" numeric DEFAULT 0,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_og_image_id" integer,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_canonical" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_courses_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "courses_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"teachers_id" integer,
  	"faq_id" integer
  );
  
  CREATE TABLE "_courses_v_version_formats" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__courses_v_version_formats",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_courses_v_version_prices_by_format" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"format" "enum__courses_v_version_prices_by_format_format",
  	"price" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v_version_audience" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v_version_programme" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v_version_format_info" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v_version_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v_version_districts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_h1" varchar,
  	"version_short_description" varchar,
  	"version_subject_id" integer,
  	"version_level" "enum__courses_v_version_level",
  	"version_level_kind" "enum__courses_v_version_level_kind",
  	"version_price" numeric,
  	"version_price_unit" "enum__courses_v_version_price_unit" DEFAULT 'lesson',
  	"version_trial_available" boolean DEFAULT true,
  	"version_duration_lesson_minutes" numeric,
  	"version_duration_lessons_per_week" numeric,
  	"version_duration_course_months" numeric,
  	"version_group_size_max" numeric,
  	"version_description" jsonb,
  	"version_result" varchar,
  	"version_image_id" integer,
  	"version_is_placeholder" boolean DEFAULT false,
  	"version_order" numeric DEFAULT 0,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_og_image_id" integer,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_canonical" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__courses_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_courses_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"teachers_id" integer,
  	"faq_id" integer
  );
  
  CREATE TABLE "teachers_education" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"institution" varchar,
  	"speciality" varchar,
  	"year_to" numeric
  );
  
  CREATE TABLE "teachers_diplomas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"file_id" integer,
  	"issued_by" varchar,
  	"year" numeric
  );
  
  CREATE TABLE "teachers_achievements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"year" numeric,
  	"source_url" varchar,
  	"proof_file_id" integer
  );
  
  CREATE TABLE "teachers_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" "enum_teachers_social_links_type",
  	"url" varchar
  );
  
  CREATE TABLE "teachers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"full_name" varchar,
  	"slug" varchar,
  	"photo_id" integer,
  	"position" varchar,
  	"experience_years" numeric,
  	"experience_checked_at" timestamp(3) with time zone,
  	"bio" jsonb,
  	"quote" varchar,
  	"is_published" boolean DEFAULT false,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_og_image_id" integer,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_canonical" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_teachers_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "teachers_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subjects_id" integer
  );
  
  CREATE TABLE "_teachers_v_version_education" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"institution" varchar,
  	"speciality" varchar,
  	"year_to" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_teachers_v_version_diplomas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"file_id" integer,
  	"issued_by" varchar,
  	"year" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_teachers_v_version_achievements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"year" numeric,
  	"source_url" varchar,
  	"proof_file_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_teachers_v_version_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"type" "enum__teachers_v_version_social_links_type",
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_teachers_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_full_name" varchar,
  	"version_slug" varchar,
  	"version_photo_id" integer,
  	"version_position" varchar,
  	"version_experience_years" numeric,
  	"version_experience_checked_at" timestamp(3) with time zone,
  	"version_bio" jsonb,
  	"version_quote" varchar,
  	"version_is_published" boolean DEFAULT false,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_og_image_id" integer,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_canonical" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__teachers_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_teachers_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subjects_id" integer
  );
  
  CREATE TABLE "schedule" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"course_id" integer NOT NULL,
  	"teacher_id" integer NOT NULL,
  	"day_of_week" "enum_schedule_day_of_week" NOT NULL,
  	"time_start" varchar NOT NULL,
  	"time_end" varchar NOT NULL,
  	"place" "enum_schedule_place" NOT NULL,
  	"room" varchar,
  	"online_link" varchar,
  	"seats_total" numeric,
  	"seats_free" numeric NOT NULL,
  	"group_label" varchar,
  	"start_date" timestamp(3) with time zone,
  	"is_active" boolean DEFAULT true,
  	"is_placeholder" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "reviews" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"author_name" varchar NOT NULL,
  	"author_role" "enum_reviews_author_role" NOT NULL,
  	"course_id" integer,
  	"teacher_id" integer,
  	"text" varchar NOT NULL,
  	"rating" numeric NOT NULL,
  	"review_date" timestamp(3) with time zone NOT NULL,
  	"source" "enum_reviews_source",
  	"source_url" varchar,
  	"status" "enum_reviews_status" DEFAULT 'pending' NOT NULL,
  	"consent" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"excerpt" varchar,
  	"author_id" integer,
  	"category" "enum_posts_category",
  	"cover_id" integer,
  	"content" jsonb,
  	"published_at" timestamp(3) with time zone,
  	"reading_time" numeric,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_og_image_id" integer,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_canonical" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "posts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subjects_id" integer,
  	"courses_id" integer
  );
  
  CREATE TABLE "_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_excerpt" varchar,
  	"version_author_id" integer,
  	"version_category" "enum__posts_v_version_category",
  	"version_cover_id" integer,
  	"version_content" jsonb,
  	"version_published_at" timestamp(3) with time zone,
  	"version_reading_time" numeric,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_og_image_id" integer,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_canonical" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_posts_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subjects_id" integer,
  	"courses_id" integer
  );
  
  CREATE TABLE "faq" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" jsonb NOT NULL,
  	"scope" "enum_faq_scope" DEFAULT 'global' NOT NULL,
  	"category" "enum_faq_category" DEFAULT 'other',
  	"show_on_faq_page" boolean DEFAULT true,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "faq_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subjects_id" integer,
  	"courses_id" integer
  );
  
  CREATE TABLE "leads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"messenger" "enum_leads_messenger",
  	"course_id" integer,
  	"subject_free" varchar,
  	"comment" varchar,
  	"source_page" varchar NOT NULL,
  	"consent_accepted" boolean DEFAULT false NOT NULL,
  	"consent_accepted_at" timestamp(3) with time zone NOT NULL,
  	"consent_consent_version" varchar NOT NULL,
  	"consent_ip" varchar,
  	"consent_user_agent" varchar,
  	"utm_source" varchar,
  	"utm_medium" varchar,
  	"utm_campaign" varchar,
  	"utm_term" varchar,
  	"utm_content" varchar,
  	"utm_yclid" varchar,
  	"utm_referrer" varchar,
  	"status" "enum_leads_status" DEFAULT 'new' NOT NULL,
  	"notifications_telegram_sent" boolean,
  	"notifications_email_sent" boolean,
  	"notifications_delivery_telegram" "enum_leads_notifications_delivery_telegram" DEFAULT 'pending',
  	"notifications_delivery_telegram_error" varchar,
  	"notifications_delivery_email" "enum_leads_notifications_delivery_email" DEFAULT 'pending',
  	"notifications_delivery_email_error" varchar,
  	"notifications_last_error" varchar,
  	"manager_note" varchar,
  	"delete_after" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"caption" varchar,
  	"kind" "enum_media_kind",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_hero_url" varchar,
  	"sizes_hero_width" numeric,
  	"sizes_hero_height" numeric,
  	"sizes_hero_mime_type" varchar,
  	"sizes_hero_filesize" numeric,
  	"sizes_hero_filename" varchar,
  	"sizes_og_url" varchar,
  	"sizes_og_width" numeric,
  	"sizes_og_height" numeric,
  	"sizes_og_mime_type" varchar,
  	"sizes_og_filesize" numeric,
  	"sizes_og_filename" varchar
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "redirects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" varchar NOT NULL,
  	"to_type" "enum_redirects_to_type" DEFAULT 'reference',
  	"to_url" varchar,
  	"type" "enum_redirects_type" NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "redirects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subjects_id" integer,
  	"courses_id" integer,
  	"teachers_id" integer,
  	"posts_id" integer
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subjects_id" integer,
  	"courses_id" integer,
  	"teachers_id" integer,
  	"schedule_id" integer,
  	"reviews_id" integer,
  	"posts_id" integer,
  	"faq_id" integer,
  	"leads_id" integer,
  	"media_id" integer,
  	"users_id" integer,
  	"redirects_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings_work_hours_days" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_site_settings_work_hours_days",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "site_settings_work_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"open" varchar NOT NULL,
  	"close" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"value" varchar NOT NULL,
  	"source" varchar NOT NULL,
  	"checked_at" timestamp(3) with time zone NOT NULL,
  	"is_placeholder" boolean DEFAULT true
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"legal_name" varchar NOT NULL,
  	"legal_inn" varchar,
  	"legal_ogrn" varchar,
  	"legal_legal_address" varchar,
  	"founded_year" numeric,
  	"address_street" varchar NOT NULL,
  	"address_city" varchar DEFAULT 'Краснодар' NOT NULL,
  	"address_district" varchar,
  	"address_postal_code" varchar,
  	"phone" varchar NOT NULL,
  	"whatsapp" varchar,
  	"telegram" varchar,
  	"email" varchar NOT NULL,
  	"geo_lat" numeric,
  	"geo_lng" numeric,
  	"how_to_get" varchar,
  	"nearby_districts" varchar,
  	"yandex_map_url" varchar,
  	"yandex_map_widget_url" varchar,
  	"yandex_maps_url" varchar,
  	"two_gis_url" varchar,
  	"education_license_number" varchar,
  	"education_license_date" timestamp(3) with time zone,
  	"education_license_registry_url" varchar,
  	"ym_counter_id" varchar,
  	"consent_doc_version" varchar DEFAULT '1.0' NOT NULL,
  	"consent_doc_date" timestamp(3) with time zone,
  	"leads_retention_days" numeric DEFAULT 365 NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "navigation_header_children" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"link_type" "enum_navigation_header_children_link_type" DEFAULT 'internal',
  	"path" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "navigation_header" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"link_type" "enum_navigation_header_link_type" DEFAULT 'internal',
  	"path" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "navigation_footer_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"link_type" "enum_navigation_footer_links_link_type" DEFAULT 'internal',
  	"path" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "navigation_footer" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"group_title" varchar NOT NULL
  );
  
  CREATE TABLE "navigation" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_label" varchar DEFAULT 'Записаться',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "navigation_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"subjects_id" integer,
  	"courses_id" integer,
  	"teachers_id" integer,
  	"posts_id" integer
  );
  
  CREATE TABLE "seo_defaults" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title_template" varchar DEFAULT '%s | [Название школы]',
  	"default_description" varchar,
  	"default_og_image_id" integer,
  	"site_name" varchar,
  	"locale" varchar DEFAULT 'ru_RU',
  	"twitter_card" "enum_seo_defaults_twitter_card" DEFAULT 'summary_large_image',
  	"templates_course_title" varchar,
  	"templates_course_description" varchar,
  	"templates_subject_title" varchar,
  	"templates_teacher_title" varchar,
  	"templates_teacher_description" varchar,
  	"robots_extra" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "pricing_page_included" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "pricing_page_how_to_pay" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "pricing_page_discounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "pricing_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "subjects_how_it_works" ADD CONSTRAINT "subjects_how_it_works_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subjects_benefits" ADD CONSTRAINT "subjects_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subjects" ADD CONSTRAINT "subjects_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "subjects" ADD CONSTRAINT "subjects_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_subjects_v_version_how_it_works" ADD CONSTRAINT "_subjects_v_version_how_it_works_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_subjects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_subjects_v_version_benefits" ADD CONSTRAINT "_subjects_v_version_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_subjects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_subjects_v" ADD CONSTRAINT "_subjects_v_parent_id_subjects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_subjects_v" ADD CONSTRAINT "_subjects_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_subjects_v" ADD CONSTRAINT "_subjects_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "courses_formats" ADD CONSTRAINT "courses_formats_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_prices_by_format" ADD CONSTRAINT "courses_prices_by_format_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_audience" ADD CONSTRAINT "courses_audience_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_programme" ADD CONSTRAINT "courses_programme_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_format_info" ADD CONSTRAINT "courses_format_info_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_steps" ADD CONSTRAINT "courses_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_districts" ADD CONSTRAINT "courses_districts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses" ADD CONSTRAINT "courses_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "courses" ADD CONSTRAINT "courses_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "courses" ADD CONSTRAINT "courses_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_teachers_fk" FOREIGN KEY ("teachers_id") REFERENCES "public"."teachers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_formats" ADD CONSTRAINT "_courses_v_version_formats_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_prices_by_format" ADD CONSTRAINT "_courses_v_version_prices_by_format_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_audience" ADD CONSTRAINT "_courses_v_version_audience_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_programme" ADD CONSTRAINT "_courses_v_version_programme_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_format_info" ADD CONSTRAINT "_courses_v_version_format_info_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_steps" ADD CONSTRAINT "_courses_v_version_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_districts" ADD CONSTRAINT "_courses_v_version_districts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v" ADD CONSTRAINT "_courses_v_parent_id_courses_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_courses_v" ADD CONSTRAINT "_courses_v_version_subject_id_subjects_id_fk" FOREIGN KEY ("version_subject_id") REFERENCES "public"."subjects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_courses_v" ADD CONSTRAINT "_courses_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_courses_v" ADD CONSTRAINT "_courses_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_teachers_fk" FOREIGN KEY ("teachers_id") REFERENCES "public"."teachers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "teachers_education" ADD CONSTRAINT "teachers_education_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."teachers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "teachers_diplomas" ADD CONSTRAINT "teachers_diplomas_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teachers_diplomas" ADD CONSTRAINT "teachers_diplomas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."teachers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "teachers_achievements" ADD CONSTRAINT "teachers_achievements_proof_file_id_media_id_fk" FOREIGN KEY ("proof_file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teachers_achievements" ADD CONSTRAINT "teachers_achievements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."teachers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "teachers_social_links" ADD CONSTRAINT "teachers_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."teachers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "teachers" ADD CONSTRAINT "teachers_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teachers" ADD CONSTRAINT "teachers_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "teachers_rels" ADD CONSTRAINT "teachers_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."teachers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "teachers_rels" ADD CONSTRAINT "teachers_rels_subjects_fk" FOREIGN KEY ("subjects_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_teachers_v_version_education" ADD CONSTRAINT "_teachers_v_version_education_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_teachers_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_teachers_v_version_diplomas" ADD CONSTRAINT "_teachers_v_version_diplomas_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teachers_v_version_diplomas" ADD CONSTRAINT "_teachers_v_version_diplomas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_teachers_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_teachers_v_version_achievements" ADD CONSTRAINT "_teachers_v_version_achievements_proof_file_id_media_id_fk" FOREIGN KEY ("proof_file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teachers_v_version_achievements" ADD CONSTRAINT "_teachers_v_version_achievements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_teachers_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_teachers_v_version_social_links" ADD CONSTRAINT "_teachers_v_version_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_teachers_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_teachers_v" ADD CONSTRAINT "_teachers_v_parent_id_teachers_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."teachers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teachers_v" ADD CONSTRAINT "_teachers_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teachers_v" ADD CONSTRAINT "_teachers_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_teachers_v_rels" ADD CONSTRAINT "_teachers_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_teachers_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_teachers_v_rels" ADD CONSTRAINT "_teachers_v_rels_subjects_fk" FOREIGN KEY ("subjects_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "schedule" ADD CONSTRAINT "schedule_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "schedule" ADD CONSTRAINT "schedule_teacher_id_teachers_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."teachers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reviews" ADD CONSTRAINT "reviews_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reviews" ADD CONSTRAINT "reviews_teacher_id_teachers_id_fk" FOREIGN KEY ("teacher_id") REFERENCES "public"."teachers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_author_id_teachers_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."teachers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_subjects_fk" FOREIGN KEY ("subjects_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_author_id_teachers_id_fk" FOREIGN KEY ("version_author_id") REFERENCES "public"."teachers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_subjects_fk" FOREIGN KEY ("subjects_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faq_rels" ADD CONSTRAINT "faq_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faq_rels" ADD CONSTRAINT "faq_rels_subjects_fk" FOREIGN KEY ("subjects_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faq_rels" ADD CONSTRAINT "faq_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leads" ADD CONSTRAINT "leads_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_subjects_fk" FOREIGN KEY ("subjects_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_teachers_fk" FOREIGN KEY ("teachers_id") REFERENCES "public"."teachers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_subjects_fk" FOREIGN KEY ("subjects_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_teachers_fk" FOREIGN KEY ("teachers_id") REFERENCES "public"."teachers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_schedule_fk" FOREIGN KEY ("schedule_id") REFERENCES "public"."schedule"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reviews_fk" FOREIGN KEY ("reviews_id") REFERENCES "public"."reviews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_leads_fk" FOREIGN KEY ("leads_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_work_hours_days" ADD CONSTRAINT "site_settings_work_hours_days_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings_work_hours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_work_hours" ADD CONSTRAINT "site_settings_work_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_socials" ADD CONSTRAINT "site_settings_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_stats" ADD CONSTRAINT "site_settings_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_header_children" ADD CONSTRAINT "navigation_header_children_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_header" ADD CONSTRAINT "navigation_header_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer_links" ADD CONSTRAINT "navigation_footer_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer" ADD CONSTRAINT "navigation_footer_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_rels" ADD CONSTRAINT "navigation_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_rels" ADD CONSTRAINT "navigation_rels_subjects_fk" FOREIGN KEY ("subjects_id") REFERENCES "public"."subjects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_rels" ADD CONSTRAINT "navigation_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_rels" ADD CONSTRAINT "navigation_rels_teachers_fk" FOREIGN KEY ("teachers_id") REFERENCES "public"."teachers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_rels" ADD CONSTRAINT "navigation_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "seo_defaults" ADD CONSTRAINT "seo_defaults_default_og_image_id_media_id_fk" FOREIGN KEY ("default_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pricing_page_included" ADD CONSTRAINT "pricing_page_included_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pricing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pricing_page_how_to_pay" ADD CONSTRAINT "pricing_page_how_to_pay_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pricing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pricing_page_discounts" ADD CONSTRAINT "pricing_page_discounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pricing_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "subjects_how_it_works_order_idx" ON "subjects_how_it_works" USING btree ("_order");
  CREATE INDEX "subjects_how_it_works_parent_id_idx" ON "subjects_how_it_works" USING btree ("_parent_id");
  CREATE INDEX "subjects_benefits_order_idx" ON "subjects_benefits" USING btree ("_order");
  CREATE INDEX "subjects_benefits_parent_id_idx" ON "subjects_benefits" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "subjects_slug_idx" ON "subjects" USING btree ("slug");
  CREATE INDEX "subjects_image_idx" ON "subjects" USING btree ("image_id");
  CREATE INDEX "subjects_seo_seo_og_image_idx" ON "subjects" USING btree ("seo_og_image_id");
  CREATE INDEX "subjects_updated_at_idx" ON "subjects" USING btree ("updated_at");
  CREATE INDEX "subjects_created_at_idx" ON "subjects" USING btree ("created_at");
  CREATE INDEX "subjects__status_idx" ON "subjects" USING btree ("_status");
  CREATE INDEX "_subjects_v_version_how_it_works_order_idx" ON "_subjects_v_version_how_it_works" USING btree ("_order");
  CREATE INDEX "_subjects_v_version_how_it_works_parent_id_idx" ON "_subjects_v_version_how_it_works" USING btree ("_parent_id");
  CREATE INDEX "_subjects_v_version_benefits_order_idx" ON "_subjects_v_version_benefits" USING btree ("_order");
  CREATE INDEX "_subjects_v_version_benefits_parent_id_idx" ON "_subjects_v_version_benefits" USING btree ("_parent_id");
  CREATE INDEX "_subjects_v_parent_idx" ON "_subjects_v" USING btree ("parent_id");
  CREATE INDEX "_subjects_v_version_version_slug_idx" ON "_subjects_v" USING btree ("version_slug");
  CREATE INDEX "_subjects_v_version_version_image_idx" ON "_subjects_v" USING btree ("version_image_id");
  CREATE INDEX "_subjects_v_version_seo_version_seo_og_image_idx" ON "_subjects_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_subjects_v_version_version_updated_at_idx" ON "_subjects_v" USING btree ("version_updated_at");
  CREATE INDEX "_subjects_v_version_version_created_at_idx" ON "_subjects_v" USING btree ("version_created_at");
  CREATE INDEX "_subjects_v_version_version__status_idx" ON "_subjects_v" USING btree ("version__status");
  CREATE INDEX "_subjects_v_created_at_idx" ON "_subjects_v" USING btree ("created_at");
  CREATE INDEX "_subjects_v_updated_at_idx" ON "_subjects_v" USING btree ("updated_at");
  CREATE INDEX "_subjects_v_latest_idx" ON "_subjects_v" USING btree ("latest");
  CREATE INDEX "courses_formats_order_idx" ON "courses_formats" USING btree ("order");
  CREATE INDEX "courses_formats_parent_idx" ON "courses_formats" USING btree ("parent_id");
  CREATE INDEX "courses_prices_by_format_order_idx" ON "courses_prices_by_format" USING btree ("_order");
  CREATE INDEX "courses_prices_by_format_parent_id_idx" ON "courses_prices_by_format" USING btree ("_parent_id");
  CREATE INDEX "courses_audience_order_idx" ON "courses_audience" USING btree ("_order");
  CREATE INDEX "courses_audience_parent_id_idx" ON "courses_audience" USING btree ("_parent_id");
  CREATE INDEX "courses_programme_order_idx" ON "courses_programme" USING btree ("_order");
  CREATE INDEX "courses_programme_parent_id_idx" ON "courses_programme" USING btree ("_parent_id");
  CREATE INDEX "courses_format_info_order_idx" ON "courses_format_info" USING btree ("_order");
  CREATE INDEX "courses_format_info_parent_id_idx" ON "courses_format_info" USING btree ("_parent_id");
  CREATE INDEX "courses_steps_order_idx" ON "courses_steps" USING btree ("_order");
  CREATE INDEX "courses_steps_parent_id_idx" ON "courses_steps" USING btree ("_parent_id");
  CREATE INDEX "courses_districts_order_idx" ON "courses_districts" USING btree ("_order");
  CREATE INDEX "courses_districts_parent_id_idx" ON "courses_districts" USING btree ("_parent_id");
  CREATE INDEX "courses_slug_idx" ON "courses" USING btree ("slug");
  CREATE INDEX "courses_subject_idx" ON "courses" USING btree ("subject_id");
  CREATE INDEX "courses_image_idx" ON "courses" USING btree ("image_id");
  CREATE INDEX "courses_seo_seo_og_image_idx" ON "courses" USING btree ("seo_og_image_id");
  CREATE INDEX "courses_updated_at_idx" ON "courses" USING btree ("updated_at");
  CREATE INDEX "courses_created_at_idx" ON "courses" USING btree ("created_at");
  CREATE INDEX "courses__status_idx" ON "courses" USING btree ("_status");
  CREATE UNIQUE INDEX "subject_slug_idx" ON "courses" USING btree ("subject_id","slug");
  CREATE INDEX "courses_rels_order_idx" ON "courses_rels" USING btree ("order");
  CREATE INDEX "courses_rels_parent_idx" ON "courses_rels" USING btree ("parent_id");
  CREATE INDEX "courses_rels_path_idx" ON "courses_rels" USING btree ("path");
  CREATE INDEX "courses_rels_teachers_id_idx" ON "courses_rels" USING btree ("teachers_id");
  CREATE INDEX "courses_rels_faq_id_idx" ON "courses_rels" USING btree ("faq_id");
  CREATE INDEX "_courses_v_version_formats_order_idx" ON "_courses_v_version_formats" USING btree ("order");
  CREATE INDEX "_courses_v_version_formats_parent_idx" ON "_courses_v_version_formats" USING btree ("parent_id");
  CREATE INDEX "_courses_v_version_prices_by_format_order_idx" ON "_courses_v_version_prices_by_format" USING btree ("_order");
  CREATE INDEX "_courses_v_version_prices_by_format_parent_id_idx" ON "_courses_v_version_prices_by_format" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_audience_order_idx" ON "_courses_v_version_audience" USING btree ("_order");
  CREATE INDEX "_courses_v_version_audience_parent_id_idx" ON "_courses_v_version_audience" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_programme_order_idx" ON "_courses_v_version_programme" USING btree ("_order");
  CREATE INDEX "_courses_v_version_programme_parent_id_idx" ON "_courses_v_version_programme" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_format_info_order_idx" ON "_courses_v_version_format_info" USING btree ("_order");
  CREATE INDEX "_courses_v_version_format_info_parent_id_idx" ON "_courses_v_version_format_info" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_steps_order_idx" ON "_courses_v_version_steps" USING btree ("_order");
  CREATE INDEX "_courses_v_version_steps_parent_id_idx" ON "_courses_v_version_steps" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_districts_order_idx" ON "_courses_v_version_districts" USING btree ("_order");
  CREATE INDEX "_courses_v_version_districts_parent_id_idx" ON "_courses_v_version_districts" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_parent_idx" ON "_courses_v" USING btree ("parent_id");
  CREATE INDEX "_courses_v_version_version_slug_idx" ON "_courses_v" USING btree ("version_slug");
  CREATE INDEX "_courses_v_version_version_subject_idx" ON "_courses_v" USING btree ("version_subject_id");
  CREATE INDEX "_courses_v_version_version_image_idx" ON "_courses_v" USING btree ("version_image_id");
  CREATE INDEX "_courses_v_version_seo_version_seo_og_image_idx" ON "_courses_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_courses_v_version_version_updated_at_idx" ON "_courses_v" USING btree ("version_updated_at");
  CREATE INDEX "_courses_v_version_version_created_at_idx" ON "_courses_v" USING btree ("version_created_at");
  CREATE INDEX "_courses_v_version_version__status_idx" ON "_courses_v" USING btree ("version__status");
  CREATE INDEX "_courses_v_created_at_idx" ON "_courses_v" USING btree ("created_at");
  CREATE INDEX "_courses_v_updated_at_idx" ON "_courses_v" USING btree ("updated_at");
  CREATE INDEX "_courses_v_latest_idx" ON "_courses_v" USING btree ("latest");
  CREATE INDEX "version_subject_version_slug_idx" ON "_courses_v" USING btree ("version_subject_id","version_slug");
  CREATE INDEX "_courses_v_rels_order_idx" ON "_courses_v_rels" USING btree ("order");
  CREATE INDEX "_courses_v_rels_parent_idx" ON "_courses_v_rels" USING btree ("parent_id");
  CREATE INDEX "_courses_v_rels_path_idx" ON "_courses_v_rels" USING btree ("path");
  CREATE INDEX "_courses_v_rels_teachers_id_idx" ON "_courses_v_rels" USING btree ("teachers_id");
  CREATE INDEX "_courses_v_rels_faq_id_idx" ON "_courses_v_rels" USING btree ("faq_id");
  CREATE INDEX "teachers_education_order_idx" ON "teachers_education" USING btree ("_order");
  CREATE INDEX "teachers_education_parent_id_idx" ON "teachers_education" USING btree ("_parent_id");
  CREATE INDEX "teachers_diplomas_order_idx" ON "teachers_diplomas" USING btree ("_order");
  CREATE INDEX "teachers_diplomas_parent_id_idx" ON "teachers_diplomas" USING btree ("_parent_id");
  CREATE INDEX "teachers_diplomas_file_idx" ON "teachers_diplomas" USING btree ("file_id");
  CREATE INDEX "teachers_achievements_order_idx" ON "teachers_achievements" USING btree ("_order");
  CREATE INDEX "teachers_achievements_parent_id_idx" ON "teachers_achievements" USING btree ("_parent_id");
  CREATE INDEX "teachers_achievements_proof_file_idx" ON "teachers_achievements" USING btree ("proof_file_id");
  CREATE INDEX "teachers_social_links_order_idx" ON "teachers_social_links" USING btree ("_order");
  CREATE INDEX "teachers_social_links_parent_id_idx" ON "teachers_social_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "teachers_slug_idx" ON "teachers" USING btree ("slug");
  CREATE INDEX "teachers_photo_idx" ON "teachers" USING btree ("photo_id");
  CREATE INDEX "teachers_seo_seo_og_image_idx" ON "teachers" USING btree ("seo_og_image_id");
  CREATE INDEX "teachers_updated_at_idx" ON "teachers" USING btree ("updated_at");
  CREATE INDEX "teachers_created_at_idx" ON "teachers" USING btree ("created_at");
  CREATE INDEX "teachers__status_idx" ON "teachers" USING btree ("_status");
  CREATE INDEX "teachers_rels_order_idx" ON "teachers_rels" USING btree ("order");
  CREATE INDEX "teachers_rels_parent_idx" ON "teachers_rels" USING btree ("parent_id");
  CREATE INDEX "teachers_rels_path_idx" ON "teachers_rels" USING btree ("path");
  CREATE INDEX "teachers_rels_subjects_id_idx" ON "teachers_rels" USING btree ("subjects_id");
  CREATE INDEX "_teachers_v_version_education_order_idx" ON "_teachers_v_version_education" USING btree ("_order");
  CREATE INDEX "_teachers_v_version_education_parent_id_idx" ON "_teachers_v_version_education" USING btree ("_parent_id");
  CREATE INDEX "_teachers_v_version_diplomas_order_idx" ON "_teachers_v_version_diplomas" USING btree ("_order");
  CREATE INDEX "_teachers_v_version_diplomas_parent_id_idx" ON "_teachers_v_version_diplomas" USING btree ("_parent_id");
  CREATE INDEX "_teachers_v_version_diplomas_file_idx" ON "_teachers_v_version_diplomas" USING btree ("file_id");
  CREATE INDEX "_teachers_v_version_achievements_order_idx" ON "_teachers_v_version_achievements" USING btree ("_order");
  CREATE INDEX "_teachers_v_version_achievements_parent_id_idx" ON "_teachers_v_version_achievements" USING btree ("_parent_id");
  CREATE INDEX "_teachers_v_version_achievements_proof_file_idx" ON "_teachers_v_version_achievements" USING btree ("proof_file_id");
  CREATE INDEX "_teachers_v_version_social_links_order_idx" ON "_teachers_v_version_social_links" USING btree ("_order");
  CREATE INDEX "_teachers_v_version_social_links_parent_id_idx" ON "_teachers_v_version_social_links" USING btree ("_parent_id");
  CREATE INDEX "_teachers_v_parent_idx" ON "_teachers_v" USING btree ("parent_id");
  CREATE INDEX "_teachers_v_version_version_slug_idx" ON "_teachers_v" USING btree ("version_slug");
  CREATE INDEX "_teachers_v_version_version_photo_idx" ON "_teachers_v" USING btree ("version_photo_id");
  CREATE INDEX "_teachers_v_version_seo_version_seo_og_image_idx" ON "_teachers_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_teachers_v_version_version_updated_at_idx" ON "_teachers_v" USING btree ("version_updated_at");
  CREATE INDEX "_teachers_v_version_version_created_at_idx" ON "_teachers_v" USING btree ("version_created_at");
  CREATE INDEX "_teachers_v_version_version__status_idx" ON "_teachers_v" USING btree ("version__status");
  CREATE INDEX "_teachers_v_created_at_idx" ON "_teachers_v" USING btree ("created_at");
  CREATE INDEX "_teachers_v_updated_at_idx" ON "_teachers_v" USING btree ("updated_at");
  CREATE INDEX "_teachers_v_latest_idx" ON "_teachers_v" USING btree ("latest");
  CREATE INDEX "_teachers_v_rels_order_idx" ON "_teachers_v_rels" USING btree ("order");
  CREATE INDEX "_teachers_v_rels_parent_idx" ON "_teachers_v_rels" USING btree ("parent_id");
  CREATE INDEX "_teachers_v_rels_path_idx" ON "_teachers_v_rels" USING btree ("path");
  CREATE INDEX "_teachers_v_rels_subjects_id_idx" ON "_teachers_v_rels" USING btree ("subjects_id");
  CREATE INDEX "schedule_course_idx" ON "schedule" USING btree ("course_id");
  CREATE INDEX "schedule_teacher_idx" ON "schedule" USING btree ("teacher_id");
  CREATE INDEX "schedule_updated_at_idx" ON "schedule" USING btree ("updated_at");
  CREATE INDEX "schedule_created_at_idx" ON "schedule" USING btree ("created_at");
  CREATE INDEX "reviews_course_idx" ON "reviews" USING btree ("course_id");
  CREATE INDEX "reviews_teacher_idx" ON "reviews" USING btree ("teacher_id");
  CREATE INDEX "reviews_updated_at_idx" ON "reviews" USING btree ("updated_at");
  CREATE INDEX "reviews_created_at_idx" ON "reviews" USING btree ("created_at");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_author_idx" ON "posts" USING btree ("author_id");
  CREATE INDEX "posts_cover_idx" ON "posts" USING btree ("cover_id");
  CREATE INDEX "posts_seo_seo_og_image_idx" ON "posts" USING btree ("seo_og_image_id");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "posts" USING btree ("_status");
  CREATE INDEX "posts_rels_order_idx" ON "posts_rels" USING btree ("order");
  CREATE INDEX "posts_rels_parent_idx" ON "posts_rels" USING btree ("parent_id");
  CREATE INDEX "posts_rels_path_idx" ON "posts_rels" USING btree ("path");
  CREATE INDEX "posts_rels_subjects_id_idx" ON "posts_rels" USING btree ("subjects_id");
  CREATE INDEX "posts_rels_courses_id_idx" ON "posts_rels" USING btree ("courses_id");
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_author_idx" ON "_posts_v" USING btree ("version_author_id");
  CREATE INDEX "_posts_v_version_version_cover_idx" ON "_posts_v" USING btree ("version_cover_id");
  CREATE INDEX "_posts_v_version_seo_version_seo_og_image_idx" ON "_posts_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_latest_idx" ON "_posts_v" USING btree ("latest");
  CREATE INDEX "_posts_v_rels_order_idx" ON "_posts_v_rels" USING btree ("order");
  CREATE INDEX "_posts_v_rels_parent_idx" ON "_posts_v_rels" USING btree ("parent_id");
  CREATE INDEX "_posts_v_rels_path_idx" ON "_posts_v_rels" USING btree ("path");
  CREATE INDEX "_posts_v_rels_subjects_id_idx" ON "_posts_v_rels" USING btree ("subjects_id");
  CREATE INDEX "_posts_v_rels_courses_id_idx" ON "_posts_v_rels" USING btree ("courses_id");
  CREATE INDEX "faq_updated_at_idx" ON "faq" USING btree ("updated_at");
  CREATE INDEX "faq_created_at_idx" ON "faq" USING btree ("created_at");
  CREATE INDEX "faq_rels_order_idx" ON "faq_rels" USING btree ("order");
  CREATE INDEX "faq_rels_parent_idx" ON "faq_rels" USING btree ("parent_id");
  CREATE INDEX "faq_rels_path_idx" ON "faq_rels" USING btree ("path");
  CREATE INDEX "faq_rels_subjects_id_idx" ON "faq_rels" USING btree ("subjects_id");
  CREATE INDEX "faq_rels_courses_id_idx" ON "faq_rels" USING btree ("courses_id");
  CREATE INDEX "leads_course_idx" ON "leads" USING btree ("course_id");
  CREATE INDEX "leads_updated_at_idx" ON "leads" USING btree ("updated_at");
  CREATE INDEX "leads_created_at_idx" ON "leads" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE INDEX "media_sizes_og_sizes_og_filename_idx" ON "media" USING btree ("sizes_og_filename");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "redirects_from_idx" ON "redirects" USING btree ("from");
  CREATE INDEX "redirects_updated_at_idx" ON "redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "redirects" USING btree ("created_at");
  CREATE INDEX "redirects_rels_order_idx" ON "redirects_rels" USING btree ("order");
  CREATE INDEX "redirects_rels_parent_idx" ON "redirects_rels" USING btree ("parent_id");
  CREATE INDEX "redirects_rels_path_idx" ON "redirects_rels" USING btree ("path");
  CREATE INDEX "redirects_rels_subjects_id_idx" ON "redirects_rels" USING btree ("subjects_id");
  CREATE INDEX "redirects_rels_courses_id_idx" ON "redirects_rels" USING btree ("courses_id");
  CREATE INDEX "redirects_rels_teachers_id_idx" ON "redirects_rels" USING btree ("teachers_id");
  CREATE INDEX "redirects_rels_posts_id_idx" ON "redirects_rels" USING btree ("posts_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_subjects_id_idx" ON "payload_locked_documents_rels" USING btree ("subjects_id");
  CREATE INDEX "payload_locked_documents_rels_courses_id_idx" ON "payload_locked_documents_rels" USING btree ("courses_id");
  CREATE INDEX "payload_locked_documents_rels_teachers_id_idx" ON "payload_locked_documents_rels" USING btree ("teachers_id");
  CREATE INDEX "payload_locked_documents_rels_schedule_id_idx" ON "payload_locked_documents_rels" USING btree ("schedule_id");
  CREATE INDEX "payload_locked_documents_rels_reviews_id_idx" ON "payload_locked_documents_rels" USING btree ("reviews_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_faq_id_idx" ON "payload_locked_documents_rels" USING btree ("faq_id");
  CREATE INDEX "payload_locked_documents_rels_leads_id_idx" ON "payload_locked_documents_rels" USING btree ("leads_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_redirects_id_idx" ON "payload_locked_documents_rels" USING btree ("redirects_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings_work_hours_days_order_idx" ON "site_settings_work_hours_days" USING btree ("order");
  CREATE INDEX "site_settings_work_hours_days_parent_idx" ON "site_settings_work_hours_days" USING btree ("parent_id");
  CREATE INDEX "site_settings_work_hours_order_idx" ON "site_settings_work_hours" USING btree ("_order");
  CREATE INDEX "site_settings_work_hours_parent_id_idx" ON "site_settings_work_hours" USING btree ("_parent_id");
  CREATE INDEX "site_settings_socials_order_idx" ON "site_settings_socials" USING btree ("_order");
  CREATE INDEX "site_settings_socials_parent_id_idx" ON "site_settings_socials" USING btree ("_parent_id");
  CREATE INDEX "site_settings_stats_order_idx" ON "site_settings_stats" USING btree ("_order");
  CREATE INDEX "site_settings_stats_parent_id_idx" ON "site_settings_stats" USING btree ("_parent_id");
  CREATE INDEX "navigation_header_children_order_idx" ON "navigation_header_children" USING btree ("_order");
  CREATE INDEX "navigation_header_children_parent_id_idx" ON "navigation_header_children" USING btree ("_parent_id");
  CREATE INDEX "navigation_header_order_idx" ON "navigation_header" USING btree ("_order");
  CREATE INDEX "navigation_header_parent_id_idx" ON "navigation_header" USING btree ("_parent_id");
  CREATE INDEX "navigation_footer_links_order_idx" ON "navigation_footer_links" USING btree ("_order");
  CREATE INDEX "navigation_footer_links_parent_id_idx" ON "navigation_footer_links" USING btree ("_parent_id");
  CREATE INDEX "navigation_footer_order_idx" ON "navigation_footer" USING btree ("_order");
  CREATE INDEX "navigation_footer_parent_id_idx" ON "navigation_footer" USING btree ("_parent_id");
  CREATE INDEX "navigation_rels_order_idx" ON "navigation_rels" USING btree ("order");
  CREATE INDEX "navigation_rels_parent_idx" ON "navigation_rels" USING btree ("parent_id");
  CREATE INDEX "navigation_rels_path_idx" ON "navigation_rels" USING btree ("path");
  CREATE INDEX "navigation_rels_subjects_id_idx" ON "navigation_rels" USING btree ("subjects_id");
  CREATE INDEX "navigation_rels_courses_id_idx" ON "navigation_rels" USING btree ("courses_id");
  CREATE INDEX "navigation_rels_teachers_id_idx" ON "navigation_rels" USING btree ("teachers_id");
  CREATE INDEX "navigation_rels_posts_id_idx" ON "navigation_rels" USING btree ("posts_id");
  CREATE INDEX "seo_defaults_default_og_image_idx" ON "seo_defaults" USING btree ("default_og_image_id");
  CREATE INDEX "pricing_page_included_order_idx" ON "pricing_page_included" USING btree ("_order");
  CREATE INDEX "pricing_page_included_parent_id_idx" ON "pricing_page_included" USING btree ("_parent_id");
  CREATE INDEX "pricing_page_how_to_pay_order_idx" ON "pricing_page_how_to_pay" USING btree ("_order");
  CREATE INDEX "pricing_page_how_to_pay_parent_id_idx" ON "pricing_page_how_to_pay" USING btree ("_parent_id");
  CREATE INDEX "pricing_page_discounts_order_idx" ON "pricing_page_discounts" USING btree ("_order");
  CREATE INDEX "pricing_page_discounts_parent_id_idx" ON "pricing_page_discounts" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "subjects_how_it_works" CASCADE;
  DROP TABLE "subjects_benefits" CASCADE;
  DROP TABLE "subjects" CASCADE;
  DROP TABLE "_subjects_v_version_how_it_works" CASCADE;
  DROP TABLE "_subjects_v_version_benefits" CASCADE;
  DROP TABLE "_subjects_v" CASCADE;
  DROP TABLE "courses_formats" CASCADE;
  DROP TABLE "courses_prices_by_format" CASCADE;
  DROP TABLE "courses_audience" CASCADE;
  DROP TABLE "courses_programme" CASCADE;
  DROP TABLE "courses_format_info" CASCADE;
  DROP TABLE "courses_steps" CASCADE;
  DROP TABLE "courses_districts" CASCADE;
  DROP TABLE "courses" CASCADE;
  DROP TABLE "courses_rels" CASCADE;
  DROP TABLE "_courses_v_version_formats" CASCADE;
  DROP TABLE "_courses_v_version_prices_by_format" CASCADE;
  DROP TABLE "_courses_v_version_audience" CASCADE;
  DROP TABLE "_courses_v_version_programme" CASCADE;
  DROP TABLE "_courses_v_version_format_info" CASCADE;
  DROP TABLE "_courses_v_version_steps" CASCADE;
  DROP TABLE "_courses_v_version_districts" CASCADE;
  DROP TABLE "_courses_v" CASCADE;
  DROP TABLE "_courses_v_rels" CASCADE;
  DROP TABLE "teachers_education" CASCADE;
  DROP TABLE "teachers_diplomas" CASCADE;
  DROP TABLE "teachers_achievements" CASCADE;
  DROP TABLE "teachers_social_links" CASCADE;
  DROP TABLE "teachers" CASCADE;
  DROP TABLE "teachers_rels" CASCADE;
  DROP TABLE "_teachers_v_version_education" CASCADE;
  DROP TABLE "_teachers_v_version_diplomas" CASCADE;
  DROP TABLE "_teachers_v_version_achievements" CASCADE;
  DROP TABLE "_teachers_v_version_social_links" CASCADE;
  DROP TABLE "_teachers_v" CASCADE;
  DROP TABLE "_teachers_v_rels" CASCADE;
  DROP TABLE "schedule" CASCADE;
  DROP TABLE "reviews" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "posts_rels" CASCADE;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "_posts_v_rels" CASCADE;
  DROP TABLE "faq" CASCADE;
  DROP TABLE "faq_rels" CASCADE;
  DROP TABLE "leads" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "redirects" CASCADE;
  DROP TABLE "redirects_rels" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings_work_hours_days" CASCADE;
  DROP TABLE "site_settings_work_hours" CASCADE;
  DROP TABLE "site_settings_socials" CASCADE;
  DROP TABLE "site_settings_stats" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "navigation_header_children" CASCADE;
  DROP TABLE "navigation_header" CASCADE;
  DROP TABLE "navigation_footer_links" CASCADE;
  DROP TABLE "navigation_footer" CASCADE;
  DROP TABLE "navigation" CASCADE;
  DROP TABLE "navigation_rels" CASCADE;
  DROP TABLE "seo_defaults" CASCADE;
  DROP TABLE "pricing_page_included" CASCADE;
  DROP TABLE "pricing_page_how_to_pay" CASCADE;
  DROP TABLE "pricing_page_discounts" CASCADE;
  DROP TABLE "pricing_page" CASCADE;
  DROP TYPE "public"."enum_subjects_icon";
  DROP TYPE "public"."enum_subjects_status";
  DROP TYPE "public"."enum__subjects_v_version_icon";
  DROP TYPE "public"."enum__subjects_v_version_status";
  DROP TYPE "public"."enum_courses_formats";
  DROP TYPE "public"."enum_courses_prices_by_format_format";
  DROP TYPE "public"."enum_courses_level";
  DROP TYPE "public"."enum_courses_level_kind";
  DROP TYPE "public"."enum_courses_price_unit";
  DROP TYPE "public"."enum_courses_status";
  DROP TYPE "public"."enum__courses_v_version_formats";
  DROP TYPE "public"."enum__courses_v_version_prices_by_format_format";
  DROP TYPE "public"."enum__courses_v_version_level";
  DROP TYPE "public"."enum__courses_v_version_level_kind";
  DROP TYPE "public"."enum__courses_v_version_price_unit";
  DROP TYPE "public"."enum__courses_v_version_status";
  DROP TYPE "public"."enum_teachers_social_links_type";
  DROP TYPE "public"."enum_teachers_status";
  DROP TYPE "public"."enum__teachers_v_version_social_links_type";
  DROP TYPE "public"."enum__teachers_v_version_status";
  DROP TYPE "public"."enum_schedule_day_of_week";
  DROP TYPE "public"."enum_schedule_place";
  DROP TYPE "public"."enum_reviews_author_role";
  DROP TYPE "public"."enum_reviews_source";
  DROP TYPE "public"."enum_reviews_status";
  DROP TYPE "public"."enum_posts_category";
  DROP TYPE "public"."enum_posts_status";
  DROP TYPE "public"."enum__posts_v_version_category";
  DROP TYPE "public"."enum__posts_v_version_status";
  DROP TYPE "public"."enum_faq_scope";
  DROP TYPE "public"."enum_faq_category";
  DROP TYPE "public"."enum_leads_messenger";
  DROP TYPE "public"."enum_leads_status";
  DROP TYPE "public"."enum_leads_notifications_delivery_telegram";
  DROP TYPE "public"."enum_leads_notifications_delivery_email";
  DROP TYPE "public"."enum_media_kind";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_redirects_to_type";
  DROP TYPE "public"."enum_redirects_type";
  DROP TYPE "public"."enum_site_settings_work_hours_days";
  DROP TYPE "public"."enum_navigation_header_children_link_type";
  DROP TYPE "public"."enum_navigation_header_link_type";
  DROP TYPE "public"."enum_navigation_footer_links_link_type";
  DROP TYPE "public"."enum_seo_defaults_twitter_card";`)
}
