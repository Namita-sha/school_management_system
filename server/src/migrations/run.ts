import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { seedPrincipal } from './1_principal';
import { seedClasses } from './2_classes';
import { seedDemoData } from './3_demo_data';
import { seedTeacherAttendance } from './4_teacher_attendance';

const steps = [
  { name: '1 principal', run: seedPrincipal },
  { name: '2 classes', run: seedClasses },
  { name: '3 demo data', run: seedDemoData },
  { name: '4 teacher attendance', run: seedTeacherAttendance },
];

const main = async (): Promise<void> => {
  await connectDB();

  for (const step of steps) {
    console.log(`\n>>> ${step.name}`);
    await step.run();
  }

  console.log('\nMigration finished');
};

main()
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());