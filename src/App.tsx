import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from 'react-router';
import { ToastContainer, toast } from 'react-toastify';
import { ZodError } from 'zod';

import Layout from './Layout';
import HomePage from './pages/HomePage';
import JobsPage from './pages/JobsPage';
import AddJobPage from './pages/AddJobPage';
import LoginPage from './pages/LoginPage';
import AuthGate from './components/AuthGate';
import JobDetails from './components/layouts/JobDetails';
import JobForm from './components/layouts/JobForm';
import NotFoundPage from './pages/NotFoundPage';
import type { Job, NewJob } from './types/job';
import { newJobSchema } from './lib/schemas';
import {
  newJobToSupabaseInsertPayload,
  newJobToSupabasePayload,
} from './lib/job-mapping';
import { supabase } from './lib/supabase';
import { useAuth } from './contexts/useAuth';
import {
  JobNotFoundError,
  JobWriteDeniedError,
  isRowLevelSecurityError,
} from './lib/job-errors';
import 'react-toastify/dist/ReactToastify.css';

const App = () => {
  const { user } = useAuth();

  function reportWriteError(action: string, error: unknown): void {
    console.error(error);

    if (error instanceof ZodError) {
      toast.error('The job details are invalid and could not be saved.');
    } else if (error instanceof JobNotFoundError) {
      toast.error(error.message);
    } else if (error instanceof JobWriteDeniedError) {
      toast.error(error.message);
    } else if (isRowLevelSecurityError(error)) {
      toast.error(
        'The database denied this job change. Check the table privileges and row-level security policies.',
      );
    } else {
      toast.error(`${action} failed. Please try again.`);
    }
  }

  async function addJob(newJob: NewJob): Promise<void> {
    try {
      if (!user) throw new JobWriteDeniedError();
      const payload = newJobToSupabaseInsertPayload(newJob, user.id);
      const { error } = await supabase.from('jobs').insert(payload);
      if (error) throw error;
      toast.success('New Job added successfully...');
    } catch (err: unknown) {
      reportWriteError('Adding the job', err);
      throw err;
    }
  }

  async function deleteJob(id: string): Promise<void> {
    try {
      const { data: existingJob, error: lookupError } = await supabase
        .from('jobs')
        .select('id')
        .eq('id', id)
        .maybeSingle();
      if (lookupError) throw lookupError;
      if (!existingJob) throw new JobNotFoundError();

      const { data, error } = await supabase
        .from('jobs')
        .delete()
        .eq('id', id)
        .select('id')
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new JobWriteDeniedError();
      toast.success('Job Deleted successfully...');
    } catch (err: unknown) {
      reportWriteError('Deleting the job', err);
      throw err;
    }
  }

  async function editJob(updatedJob: Partial<Job> | NewJob, id: string): Promise<void> {
    try {
      const parsedJob = newJobSchema.parse(updatedJob);
      const payload = newJobToSupabasePayload(parsedJob);

      const { data: existingJob, error: lookupError } = await supabase
        .from('jobs')
        .select('id')
        .eq('id', id)
        .maybeSingle();
      if (lookupError) throw lookupError;
      if (!existingJob) throw new JobNotFoundError();

      const { data, error } = await supabase
        .from('jobs')
        .update(payload)
        .eq('id', id)
        .select('id')
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new JobWriteDeniedError();
      toast.success('Job updated successfully...');
    } catch (err: unknown) {
      reportWriteError('Updating the job', err);
      throw err;
    }
  }

  // Define router & routes
  const router = createBrowserRouter(
    createRoutesFromElements(
      <>
        <Route path="/" element={<Layout />}>
          <Route path="" element={<HomePage />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route
            path="add-job"
            element={
              <AuthGate>
                <AddJobPage addJob={addJob} editJob={editJob} />
              </AuthGate>
            }
          />
          <Route
            path="jobs/:id"
            element={<JobDetails deleteJob={deleteJob} />}
          />
          <Route
            path="/edit-job/:id"
            element={
              <AuthGate>
                <JobForm addJob={addJob} toEdit={true} editJob={editJob} />
              </AuthGate>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </>
    )
  );

  return (
    <>
      <ToastContainer />
      <RouterProvider router={router} />
    </>
  );
};

export default App;
