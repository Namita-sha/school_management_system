import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { User } from '../models/User';

const seedPrincipal = async (): Promise<void> => {
  await connectDB();

  const password = process.env.SEED_PRINCIPAL_PASSWORD;
  if (!password) throw new Error('Missing SEED_PRINCIPAL_PASSWORD in .env');

  const uid = 'pri0001';

  const existing = await User.findOne({ uid }); //User.findOne({ uid }) return user or null and we check first so running script twice doenot crash on unique index
  if (existing) {
    console.log('Principal already exists, skipping');
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ uid, passwordHash, role: 'principal' });
  console.log('Principal created');
};

seedPrincipal()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1; //means finished with an error
  })
  .finally(() => mongoose.disconnect());//closes mongodb connection on success or even fail(stop never ending wait)