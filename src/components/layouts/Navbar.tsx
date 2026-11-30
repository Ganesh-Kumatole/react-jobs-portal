import { NavLink } from 'react-router';
import { useState } from 'react';
import { toast } from 'react-toastify';
import logo from '../../assets/images/logo.png';
import { useAuth } from '../../contexts/useAuth';

const Navbar = () => {
  const { user, loading, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      if (error) {
        console.error(error);
        toast.error('Unable to sign out. Please try again.');
        return;
      }
      toast.success('Signed out successfully.');
    } catch (error: unknown) {
      console.error(error);
      toast.error('Unable to sign out. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <nav className="bg-indigo-700 border-b border-indigo-500">
      <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <div className="flex flex-1 items-center justify-center md:items-stretch md:justify-start">
            {/* <!-- Logo --> */}
            <NavLink className="flex flex-shrink-0 items-center mr-4" to="/">
              <img className="h-10 w-auto" src={logo} alt="React Jobs" />
              <span className="hidden md:block text-white text-2xl font-bold ml-2">
                React Jobs
              </span>
            </NavLink>
            <div className="md:ml-auto">
              <div className="flex space-x-2">
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    isActive
                      ? 'text-white bg-black hover:bg-gray-900 hover:text-white rounded-md px-3 py-2'
                      : 'text-white hover:bg-gray-900 hover:text-white rounded-md px-3 py-2'
                  }
                >
                  Home
                </NavLink>
                <NavLink
                  to="/jobs"
                  className={({ isActive }) =>
                    isActive
                      ? 'text-white bg-black hover:bg-gray-900 hover:text-white rounded-md px-3 py-2'
                      : 'text-white hover:bg-gray-900 hover:text-white rounded-md px-3 py-2'
                  }
                >
                  Jobs
                </NavLink>
                <NavLink
                  to="/add-job"
                  className={({ isActive }) =>
                    isActive
                      ? 'text-white bg-black hover:bg-gray-900 hover:text-white rounded-md px-3 py-2'
                      : 'text-white hover:bg-gray-900 hover:text-white rounded-md px-3 py-2'
                  }
                >
                  Add Job
                </NavLink>
                {loading ? (
                  <span
                    className="text-white px-3 py-2"
                    role="status"
                    aria-label="Checking sign-in status"
                  >
                    Checking session…
                  </span>
                ) : user ? (
                  <button
                    className="text-white hover:bg-gray-900 rounded-md px-3 py-2 disabled:opacity-60"
                    type="button"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                  >
                    {isSigningOut ? 'Signing out…' : 'Sign Out'}
                  </button>
                ) : (
                  <NavLink
                    to="/login"
                    className={({ isActive }) =>
                      isActive
                        ? 'text-white bg-black hover:bg-gray-900 hover:text-white rounded-md px-3 py-2'
                        : 'text-white hover:bg-gray-900 hover:text-white rounded-md px-3 py-2'
                    }
                  >
                    Sign In
                  </NavLink>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
