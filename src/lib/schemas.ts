import { z } from 'zod';

// schemas for job types, companies, and jobs
export const jobTypeSchema = z.enum([
  'Full-Time',
  'Part-Time',
  'Remote',
  'Internship',
]);

export const salaryLabels = [
  'Under $50K',
  '$50K - $60K',
  '$60K - $70K',
  '$70K - $80K',
  '$80K - $90K',
  '$90K - $100K',
  '$100K - $125K',
  '$125K - $150K',
  '$150K - $175K',
  '$175K - $200K',
  'Over $200K',
] as const;

export const salaryLabelSchema = z.enum(salaryLabels);

export const companySchema = z.object({
  name: z.string().min(2, 'Company name must be at least 2 characters long'),
  description: z
    .string()
    .min(10, 'Company description must be at least 10 characters long')
    .optional()
    .or(z.literal('')),
  contactEmail: z.string().email('Invalid contact email'),
  contactPhone: z
    .string()
    .startsWith('+', 'Contact phone must start with a plus sign')
    .min(10, 'Contact phone must be at least 10 characters long')
    .regex(
      /^\+\d+$/,
      'Contact phone must contain only numbers after the plus sign',
    )
    .max(15, 'Contact phone must be at most 15 characters long')
    .optional()
    .or(z.literal('')),
  websiteUrl: z.string().url('Invalid website URL').optional().or(z.literal('')),
});

export const jobSchema = z.object({
  id: z.string(),
  title: z
    .string()
    .trim()
    .min(2, 'Job title must be at least 2 characters long'),
  type: jobTypeSchema,
  description: z
    .string()
    .trim()
    .min(10, 'Job description must be at least 10 characters long'),
  location: z.string().min(2, 'Location must be at least 2 characters long'),
  salary: salaryLabelSchema,
  company: companySchema,
  authorId: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const supabaseJobRowSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(120),
  type: jobTypeSchema,
  description: z.string().trim().min(1).max(2000),
  location: z.string().trim().min(1).max(100),
  salary_min: z.number().int(),
  salary_max: z.number().int().nullable(),
  company_name: z.string().trim().min(1).max(100),
  company_description: z.string().max(1000).nullable(),
  contact_email: z.string().email(),
  contact_phone: z.string().nullable(),
  website_url: z.string().nullable(),
  author_id: z.string(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});

export const newJobSchema = jobSchema.omit({
  id: true,
  authorId: true,
  createdAt: true,
  updatedAt: true,
});
