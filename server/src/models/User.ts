import { Schema, model, Document } from 'mongoose';

export type UserRole = 'principal' | 'teacher' | 'student';

export interface IUser extends Document {  //describes what a user looks like in ts
  uid: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    uid: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false }, //false means this isn't retured 
    role: { type: String, enum: ['principal', 'teacher', 'student'], required: true }, //enum: fixed list of allowed values
    isActive: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const User = model<IUser>('User', userSchema);//model turns schema into something you can query