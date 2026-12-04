import { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import {
  listStudents,
  updateStudent,
  setStudentActive,
  softDeleteStudent,
  restoreStudent,
  permanentDeleteStudent,
  UpdateStudentInput,
} from '../services/student.service';

const isFilledText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

export const list = async (req: Request, res: Response): Promise<void> => {
  const result = await listStudents(req.query);
  res.json(result);
};

export const update = async (req: Request, res: Response): Promise<void> => {
  const { name, guardianName, phone, address } = req.body ?? {};
  const input: UpdateStudentInput = {};

  if (name !== undefined) {
    if (!isFilledText(name)) throw new ApiError(400, 'name must be text');
    input.name = name;
  }
  if (guardianName !== undefined) {
    if (!isFilledText(guardianName)) throw new ApiError(400, 'guardianName must be text');
    input.guardianName = guardianName;
  }
  if (phone !== undefined) {
    if (!isFilledText(phone)) throw new ApiError(400, 'phone must be text');
    input.phone = phone;
  }
  if (address !== undefined) {
    if (!isFilledText(address)) throw new ApiError(400, 'address must be text');
    input.address = address;
  }
  if (Object.keys(input).length === 0) {
    throw new ApiError(400, 'Send at least one of name, guardianName, phone or address');
  }

  const student = await updateStudent(String(req.params.id), input);
  res.json({ student });
};

export const setActive = async (req: Request, res: Response): Promise<void> => {
  const { isActive } = req.body ?? {};
  if (typeof isActive !== 'boolean') {
    throw new ApiError(400, 'isActive must be true or false');
  }

  const result = await setStudentActive(String(req.params.id), isActive);
  res.json(result);
};

export const remove = async (req: Request, res: Response): Promise<void> => {
  await softDeleteStudent(String(req.params.id));
  res.json({ message: 'Student removed' });
};

export const restore = async (req: Request, res: Response): Promise<void> => {
  const result = await restoreStudent(String(req.params.id));
  res.json({ message: 'Student restored', ...result });
};

export const removePermanently = async (req: Request, res: Response): Promise<void> => {
  await permanentDeleteStudent(String(req.params.id));
  res.json({ message: 'Student permanently deleted' });
};