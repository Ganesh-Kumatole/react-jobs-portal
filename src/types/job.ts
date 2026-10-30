import { z } from 'zod';
import {
  companySchema,
  jobSchema,
  jobTypeSchema,
  newJobSchema,
  salaryLabelSchema,
  supabaseJobRowSchema,
} from '../lib/schemas';

// inferred types for job-types, companies, and jobs
export type JobType = z.infer<typeof jobTypeSchema>;
export type Company = z.infer<typeof companySchema>;
export type Job = z.infer<typeof jobSchema>;
export type NewJob = z.infer<typeof newJobSchema>;
export type SalaryLabel = z.infer<typeof salaryLabelSchema>;
export type SupabaseJobRow = z.infer<typeof supabaseJobRowSchema>;
