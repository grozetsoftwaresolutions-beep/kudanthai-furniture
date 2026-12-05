import * as migration_20261130_190656_showroom from './20261130_190656_showroom';
import * as migration_20261130_191522_presentation from './20261130_191522_presentation';
import * as migration_20261201_175547_catalogue_seo from './20261201_175547_catalogue_seo';
import * as migration_20261203_082407_vercel_blob_objectkey from './20261203_082407_vercel_blob_objectkey';
import * as migration_20261203_084313_stage_sample_enum from './20261203_084313_stage_sample_enum';
import * as migration_20261205_063021_product_hero_slider from './20261205_063021_product_hero_slider';

export const migrations = [
  {
    up: migration_20261130_190656_showroom.up,
    down: migration_20261130_190656_showroom.down,
    name: '20261130_190656_showroom',
  },
  {
    up: migration_20261130_191522_presentation.up,
    down: migration_20261130_191522_presentation.down,
    name: '20261130_191522_presentation',
  },
  {
    up: migration_20261201_175547_catalogue_seo.up,
    down: migration_20261201_175547_catalogue_seo.down,
    name: '20261201_175547_catalogue_seo',
  },
  {
    up: migration_20261203_082407_vercel_blob_objectkey.up,
    down: migration_20261203_082407_vercel_blob_objectkey.down,
    name: '20261203_082407_vercel_blob_objectkey',
  },
  {
    up: migration_20261203_084313_stage_sample_enum.up,
    down: migration_20261203_084313_stage_sample_enum.down,
    name: '20261203_084313_stage_sample_enum',
  },
  {
    up: migration_20261205_063021_product_hero_slider.up,
    down: migration_20261205_063021_product_hero_slider.down,
    name: '20261205_063021_product_hero_slider'
  },
];
