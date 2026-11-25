import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { config } from './config.js';
import { connectDb, disconnectDb } from './db.js';
import Settings from './models/Settings.js';
import Category from './models/Category.js';
import Dish from './models/Dish.js';
import Photo from './models/Photo.js';
import User from './models/User.js';
import { saveFile } from './lib/upload.js';
import * as data from './seedData.js';

const SEED_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../seed-photos');
const SEED_URL = /^\/uploads\/seed-/;

// Uploads server/seed-photos/<name> to GridFS and returns its URL ('seed:tavce-gravce' → '/uploads/seed-tavce-gravce.jpg').
export async function seedFile(ref) {
  const file = path.extname(ref) ? ref.slice(5) : `${ref.slice(5)}.jpg`;
  const type = file.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg';
  return saveFile(`seed-${file}`, await fs.readFile(path.join(SEED_DIR, file)), type);
}

// Replaces every 'seed:…' string in a value with the uploaded file's URL.
async function resolveFiles(value) {
  if (typeof value === 'string') return value.startsWith('seed:') ? seedFile(value) : value;
  if (Array.isArray(value)) return Promise.all(value.map(resolveFiles));
  if (value && typeof value === 'object') {
    const entries = await Promise.all(Object.entries(value).map(async ([k, v]) => [k, await resolveFiles(v)]));
    return Object.fromEntries(entries);
  }
  return value;
}

/**
 * Fills an empty database with the restaurant's content, photos and the first owner account.
 * With { reset: true } the menu, settings and seed photos are replaced (users and uploads are kept).
 */
export async function seed({ reset = false } = {}) {
  if (reset) {
    await Promise.all([Settings.deleteMany({}), Category.deleteMany({}), Dish.deleteMany({}), Photo.deleteMany({ url: SEED_URL })]);
  }

  if (!(await Settings.exists({ key: 'site' }))) {
    await Settings.create(await resolveFiles(data.settings));
    console.log('✓ Settings created');
  }

  if ((await Category.countDocuments()) === 0) {
    const cats = await Category.insertMany(data.categories.map((c, i) => ({ ...c, position: i })));
    const bySlug = Object.fromEntries(cats.map((c) => [c.slug, c._id]));
    const positions = {};
    const dishes = await resolveFiles(data.dishes);
    await Dish.insertMany(
      dishes.map((dish) => {
        positions[dish.category] = (positions[dish.category] || 0) + 1;
        return { ...dish, category: bySlug[dish.category], position: positions[dish.category] };
      })
    );
    console.log(`✓ Menu created (${cats.length} categories, ${dishes.length} dishes)`);
  }

  if ((await Photo.countDocuments()) === 0) {
    const photos = await Promise.all(
      data.photos.map(async ([name, category, caption], position) => ({
        url: await seedFile(`seed:${name}`),
        category,
        caption,
        position,
        source: 'admin',
        rightsConfirmed: true,
        status: 'published',
      }))
    );
    await Photo.insertMany(photos);
    console.log(`✓ Gallery created (${photos.length} photos)`);
  }

  if ((await User.countDocuments()) === 0) {
    if (!config.adminPassword) throw new Error('Set ADMIN_PASSWORD to create the first admin account');
    await User.create({
      name: 'Owner',
      email: config.adminEmail,
      role: 'owner',
      passwordHash: await User.hashPassword(config.adminPassword),
    });
    console.log(`✓ Admin user created: ${config.adminEmail}`);
  }
}

// Run directly: npm run seed [-- --reset]
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await connectDb();
  await seed({ reset: process.argv.includes('--reset') });
  await disconnectDb();
}
