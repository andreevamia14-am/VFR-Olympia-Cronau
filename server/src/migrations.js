// One-time content updates for databases that already exist (the live site), run after seed() on every start.
// Each migration runs once; finished ids are stored in the "migrations" collection.
// Write them so that a freshly seeded database, which already has the content, is left unchanged.
// Example: { id: '2027-01-new-prices', async up() { … } }
import mongoose from 'mongoose';
import Settings from './models/Settings.js';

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
