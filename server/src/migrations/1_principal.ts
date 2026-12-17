import bcrypt from 'bcrypt';
import { User } from '../models/User';

export const seedPrincipal = async (): Promise<void> => {
  const password = process.env.SEED_PRINCIPAL_PASSWORD;
  if (!password) throw new Error('Missing SEED_PRINCIPAL_PASSWORD in .env');

  const uid = 'pri0001';

  const existing = await User.findOne({ uid });
  if (existing) {
    console.log('Principal already exists, skipping');
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ uid, passwordHash, role: 'principal' });
  console.log('Principal created');
};