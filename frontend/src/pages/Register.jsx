import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import { User, Building2, Mail, Lock, Phone, UserCircle, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Register = () => {
    const [role, setRole] = useState('traveler');
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        agencyName: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await authService.register({ ...formData, role: role === 'traveler' ? 'traveler' : 'agency_admin' });
            toast.success("Inscription réussie ! Vous pouvez maintenant vous connecter.");
            navigate('/login');
        } catch (err) {
            const errorMessage = err.response?.data?.message || "Une erreur est survenue lors de l'inscription.";
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-xl border border-neutral-100">
                <div className="text-center">
                    <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white font-bold text-2xl shadow-lg shadow-primary-100 italic">K</div>
                    <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Créer un compte</h2>
                    <p className="mt-2 text-neutral-500 italic">Rejoignez la révolution du transport au Cameroun.</p>
                </div>

                {/* Role Toggle */}
                <div className="flex p-1 bg-neutral-100 rounded-xl mb-8">
                    <button
                        type="button"
                        onClick={() => setRole('traveler')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${role === 'traveler' ? 'bg-white text-primary-600 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
                    >
                        <User size={18} /> Voyageur
                    </button>
                    <button
                        type="button"
                        onClick={() => setRole('agency')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-all ${role === 'agency' ? 'bg-white text-primary-600 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
                    >
                        <Building2 size={18} /> Agence
                    </button>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleRegister}>
                    {error && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100 animate-pulse">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div className="relative">
                            <label className="text-xs font-bold text-neutral-400 uppercase ml-1">Prénom</label>
                            <input
                                name="firstName"
                                type="text"
                                required
                                className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:border-primary-500 transition-all"
                                placeholder="Ex: Jean"
                                onChange={handleChange}
                            />
                        </div>
                        <div className="relative">
                            <label className="text-xs font-bold text-neutral-400 uppercase ml-1">Nom</label>
                            <input
                                name="lastName"
                                type="text"
                                required
                                className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:border-primary-500 transition-all"
                                placeholder="Ex: Esso"
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {role === 'agency' && (
                        <div className="relative">
                            <label className="text-xs font-bold text-neutral-400 uppercase ml-1">Nom de l'agence</label>
                            <div className="relative mt-1">
                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                                <input
                                    name="agencyName"
                                    type="text"
                                    required
                                    className="w-full h-12 pl-12 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:border-primary-500 transition-all"
                                    placeholder="Ex: General Express"
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    )}

                    <div className="relative">
                        <label className="text-xs font-bold text-neutral-400 uppercase ml-1">Email</label>
                        <div className="relative mt-1">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                            <input
                                name="email"
                                type="email"
                                required
                                className="w-full h-12 pl-12 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:border-primary-500 transition-all"
                                placeholder="votre@email.com"
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="relative">
                        <label className="text-xs font-bold text-neutral-400 uppercase ml-1">Téléphone</label>
                        <div className="relative mt-1">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                            <input
                                name="phone"
                                type="text"
                                required
                                className="w-full h-12 pl-12 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:border-primary-500 transition-all"
                                placeholder="6XX XX XX XX"
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="relative">
                        <label className="text-xs font-bold text-neutral-400 uppercase ml-1">Mot de passe</label>
                        <div className="relative mt-1">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                            <input
                                name="password"
                                type="password"
                                required
                                className="w-full h-12 pl-12 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:border-primary-500 transition-all"
                                placeholder="••••••••"
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-sm font-bold rounded-2xl text-white bg-primary-500 hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all shadow-lg shadow-primary-100 disabled:opacity-50"
                    >
                        {loading ? "Création..." : (
                            <span className="flex items-center gap-2">
                                S'inscrire <ArrowRight size={18} />
                            </span>
                        )}
                    </button>

                    <div className="text-center mt-6">
                        <p className="text-sm text-neutral-500">
                            Déjà un compte ?{' '}
                            <Link to="/login" className="font-bold text-primary-600 hover:text-primary-500 underline underline-offset-4">
                                Se connecter
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
