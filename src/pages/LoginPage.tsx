import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/useAuth';

type AuthMode = 'sign-in' | 'sign-up';

function getPostLoginPath(state: unknown): string {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return '/jobs';
  }

  const from = state.from;
  if (
    typeof from !== 'object' ||
    from === null ||
    !('pathname' in from) ||
    typeof from.pathname !== 'string'
  ) {
    return '/jobs';
  }

  const pathname = from.pathname;
  if (
    !pathname.startsWith('/') ||
    pathname.startsWith('//') ||
    pathname === '/login'
  ) {
    return '/jobs';
  }

  const search =
    'search' in from && typeof from.search === 'string' ? from.search : '';
  const hash = 'hash' in from && typeof from.hash === 'string' ? from.hash : '';
  return `${pathname}${search}${hash}`;
}

const LoginPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signInWithPassword, signUp } = useAuth();
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);
    setIsSubmitting(true);

    try {
      if (mode === 'sign-up') {
        const { data, error } = await signUp(email.trim(), password);
        if (error) {
          console.error(error);
          toast.error(
            'Unable to create your account. Check your details and try again.',
          );
          return;
        }

        if (!data.session) {
          setStatusMessage(
            'Check your email for a confirmation link before signing in.',
          );
          return;
        }
      } else {
        const { data, error } = await signInWithPassword(email.trim(), password);
        if (error) {
          console.error(error);
          toast.error(
            'Unable to sign in. Check your email and password and try again.',
          );
          return;
        }

        if (!data.session) {
          toast.error(
            'Sign-in did not create an active session. Please try again.',
          );
          return;
        }
      }

      navigate(getPostLoginPath(location.state), { replace: true });
    } catch (error: unknown) {
      console.error(error);
      toast.error('Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setMode((currentMode) =>
      currentMode === 'sign-in' ? 'sign-up' : 'sign-in',
    );
    setStatusMessage(null);
  };

  return (
    <section className="bg-indigo-50 min-h-[calc(100vh-5rem)]">
      <div className="container m-auto max-w-md py-16 px-6">
        <div className="bg-white px-6 py-8 shadow-md rounded-md border">
          <h1 className="text-3xl text-center font-semibold mb-6">
            {mode === 'sign-in' ? 'Sign In' : 'Create Account'}
          </h1>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label
                htmlFor="auth-email"
                className="block text-gray-700 font-bold mb-2"
              >
                Email
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                className="border rounded w-full py-2 px-3"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="mb-6">
              <label
                htmlFor="auth-password"
                className="block text-gray-700 font-bold mb-2"
              >
                Password
              </label>
              <input
                id="auth-password"
                name="password"
                type="password"
                autoComplete={
                  mode === 'sign-in' ? 'current-password' : 'new-password'
                }
                className="border rounded w-full py-2 px-3"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            {statusMessage && (
              <p className="mb-4 text-green-700" role="status" aria-live="polite">
                {statusMessage}
              </p>
            )}

            <button
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded w-full disabled:opacity-60"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Please wait…'
                : mode === 'sign-in'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-700">
            {mode === 'sign-in'
              ? "Don't have an account?"
              : 'Already have an account?'}{' '}
            <button
              type="button"
              className="text-indigo-700 underline"
              onClick={toggleMode}
            >
              {mode === 'sign-in' ? 'Create one' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
