import { useState, useEffect } from 'react';
import { ZodError } from 'zod';
import { InvalidJobDataError } from '../lib/job-errors';
import { supabaseRowToJob } from '../lib/job-mapping';
import { supabase } from '../lib/supabase';
import type { Job } from '../types/job';
import type { JobFetchError } from './useFetchJobs';

export interface UseFetchJobReturn {
  job: Job | null;
  isFetching: boolean;
  error: JobFetchError | null;
}

function useFetchJob(id?: string): UseFetchJobReturn {
  const [job, setJob] = useState<Job | null>(null);
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [error, setError] = useState<JobFetchError | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!id) {
      setIsFetching(false);
      setJob(null);
      setError(null);
      return () => {
        cancelled = true;
      };
    }

    const fetchJob = async () => {
      setIsFetching(true);
      setError(null);

      try {
        const { data, error: requestError } = await supabase
          .from('jobs')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (requestError) {
          console.error(requestError);
          if (!cancelled) setError('request');
          return;
        }

        if (!data) {
          if (!cancelled) setJob(null);
          return;
        }

        try {
          const parsedJob = supabaseRowToJob(data);
          if (!cancelled) setJob(parsedJob);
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

    void fetchJob();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return { job, isFetching, error };
}

export default useFetchJob;
