import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { seedClasses } from '../migrations/2_classes';

const run = async (): Promise<void> => {
  await connectDB();
  await seedClasses();
};

run()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());