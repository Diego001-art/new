import * as migration_20261209_145208_initial from './20261209_145208_initial';
import * as migration_20261209_160000_photos from './20261209_160000_photos';
import * as migration_20261212_100000_house_max_sample from './20261212_100000_house_max_sample';
import * as migration_20261212_120000_lead_form_flag from './20261212_120000_lead_form_flag';
import * as migration_20261212_140000_faq_published_founded_month from './20261212_140000_faq_published_founded_month';
import * as migration_20261213_160000_teacher_experience_over from './20261213_160000_teacher_experience_over';
import * as migration_20261213_170000_settings_email_optional from './20261213_170000_settings_email_optional';
import * as migration_20261213_180000_settings_legal_name_optional from './20261213_180000_settings_legal_name_optional';

export const migrations = [
  {
    up: migration_20261209_145208_initial.up,
    down: migration_20261209_145208_initial.down,
    name: '20261209_145208_initial'
  },
  {
    up: migration_20261209_160000_photos.up,
    down: migration_20261209_160000_photos.down,
    name: '20261209_160000_photos'
  },
  {
    up: migration_20261212_100000_house_max_sample.up,
    down: migration_20261212_100000_house_max_sample.down,
    name: '20261212_100000_house_max_sample'
  },
  {
    up: migration_20261212_120000_lead_form_flag.up,
    down: migration_20261212_120000_lead_form_flag.down,
    name: '20261212_120000_lead_form_flag'
  },
  {
    up: migration_20261212_140000_faq_published_founded_month.up,
    down: migration_20261212_140000_faq_published_founded_month.down,
    name: '20261212_140000_faq_published_founded_month'
  },
  {
    up: migration_20261213_160000_teacher_experience_over.up,
    down: migration_20261213_160000_teacher_experience_over.down,
    name: '20261213_160000_teacher_experience_over'
  },
  {
    up: migration_20261213_170000_settings_email_optional.up,
    down: migration_20261213_170000_settings_email_optional.down,
    name: '20261213_170000_settings_email_optional'
  },
  {
    up: migration_20261213_180000_settings_legal_name_optional.up,
    down: migration_20261213_180000_settings_legal_name_optional.down,
    name: '20261213_180000_settings_legal_name_optional'
  },
];
