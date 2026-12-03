
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { SchoolClass } from '../models/Class';

const run = async () => {
  await connectDB();

  for (let grade = 1; grade <= 12; grade++) {
    await SchoolClass.updateOne(
      { grade },
      { $setOnInsert: { classTeacher: null } },
      { upsert: true }
    );
  }

  console.log('Classes in database:', await SchoolClass.countDocuments());
};

run().finally(() => mongoose.disconnect());