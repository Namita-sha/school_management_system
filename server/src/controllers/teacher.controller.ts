import { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import {
  createTeacher,
  listTeachers,
  updateTeacher,
  setTeacherActive,
  softDeleteTeacher,
  restoreTeacher,
  permanentDeleteTeacher,
  UpdateTeacherInput,
} from '../services/teacher.service';

const isFilledText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

export const create = async (req: Request, res: Response): Promise<void> => {
  const { employeeId, name, department, phone, password } = req.body ?? {};

  if (
    !isFilledText(employeeId) ||
    !isFilledText(name) ||
    !isFilledText(department) ||
    !isFilledText(phone) ||
    typeof password !== 'string'
  ) {
    throw new ApiError(400, 'employeeId, name, department, phone and password are required');
  }

  const teacher = await createTeacher({ employeeId, name, department, phone, password });
  res.status(201).json({ teacher });
};

export const list = async (req: Request, res: Response): Promise<void> => {
  const result = await listTeachers(req.query);
  res.json(result);
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const { name, department, phone } = req.body ?? {};
  const input: UpdateTeacherInput = {};

  if (name !== undefined) {
    if (!isFilledText(name)) throw new ApiError(400, 'name must be text');
    input.name = name;
  }
  if (department !== undefined) {
    if (!isFilledText(department)) throw new ApiError(400, 'department must be text');
    input.department = department;
  }
  if (phone !== undefined) {
    if (!isFilledText(phone)) throw new ApiError(400, 'phone must be text');
    input.phone = phone;
  }
  if (Object.keys(input).length === 0) {
    throw new ApiError(400, 'Send at least one of name, department or phone');
  }

  const teacher = await updateTeacher(String(req.params.id), input);
  res.json({ teacher });
};

export const setActive = async (req: Request, res: Response): Promise<void> => {
  const { isActive } = req.body ?? {};
  if (typeof isActive !== 'boolean') {
    throw new ApiError(400, 'isActive must be true or false');
  }

  const result = await setTeacherActive(String(req.params.id), isActive);
  res.json(result);
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  await softDeleteTeacher(String(req.params.id));
  res.json({ message: 'Teacher removed' });
};

export const restore = async (req: Request, res: Response): Promise<void> => {
  const result = await restoreTeacher(String(req.params.id));
  res.json({ message: 'Teacher restored', ...result });
};

export const removePermanently = async (req: Request, res: Response): Promise<void> => {
  await permanentDeleteTeacher(String(req.params.id));
  res.json({ message: 'Teacher permanently deleted' });
};