import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Portfolio from './components/Portfolio';
import About from './components/About';
import Contact from './components/Contact';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import { supabase, hasSupabaseConfig } from './services/supabaseClient';

function App() {
  const [currentHash, setCurrentHash] = useState(window.location.hash);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash);
    };

    window.addEventListener('hashchange', handleHashChange);

    // Initial auth verification
    const checkAuth = async () => {
      if (hasSupabaseConfig() && supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          setIsAuthenticated(!!session);

          // Subscribe to auth state updates
          const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setIsAuthenticated(!!session);
          });

          setLoading(false);
          return () => subscription.unsubscribe();
        } catch (err) {
          console.error('Error during Supabase auth check:', err);
          setLoading(false);
        }
      } else {
        // Fallback local auth check
        const localAuth = localStorage.getItem('portfolio_admin_auth') === 'true';
        setIsAuthenticated(localAuth);
        setLoading(false);
      }
    };

    checkAuth();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center text-white">
        <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-400 text-sm font-mono">Initializing application...</p>
      </div>
    );
  }

  // Admin routing
  if (currentHash === '#admin') {
    if (!isAuthenticated) {
      return (
        <AdminLogin
          onLoginSuccess={handleLoginSuccess}
          onBack={() => {
            window.location.hash = '';
          }}
        />
      );
    }
    return <AdminPanel onLogout={handleLogout} />;
  }

  // Home portfolio rendering
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <Portfolio />
      <About />
      <Contact />
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            © {new Date().getFullYear()} Muhammad Umar. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;

