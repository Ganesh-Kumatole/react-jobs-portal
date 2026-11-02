import { useState, useEffect } from 'react';
import { ZodError } from 'zod';
import { InvalidJobDataError } from '../lib/job-errors';
import { supabaseRowToJob } from '../lib/job-mapping';
import { supabase } from '../lib/supabase';
import type { Job } from '../types/job';

export type JobFetchError = 'request' | 'invalid-data' | 'unexpected';

export interface UseFetchJobsReturn {
  jobsList: Job[];
  isFetching: boolean;
  error: JobFetchError | null;
}

function useFetchJobs(): UseFetchJobsReturn {
  const [jobsList, setJobsList] = useState<Job[]>([]);
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [error, setError] = useState<JobFetchError | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchJobs = async () => {
      setIsFetching(true);
      setError(null);

      try {
        const { data, error: requestError } = await supabase
          .from('jobs')
          .select('*')
          .order('created_at', { ascending: false });

        if (requestError) {
          console.error(requestError);
          if (!cancelled) setError('request');
          return;
        }

        try {
          const parsedJobs = data.map(supabaseRowToJob);
          if (!cancelled) setJobsList(parsedJobs);
        } catch (parseError: unknown) {
          console.error(parseError);
          if (!cancelled) {
            setError(
              parseError instanceof ZodError ||
                parseError instanceof InvalidJobDataError
                ? 'invalid-data'
                : 'unexpected',
            );
          }
        }
      } catch (err: unknown) {
        console.error(err);
        if (!cancelled) setError('request');
      } finally {
        if (!cancelled) setIsFetching(false);
      }
    };

    void fetchJobs();

    return () => {
      cancelled = true;
    };
  }, []);

  return { jobsList, isFetching, error };
}

export default useFetchJobs;
