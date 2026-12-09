// One-time content updates for databases that already exist (the live site), run after seed() on every start.
// Each migration runs once; finished ids are stored in the "migrations" collection.
// Write them so that a freshly seeded database, which already has the content, is left unchanged.
// Example: { id: '2027-01-new-prices', async up() { … } }
import mongoose from 'mongoose';
import Settings from './models/Settings.js';
import Category from './models/Category.js';
import Dish from './models/Dish.js';
import Photo from './models/Photo.js';
import { seedFile } from './seed.js';
import * as data from './seedData.js';

const migrations = [
  {
    // Owner's wish (November 2026): bookings once per hour, 40 tables per hour.
    id: '2026-11-hourly-slots-40-tables',
    async up() {
      const settings = await Settings.get();
      settings.booking.slots = ['11:30', '12:30', '13:30', '17:00', '18:00', '19:00', '20:00', '21:00'];
      settings.booking.maxTablesPerSlot = 40;
      await settings.save();
    },
  },
  {
    // New menu card with prices from December 2026: new dishes, senior / normal portions, no separate senior plates.
    // The whole menu is rebuilt from seedData.js (it is the printed card); the PDF download is replaced as well.
    id: '2026-12-new-menu-card',
    async up() {
      await Promise.all([Category.deleteMany({}), Dish.deleteMany({})]);
      const cats = await Category.insertMany(data.categories.map((c, i) => ({ ...c, position: i })));
      const bySlug = Object.fromEntries(cats.map((c) => [c.slug, c._id]));
      const positions = {};
      const dishes = await Promise.all(data.dishes.map(async (d) => ({ ...d, image: d.image ? await seedFile(d.image) : '' })));
      await Dish.insertMany(
        dishes.map((dish) => {
          positions[dish.category] = (positions[dish.category] || 0) + 1;
          return { ...dish, category: bySlug[dish.category], position: positions[dish.category] };
        })
      );
      const settings = await Settings.get();
      settings.menuPdf = await seedFile(data.settings.menuPdf);
      await settings.save();
    },
  },
  {
    // Photos from the restaurant (December 2026): gallery, dish photos and the big photos on the pages.
    // Seed photos in the gallery are replaced in the new order; photos uploaded by guests or in the admin stay.
    id: '2026-12-restaurant-photos',
    async up() {
      await Photo.deleteMany({ url: { $regex: '^/uploads/seed-' } });
      const last = await Photo.findOne().sort('-position');
      const start = (last?.position ?? -1) + 1;
      const photos = [];
      for (const [i, [name, category, caption]] of data.photos.entries()) {
        photos.push({ url: await seedFile(`seed:${name}`), category, caption, position: start + i, source: 'admin', rightsConfirmed: true, status: 'published' });
      }
      await Photo.insertMany(photos);
      for (const [number, name] of Object.entries(data.DISH_IMAGES)) {
        await Dish.updateMany({ number: String(number) }, { image: await seedFile(`seed:${name}`) });
      }
      const settings = await Settings.get();
      const c = data.settings.content;
      settings.content.hero.image = await seedFile(c.hero.image);
      settings.content.welcome.cardImages = await Promise.all(c.welcome.cardImages.map((x) => seedFile(x)));
      settings.content.events.image = await seedFile(c.events.image);
      settings.content.reserve.image = await seedFile(c.reserve.image);
      await settings.save();
    },
  },
];

export async function migrate() {
  const done = mongoose.connection.collection('migrations');
  for (const m of migrations) {
    if (await done.findOne({ _id: m.id })) continue;
    await m.up();
    await done.insertOne({ _id: m.id, at: new Date() });
    console.log(`✓ Migration ${m.id}`);
  }
}
