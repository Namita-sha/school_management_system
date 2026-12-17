import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { seedDemoData } from '../migrations/3_demo_data';

const run = async (): Promise<void> => {
  await connectDB();
  await seedDemoData();
};

run()
  .catch((error) => {
    console.error('Demo seed failed:', error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());