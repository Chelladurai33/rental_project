import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Home from './Home';
import Login from './Login';
import LoadingSpinner from '../components/LoadingSpinner';

const LandingPage = () => {
  const { user, loading } = useContext(AuthContext);

  // While checking auth status, show a spinner to prevent UI flickering
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark">
        <LoadingSpinner />
      </div>
    );
  }

  // If not logged in, show the Login page first
  if (!user) {
    return <Login />;
  }

  // If logged in as admin, they usually want the dashboard, but for general "Home page for user" request:
  // If user is logged in, show the Home (Browse) content
  return <Home />;
};

export default LandingPage;
