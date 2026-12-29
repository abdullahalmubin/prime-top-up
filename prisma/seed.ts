import { importCatalog } from '../scripts/import-catalog';

// No demo packs are seeded. Prices must come from the operator's real list.
importCatalog(process.env.CATALOG_CSV_PATH ?? 'data/catalog.csv')
  .then((result) => {
    if (result.errors.length > 0) process.exit(1);
  })
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
