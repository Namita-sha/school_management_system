import { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import {
  createAdmissionRequest,
  listAdmissionRequests,
  approveAdmissionRequest,
  rejectAdmissionRequest,
} from '../services/admission.service';

const isFilledText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

export const createAdmissionHandler = async (req: Request, res: Response): Promise<void> => {
  const { studentName, dateOfBirth, classApplied, guardianName, phone, address } = req.body ?? {};

  if (
    !isFilledText(studentName) ||
    !isFilledText(dateOfBirth) ||
    !isFilledText(guardianName) ||
    !isFilledText(phone) ||
    !isFilledText(address)
  ) {
    throw new ApiError(
      400,
      'studentName, dateOfBirth, classApplied, guardianName, phone and address are required'
    );
  }

  if (typeof classApplied !== 'number' || !Number.isInteger(classApplied) || classApplied < 1 || classApplied > 12) {
    throw new ApiError(400, 'classApplied must be a whole number from 1 to 12');
  }

  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime()) || dob.getTime() > Date.now()) {
    throw new ApiError(400, 'dateOfBirth must be a valid date that is not in the future');
  }

  const request = await createAdmissionRequest({
    studentName,
    dateOfBirth: dob,
    classApplied,
    guardianName,
    phone,
    address,
  });

  res.status(201).json({ message: 'Admission request received', id: request._id });
};

export const list = async (req: Request, res: Response): Promise<void> => {
  const result = await listAdmissionRequests(req.query);
  res.json(result);
};

export const approve = async (req: Request, res: Response): Promise<void> => {
  const student = await approveAdmissionRequest(String(req.params.id));
  res.json({ student });
};

export const reject = async (req: Request, res: Response): Promise<void> => {
  const request = await rejectAdmissionRequest(String(req.params.id));
  res.json({ request });
};