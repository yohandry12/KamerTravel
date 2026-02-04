import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/auth/login', formData);
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            // Dispatch event to update App.jsx state instantly
            window.dispatchEvent(new Event('auth-update'));

            toast.success(`Bienvenue, ${response.data.user.firstName} !`);
            navigate('/');
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Identifiants invalides';
            setError(errorMessage);
            toast.error(errorMessage);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-neutral-100">
                <div>
                    <div className="mx-auto h-12 w-12 bg-primary-500 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-primary-100 italic cursor-pointer" onClick={() => navigate('/')}>K</div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-neutral-900 tracking-tight">
                        Connexion
                    </h2>
                    <p className="mt-2 text-center text-sm text-neutral-500 italic">
                        Accédez à vos tickets et réservations
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    {error && <div className="p-3 bg-red-50 text-red-500 text-sm rounded-lg text-center border border-red-100 animate-pulse">{error}</div>}
                    <div className="rounded-md shadow-sm space-y-4">
                        <div>
                            <label className="text-xs font-bold text-neutral-400 uppercase ml-1 block mb-1">Email</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-400">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="appearance-none block w-full pl-12 pr-4 py-3 border border-neutral-200 placeholder-neutral-400 text-neutral-900 rounded-xl focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-neutral-50 transition-all font-medium"
                                    placeholder="nom@exemple.com"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-neutral-400 uppercase ml-1 block mb-1">Mot de passe</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-400">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="appearance-none block w-full pl-12 pr-4 py-3 border border-neutral-200 placeholder-neutral-400 text-neutral-900 rounded-xl focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-neutral-50 transition-all font-medium"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-sm font-bold rounded-2xl text-white bg-primary-500 hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all shadow-lg shadow-primary-50 shadow-primary-100"
                        >
                            <span className="absolute left-0 inset-y-0 flex items-center pl-4">
                                <LogIn size={18} />
                            </span>
                            Se connecter
                        </button>
                    </div>
                </form>
                <div className="text-center mt-8">
                    <p className="text-sm text-neutral-500">
                        Pas encore de compte ?{' '}
                        <Link to="/register" className="font-bold text-primary-600 hover:text-primary-500 underline underline-offset-4">
                            S'inscrire gratuitement
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
