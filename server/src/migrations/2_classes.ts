import { SchoolClass } from '../models/Class';

export const seedClasses = async (): Promise<void> => {
  for (let grade = 1; grade <= 12; grade++) {
    await SchoolClass.updateOne(
      { grade },
      { $setOnInsert: { classTeacher: null } },
      { upsert: true }
    );
  }

  console.log('Classes in database:', await SchoolClass.countDocuments());
};