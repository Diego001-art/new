import * as migration_20261209_145208_initial from './20261209_145208_initial';
import * as migration_20261209_160000_photos from './20261209_160000_photos';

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
];
