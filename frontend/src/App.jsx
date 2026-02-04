import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import Booking from './pages/Booking';
import Login from './pages/Login';
import Register from './pages/Register';
import Offers from './pages/Offers';
import TravelerDashboard from './pages/TravelerDashboard';
import AgencyDashboard from './pages/AgencyDashboard';
import Agencies from './pages/Agencies';
import AgencySchedules from './pages/AgencySchedules';
import { getImageUrl } from './services/api';
import PillNav from './components/PillNav';

function App() {
  const [user, setUser] = React.useState(JSON.parse(localStorage.getItem('user')));
  const navigate = useNavigate();

  React.useEffect(() => {
    const handleAuthChange = () => {
      setUser(JSON.parse(localStorage.getItem('user')));
    };

    window.addEventListener('storage', handleAuthChange); // Current tabs
    window.addEventListener('auth-update', handleAuthChange); // Current window (custom)

    return () => {
      window.removeEventListener('storage', handleAuthChange);
      window.removeEventListener('auth-update', handleAuthChange);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.dispatchEvent(new Event('auth-update'));
    toast.success('Déconnecté avec succès');
    navigate('/');
  };

  const navItems = [
    { label: 'Accueil', href: '/' },
    { label: 'Offres', href: '/offers' },
    { label: 'Agences', href: '/agencies' },
    ...(user ? [
      { label: 'Mon Dashboard', href: user.role === 'agency_admin' ? '/dashboard/agency' : '/dashboard/traveler' }
    ] : [
      { label: "S'inscrire", href: '/register' },
      { label: 'Connexion', href: '/login' }
    ])
  ];

  const logo = (
    <Link to="/" className="flex items-center gap-2 no-underline group">
      <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform">K</div>
      <span className="text-xl font-black text-white italic tracking-tighter">KamerTravel</span>
    </Link>
  );

  return (
    <div className="min-h-screen bg-white font-sans text-neutral-900">
      <Toaster position="top-center" reverseOrder={false} />
      {/* Header */}
      <header className="fixed top-6 left-0 right-0 z-50 px-4 md:px-0">
        <div className="max-w-5xl mx-auto">
          <PillNav
            logo={logo}
            items={navItems}
            baseColor="rgba(0, 0, 0, 0.8)"
            pillColor="#ffffff"
            pillTextColor="#000000"
            hoveredPillTextColor="#000000"
            className="backdrop-blur-md border border-white/10"
          >
            {user && (
              <div className="flex items-center gap-2 bg-white/5 pl-4 pr-1 py-1 rounded-full border border-white/10 group">
                <span className="text-xs font-bold text-white/70">{user.firstName} {user.lastName}</span>
                <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white/20 shadow-sm bg-neutral-800">
                  {user.role === 'agency_admin' && user.Agency?.logoUrl ? (
                    <img src={getImageUrl(user.Agency.logoUrl)} alt="Logo" className="w-full h-full object-cover" />
                  ) : user.avatarUrl ? (
                    <img src={getImageUrl(user.avatarUrl)} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-primary-500 flex items-center justify-center text-white text-[10px] font-bold uppercase">
                      {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                    </div>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-white/10 text-white/40 hover:text-red-400 p-2 rounded-full transition-all"
                  title="Déconnexion"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                </button>
              </div>
            )}
          </PillNav>
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div className="h-32" />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/book/:id" element={<Booking />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/agencies" element={<Agencies />} />
          <Route path="/agencies/:id" element={<AgencySchedules />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard/traveler" element={<TravelerDashboard />} />
          <Route path="/dashboard/agency" element={<AgencyDashboard />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="bg-neutral-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex justify-center gap-8 mb-8 text-neutral-400">
            <a href="#" className="hover:text-white transition-colors">Agences</a>
            <a href="#" className="hover:text-white transition-colors">Aide</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
          <p className="text-neutral-500 text-sm">© 2026 KamerTravel. Fait avec ❤️ pour le Cameroun.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
