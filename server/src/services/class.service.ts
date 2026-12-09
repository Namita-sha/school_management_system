import { SchoolClass } from '../models/Class';

export const listClasses = async () => {
  return SchoolClass.find().sort({ grade: 1 });
};