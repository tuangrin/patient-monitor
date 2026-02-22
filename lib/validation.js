import { z } from 'zod';

export const registerValidate = z.object({
  firstName: z.string().min(1, 'First name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(1, 'Last name is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.string().min(1, 'Gender is required'),
  phone: z.string().min(10, 'Phone number is required'),
  email: z.string().email('Invalid email'),
  address: z.string().min(1, 'Address is required'),
  preferredLanguage: z.string().min(1, 'Preferred language is required'),
  nationality: z.string().min(1, 'Nationality is required'),
  emergencyContact: z.string().optional(),
  religion: z.string().optional(),
});

export const loginValidate = z.object({
  password: z.string().min(1, 'Password is required'),
  email: z.string().email('Invalid email'),
});
