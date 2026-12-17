import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { seedPrincipal } from '../migrations/1_principal';

const run = async (): Promise<void> => {
  await connectDB();
  await seedPrincipal();
};

run()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());