// One-time content updates for databases that already exist (the live site), run after seed() on every start.
// Each migration runs once; finished ids are stored in the "migrations" collection.
// Write them so that a freshly seeded database, which already has the content, is left unchanged.
// Example: { id: '2027-01-new-prices', async up() { … } }
import mongoose from 'mongoose';

const migrations = [];

export async function migrate() {
  const done = mongoose.connection.collection('migrations');
  for (const m of migrations) {
    if (await done.findOne({ _id: m.id })) continue;
    await m.up();
    await done.insertOne({ _id: m.id, at: new Date() });
    console.log(`✓ Migration ${m.id}`);
  }
}
