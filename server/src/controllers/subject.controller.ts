import { Teacher } from '../models/Teacher';
import { getNamesByUserIds } from '../utils/profileNames';
import { Request, Response } from 'express';
import mongoose, { Types } from 'mongoose';
import { Subject } from '../models/Subject';
import { SchoolClass } from '../models/Class';
import { ApiError } from '../utils/ApiError';

const isFilledText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isValidId = (value: unknown): value is string =>
  typeof value === 'string' && mongoose.isValidObjectId(value);

const isDuplicateKeyError = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000;

export const createSubject = async (req: Request, res: Response): Promise<void> => {
  const { name, code, schoolClass, teacher } = req.body ?? {};

  if (!isFilledText(name)) throw new ApiError(400, 'name is required');
  if (!isFilledText(code)) throw new ApiError(400, 'code is required');
  if (!isValidId(schoolClass)) throw new ApiError(400, 'A valid schoolClass id is required');
  if (teacher !== undefined && teacher !== null && !isValidId(teacher)) {
    throw new ApiError(400, 'teacher is not a valid id');
  }
  if (!(await SchoolClass.exists({ _id: schoolClass }))) {
    throw new ApiError(404, 'Class not found');
  }

  try {
    const subject = await Subject.create({
      name,
      code,
      schoolClass: new Types.ObjectId(schoolClass),
      teacher: teacher ? new Types.ObjectId(teacher) : null,
    });
    res.status(201).json({ subject });
  } catch (err) {
    if (isDuplicateKeyError(err)) throw new ApiError(409, 'Subject code already exists');
    throw err;
  }
};

export const getSubjects = async (req: Request, res: Response): Promise<void> => {
  const filter: Record<string, unknown> = { isActive: true };

  if (typeof req.query.schoolClass === 'string' && req.query.schoolClass.trim()) {
    if (!isValidId(req.query.schoolClass)) throw new ApiError(400, 'Invalid class id');
    filter.schoolClass = req.query.schoolClass;
  }

  const docs = await Subject.find(filter)
    .populate('schoolClass', 'grade')
    .populate('teacher', 'uid role')
    .sort({ name: 1 })
    .lean();

  type PopulatedTeacher = { _id: Types.ObjectId; uid: string; role: string };
  const teacherOf = (s: (typeof docs)[number]) => s.teacher as unknown as PopulatedTeacher | null;

  const teacherIds = docs.map((s) => teacherOf(s)?._id).filter((id): id is Types.ObjectId => Boolean(id));
  const names = await getNamesByUserIds(teacherIds);

  const subjects = docs.map((s) => {
    const t = teacherOf(s);
    return { ...s, teacher: t ? { ...t, name: names.get(String(t._id)) } : null };
  });

  res.json({ subjects });
};

export const updateSubject = async (req: Request, res: Response): Promise<void> => {
  const id = String(req.params.id);
  if (!isValidId(id)) throw new ApiError(404, 'Subject not found');

  const subject = await Subject.findById(id);
  if (!subject) throw new ApiError(404, 'Subject not found');

  const { name, code, teacher } = req.body ?? {};
  let changed = false;

  if (name !== undefined) {
    if (!isFilledText(name)) throw new ApiError(400, 'name must be text');
    subject.name = name;
    changed = true;
  }
  if (code !== undefined) {
    if (!isFilledText(code)) throw new ApiError(400, 'code must be text');
    subject.code = code;
    changed = true;
  }
  if (teacher !== undefined) {
    if (teacher !== null && !isValidId(teacher)) {
      throw new ApiError(400, 'teacher must be a valid id or null');
    }
    subject.teacher = teacher ? new Types.ObjectId(teacher) : null;
    changed = true;
  }
  if (!changed) throw new ApiError(400, 'Send at least one of name, code or teacher');

  try {
    await subject.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) throw new ApiError(409, 'Subject code already exists');
    throw err;
  }
  res.json({ subject });
};

export const deactivateSubject = async (req: Request, res: Response): Promise<void> => {
  const id = String(req.params.id);
  if (!isValidId(id)) throw new ApiError(404, 'Subject not found');

  const subject = await Subject.findByIdAndUpdate(id, { isActive: false });
  if (!subject) throw new ApiError(404, 'Subject not found');
  res.json({ message: 'Subject deactivated' });
};
export const getSubjectOptions = async (_req: Request, res: Response): Promise<void> => {
  const [classes, teachers] = await Promise.all([
    SchoolClass.find().select('grade').lean(),
    Teacher.find({ isDeleted: false }).select('user name employeeId').sort({ name: 1 }).lean(),
  ]);

  classes.sort((a, b) => String(a.grade).localeCompare(String(b.grade), undefined, { numeric: true }));

  res.json({
    classes: classes.map((c) => ({ _id: String(c._id), grade: c.grade })),
    teachers: teachers.map((t) => ({ userId: String(t.user), name: t.name, employeeId: t.employeeId })),
  });
};