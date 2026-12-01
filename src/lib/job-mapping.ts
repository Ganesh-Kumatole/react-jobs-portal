import { jobSchema, newJobSchema, supabaseJobRowSchema } from './schemas';
import type { Job, NewJob } from '../types/job';
import { salaryBoundsToLabel, salaryLabelToBounds } from './salary';

export interface SupabaseJobPayload {
  title: string;
  type: NewJob['type'];
  description: string;
  location: string;
  salary_min: number;
  salary_max: number | null;
  company_name: string;
  company_description: string | null;
  contact_email: string;
  contact_phone: string | null;
  website_url: string | null;
}

export interface SupabaseJobInsertPayload extends SupabaseJobPayload {
  author_id: string;
}

export function supabaseRowToJob(row: unknown): Job {
  const parsedRow = supabaseJobRowSchema.parse(row);

  return jobSchema.parse({
    id: parsedRow.id,
    title: parsedRow.title,
    type: parsedRow.type,
    description: parsedRow.description,
    location: parsedRow.location,
    salary: salaryBoundsToLabel(parsedRow.salary_min, parsedRow.salary_max),
    company: {
      name: parsedRow.company_name,
      description: parsedRow.company_description ?? '',
      contactEmail: parsedRow.contact_email,
      contactPhone: parsedRow.contact_phone ?? '',
      websiteUrl: parsedRow.website_url ?? '',
    },
    authorId: parsedRow.author_id,
    createdAt: parsedRow.created_at,
    updatedAt: parsedRow.updated_at,
  });
}

export function newJobToSupabasePayload(job: NewJob): SupabaseJobPayload {
  const parsedJob = newJobSchema.parse(job);
  const salary = salaryLabelToBounds(parsedJob.salary);

  return {
    title: parsedJob.title,
    type: parsedJob.type,
    description: parsedJob.description,
    location: parsedJob.location,
    salary_min: salary.min,
    salary_max: salary.max,
    company_name: parsedJob.company.name,
    company_description: parsedJob.company.description || null,
    contact_email: parsedJob.company.contactEmail,
    contact_phone: parsedJob.company.contactPhone || null,
    website_url: parsedJob.company.websiteUrl || null,
  };
}

export function newJobToSupabaseInsertPayload(
  job: NewJob,
  authorId: string,
): SupabaseJobInsertPayload {
  return {
    ...newJobToSupabasePayload(job),
    author_id: authorId,
  };
}
