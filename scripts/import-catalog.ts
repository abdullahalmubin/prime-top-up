import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import { parseCatalog } from '../src/lib/catalog';

const prisma = new PrismaClient();

export async function importCatalog(csvPath: string, dryRun = false) {
  const absolute = path.resolve(process.cwd(), csvPath);
  const text = await readFile(absolute, 'utf8');
  const { rows, errors } = parseCatalog(text);

  if (errors.length > 0) {
    console.error('ক্যাটালগ আমদানি বাতিল — ত্রুটি:');
    for (const error of errors) console.error(`  - ${error}`);
    return { imported: 0, errors };
  }

  if (rows.length === 0) {
    console.log('কোনো সারি নেই। data/catalog.csv-এ আপনার প্রকৃত প্যাক ও মূল্য যোগ করুন।');
    return { imported: 0, errors: [] };
  }

  if (dryRun) {
    console.log(`যাচাই সফল: ${rows.length} সারি (dry-run, ডাটাবেসে লেখা হয়নি)`);
    return { imported: 0, errors: [] };
  }

  for (const row of rows) {
    await prisma.pack.upsert({
      where: { id: row.id },
      create: {
        id: row.id,
        label: row.label,
        diamonds: row.diamonds,
        bonusDiamonds: row.bonusDiamonds,
        pricePoisha: row.pricePoisha,
        costPoisha: row.costPoisha,
        active: row.active,
        sortOrder: row.sortOrder,
      },
      update: {
        label: row.label,
        diamonds: row.diamonds,
        bonusDiamonds: row.bonusDiamonds,
        pricePoisha: row.pricePoisha,
        costPoisha: row.costPoisha,
        active: row.active,
        sortOrder: row.sortOrder,
      },
    });
  }

  console.log(`আমদানি সম্পন্ন: ${rows.length} প্যাক`);
  return { imported: rows.length, errors: [] };
}

if (process.argv[1] && process.argv[1].endsWith('import-catalog.ts')) {
  const csvPath = process.env.CATALOG_CSV_PATH ?? 'data/catalog.csv';
  const dryRun = process.argv.includes('--dry-run');
  importCatalog(csvPath, dryRun)
    .then(async (result) => {
      await prisma.$disconnect();
      if (result.errors.length > 0) process.exit(1);
    })
    .catch(async (error) => {
      console.error(error instanceof Error ? error.message : error);
      await prisma.$disconnect();
      process.exit(1);
    });
}
