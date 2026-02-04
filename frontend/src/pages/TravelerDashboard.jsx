import { useState, useEffect } from "react";
import { bookingService, uploadService, getImageUrl } from '../services/api';
import { Ticket, Calendar, MapPin, Clock, CheckCircle, AlertCircle, CreditCard, User as UserIcon, ArrowRight, ShieldCheck, XCircle, TrendingUp, Trophy } from 'lucide-react';
import ImageUpload from '../components/ImageUpload';
import TicketModal from '../components/TicketModal';

const TravelerDashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('upcoming');
    const [selectedBooking, setSelectedBooking] = useState(null);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const response = await bookingService.getTravelerBookings();
                setBookings(response.data);
            } catch (error) {
                console.error("Error fetching bookings:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    const handleUploadSuccess = (newUrl) => {
        const updatedUser = { ...user, avatarUrl: newUrl };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        window.dispatchEvent(new Event('auth-update')); // Trigger update in current window
        window.dispatchEvent(new Event('storage')); // Trigger update in other tabs
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'paid': return 'bg-green-100 text-green-700 border-green-200';
            case 'confirmed': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'pending': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-neutral-100 text-neutral-700 border-neutral-200';
        }
    };

    const now = new Date();
    const upcomingBookings = bookings.filter(b => new Date(b.Schedule?.departureTime) > now);
    const historyBookings = bookings.filter(b => b.status !== 'cancelled' && new Date(b.Schedule?.departureTime) <= now);
    const displayedBookings = activeTab === 'upcoming' ? upcomingBookings : historyBookings;

    // Stats calculations
    const nextTrip = upcomingBookings
        .filter(b => b.status !== 'cancelled')
        .sort((a, b) => new Date(a.Schedule?.departureTime) - new Date(b.Schedule?.departureTime))[0];

    const completedTripsCount = historyBookings.length;

    const totalSpent = bookings
        .filter(b => b.status === 'paid')
        .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

    return (
        <div className="min-h-screen bg-neutral-50 py-10">
            <div className="max-w-5xl mx-auto px-4">
                <header className="mb-10 flex flex-col md:flex-row items-center gap-8 bg-white p-8 rounded-[32px] shadow-sm border border-neutral-200">
                    <ImageUpload
                        initialImage={user?.avatarUrl}
                        uploadFn={uploadService.uploadProfile}
                        onUploadSuccess={handleUploadSuccess}
                        label="Avatar Voyageur"
                    />
                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-3xl font-black text-neutral-900 italic tracking-tight">Bienvenue, {user?.firstName} 👋</h1>
                        <p className="text-neutral-500 font-medium">Gérez vos réservations et vos tickets de voyage.</p>
                        <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
                            <div className="bg-primary-50 px-4 py-2 rounded-xl text-primary-600 font-bold text-sm border border-primary-100 uppercase tracking-widest">
                                {user?.role}
                            </div>
                            <div className="bg-neutral-50 px-4 py-2 rounded-xl text-neutral-400 font-bold text-sm border border-neutral-100 uppercase tracking-widest">
                                {user?.email}
                            </div>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 gap-6 mt-8">
                    {/* Tabs Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-2 border-b border-neutral-200">
                        <div className="flex gap-8">
                            <button
                                onClick={() => setActiveTab('upcoming')}
                                className={`pb-4 text-sm font-bold uppercase tracking-widest transition-all relative ${activeTab === 'upcoming' ? 'text-primary-600' : 'text-neutral-400 hover:text-neutral-600'}`}
                            >
                                Mes Voyages ({upcomingBookings.length})
                                {activeTab === 'upcoming' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 rounded-full" />}
                            </button>
                            <button
                                onClick={() => setActiveTab('history')}
                                className={`pb-4 text-sm font-bold uppercase tracking-widest transition-all relative ${activeTab === 'history' ? 'text-primary-600' : 'text-neutral-400 hover:text-neutral-600'}`}
                            >
                                Historique ({historyBookings.length})
                                {activeTab === 'history' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 rounded-full" />}
                            </button>
                            <button
                                onClick={() => setActiveTab('payments')}
                                className={`pb-4 text-sm font-bold uppercase tracking-widest transition-all relative ${activeTab === 'payments' ? 'text-primary-600' : 'text-neutral-400 hover:text-neutral-600'}`}
                            >
                                Paiements
                                {activeTab === 'payments' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 rounded-full" />}
                            </button>
                        </div>
                    </div>

                    {/* Dashboard Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                        {/* Prochain Départ */}
                        <div className="bg-white p-6 rounded-[32px] border border-neutral-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-125 transition-transform duration-500 text-neutral-900">
                                <Calendar size={120} />
                            </div>
                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div className="bg-primary-50 text-primary-600 p-3 rounded-2xl w-fit mb-4 group-hover:bg-primary-600 group-hover:text-white transition-colors duration-300">
                                    <Clock size={24} />
                                </div>
                                <div>
                                    <div className="text-[10px] text-neutral-400 font-black uppercase tracking-[0.2em] mb-1">Prochain Départ</div>
                                    <div className="text-xl font-black text-neutral-900 leading-tight">
                                        {nextTrip ? (
                                            <>
                                                {nextTrip.Schedule?.Route?.origin} → {nextTrip.Schedule?.Route?.destination}
                                                <div className="text-xs font-bold text-primary-600 mt-1">
                                                    {new Date(nextTrip.Schedule?.departureTime).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long' })} à {new Date(nextTrip.Schedule?.departureTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </>
                                        ) : "Aucun voyage prévu"}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Voyages Effectués */}
                        <div className="bg-white p-6 rounded-[32px] border border-neutral-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-125 transition-transform duration-500 text-neutral-900">
                                <TrendingUp size={120} />
                            </div>
                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div className="bg-green-50 text-green-600 p-3 rounded-2xl w-fit mb-4 group-hover:bg-green-600 group-hover:text-white transition-colors duration-300">
                                    <Trophy size={24} />
                                </div>
                                <div>
                                    <div className="text-[10px] text-neutral-400 font-black uppercase tracking-[0.2em] mb-1">Voyages Effectués</div>
                                    <div className="flex items-baseline gap-2">
                                        <div className="text-4xl font-black text-neutral-900 leading-none">{completedTripsCount}</div>
                                        <div className="text-sm font-bold text-neutral-400 uppercase tracking-widest">Trajets</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Total Dépensé / Fidélité */}
                        <div className="bg-neutral-900 p-6 rounded-[32px] shadow-xl hover:shadow-2xl transition-all group overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-8 opacity-[0.05] group-hover:scale-125 transition-transform duration-500 text-white">
                                <ShieldCheck size={120} />
                            </div>
                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div className="bg-white/10 text-white p-3 rounded-2xl w-fit mb-4 backdrop-blur-md">
                                    <CreditCard size={24} />
                                </div>
                                <div>
                                    <div className="text-[10px] text-neutral-400 font-black uppercase tracking-[0.2em] mb-1">Dépenses Totales</div>
                                    <div className="text-2xl font-black text-white leading-tight">
                                        {totalSpent.toLocaleString()} <span className="text-xs font-bold opacity-60">FCFA</span>
                                    </div>
                                    <div className="text-[8px] font-black text-primary-400 uppercase tracking-[0.1em] mt-1 border border-primary-400/30 px-2 py-0.5 rounded-full w-fit">
                                        Statut Fidélité : Premium
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-20">
                            <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                            <span className="text-neutral-400 font-medium tracking-widest uppercase text-xs">Chargement en cours...</span>
                        </div>
                    ) : activeTab === 'payments' ? (
                        <div className="space-y-4">
                            {bookings.length > 0 ? (
                                <div className="bg-white rounded-[32px] border border-neutral-200 overflow-hidden shadow-sm">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-neutral-50/50 border-b border-neutral-100">
                                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Date/Réf</th>
                                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Agence/Voyage</th>
                                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Mode</th>
                                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Montant</th>
                                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Statut</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-neutral-100">
                                                {bookings.map((booking) => (
                                                    <tr key={booking.id} className="hover:bg-neutral-50/50 transition-colors group cursor-pointer" onClick={() => setSelectedBooking(booking)}>
                                                        <td className="px-6 py-5">
                                                            <div className="font-bold text-neutral-900 text-sm">
                                                                {new Date(booking.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                                                            </div>
                                                            <div className="text-[10px] font-mono text-neutral-400 uppercase">#{booking.qrCodeToken?.slice(0, 8)}</div>
                                                        </td>
                                                        <td className="px-6 py-5">
                                                            <div className="font-bold text-neutral-800 text-sm">{booking.Schedule?.Agency?.name}</div>
                                                            <div className="text-xs text-neutral-400">{booking.Schedule?.Route?.origin} → {booking.Schedule?.Route?.destination}</div>
                                                        </td>
                                                        <td className="px-6 py-5">
                                                            <span className="flex items-center gap-2 text-xs font-bold text-neutral-600 bg-neutral-100 px-3 py-1 rounded-lg w-fit">
                                                                {booking.paymentMethod === 'mobile_money' ? '📱 Mobile' : '🏢 Agence'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-5">
                                                            <div className="font-black text-neutral-900">{(booking.totalPrice || 0).toLocaleString()} <span className="text-[10px]">F</span></div>
                                                        </td>
                                                        <td className="px-6 py-5">
                                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-tight border ${getStatusColor(booking.status)}`}>
                                                                {booking.status === 'paid' ? <CheckCircle size={12} /> :
                                                                    booking.status === 'cancelled' ? <XCircle size={12} /> : <Clock size={12} />}
                                                                {booking.status === 'paid' ? 'Payé' :
                                                                    booking.status === 'confirmed' ? 'En attente' :
                                                                        booking.status === 'cancelled' ? 'Annulé' :
                                                                            'Inconnu'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-neutral-200">
                                    <div className="w-16 h-16 bg-neutral-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-neutral-300">
                                        <CreditCard size={32} />
                                    </div>
                                    <p className="text-neutral-500 font-medium">Aucune transaction trouvée.</p>
                                </div>
                            )}
                        </div>
                    ) : displayedBookings.length > 0 ? (
                        displayedBookings.map((booking) => (
                            <div
                                key={booking.id}
                                onClick={() => setSelectedBooking(booking)}
                                className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group"
                            >
                                <div className="p-6">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 bg-neutral-100 rounded-2xl flex items-center justify-center text-neutral-400 font-bold border border-neutral-200 overflow-hidden shadow-inner">
                                                {booking.Schedule?.Agency?.logoUrl ? (
                                                    <img src={getImageUrl(booking.Schedule.Agency.logoUrl)} alt="Logo" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-xl">{booking.Schedule?.Agency?.name?.charAt(0) || '?'}</span>
                                                )}
                                            </div>
                                            <div>
                                                <div className="font-black text-xl text-neutral-900 italic">{booking.Schedule?.Agency?.name || 'Agence inconnue'}</div>
                                                <div className="text-[10px] text-neutral-400 font-black uppercase tracking-widest bg-neutral-50 px-2 py-0.5 rounded border border-neutral-100 inline-block">Bus {booking.Schedule?.Bus?.type?.toUpperCase() || '-'} • Siège {booking.passengerCount}</div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(booking.status)}`}>
                                                {booking.status === 'paid' ? '✓ Payé' :
                                                    booking.status === 'confirmed' ? '⌛ À payer à l\'agence' :
                                                        booking.status === 'cancelled' ? '✕ Annulé' :
                                                            booking.status === 'pending' ? '⌛ Paiement en attente' :
                                                                'Statut inconnu'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 bg-neutral-50 rounded-2xl mb-6 border border-neutral-100">
                                        <div className="flex items-start gap-3">
                                            <div className="bg-white p-2 rounded-lg shadow-sm text-neutral-400 border border-neutral-100">
                                                <MapPin size={18} />
                                            </div>
                                            <div>
                                                <div className="text-[10px] text-neutral-400 font-black uppercase tracking-widest mb-0.5">Trajet</div>
                                                <div className="font-bold text-neutral-800">{booking.Schedule?.Route?.origin || 'N/A'} → {booking.Schedule?.Route?.destination || 'N/A'}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="bg-white p-2 rounded-lg shadow-sm text-neutral-400 border border-neutral-100">
                                                <Calendar size={18} />
                                            </div>
                                            <div>
                                                <div className="text-[10px] text-neutral-400 font-black uppercase tracking-widest mb-0.5">Départ</div>
                                                <div className="font-bold text-neutral-800">
                                                    {booking.Schedule?.departureTime
                                                        ? new Date(booking.Schedule.departureTime).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
                                                        : 'Date inconnue'}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <div className="bg-white p-2 rounded-lg shadow-sm text-neutral-400 border border-neutral-100">
                                                <Clock size={18} />
                                            </div>
                                            <div>
                                                <div className="text-[10px] text-neutral-400 font-black uppercase tracking-widest mb-0.5">Heure</div>
                                                <div className="font-bold text-neutral-800 tracking-tight">
                                                    {booking.Schedule?.departureTime
                                                        ? new Date(booking.Schedule.departureTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
                                                        : '--:--'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-neutral-100 pt-6">
                                        <div className="flex flex-col gap-2 flex-1">
                                            <div className="text-xs text-neutral-400 font-bold uppercase tracking-widest">
                                                Référence: <span className="font-mono text-neutral-900 bg-neutral-100 px-2 py-1 rounded ml-1">{booking.qrCodeToken?.slice(0, 8).toUpperCase() || 'N/A'}</span>
                                            </div>
                                            {booking.status === 'confirmed' && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (window.confirm("Voulez-vous vraiment annuler cette réservation ? Cette action est irréversible.")) {
                                                            bookingService.cancelBooking(booking.id)
                                                                .then(() => {
                                                                    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: 'cancelled' } : b));
                                                                })
                                                                .catch(err => {
                                                                    alert(err.response?.data?.message || "Erreur lors de l'annulation.");
                                                                });
                                                        }
                                                    }}
                                                    className="w-fit text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-red-600 transition-colors flex items-center gap-1 mt-1 group-hover:bg-red-50 px-2 py-1 rounded"
                                                >
                                                    <XCircle size={12} /> Annuler ma réservation
                                                </button>
                                            )}
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-neutral-400 font-black uppercase tracking-widest mb-1">Montant total</div>
                                            <div className="text-2xl font-black text-primary-600 transition-all hover:scale-105 active:scale-95 cursor-default">{(booking.totalPrice || 0).toLocaleString()} <span className="text-xs font-bold font-sans">FCFA</span></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="bg-white p-20 rounded-[40px] border-2 border-dashed border-neutral-200 text-center shadow-inner">
                            <div className="w-20 h-20 bg-neutral-50 text-neutral-200 rounded-3xl flex items-center justify-center mx-auto mb-6 rotate-12 group hover:rotate-0 transition-transform duration-500">
                                <AlertCircle size={40} />
                            </div>
                            <h3 className="text-2xl font-black text-neutral-900 mb-2 italic">
                                {activeTab === 'upcoming' ? 'Aucune réservation prévue 🚌' : 'Historique vide 📖'}
                            </h3>
                            <p className="text-neutral-500 mb-8 max-w-sm mx-auto font-medium leading-relaxed">
                                {activeTab === 'upcoming'
                                    ? "Il est temps de planifier votre prochain voyage avec les meilleures agences du Cameroun."
                                    : "Vous n'avez pas encore effectué de voyage avec KamerTravel."}
                            </p>
                            {activeTab === 'upcoming' && (
                                <button className="bg-primary-500 text-white px-10 py-4 rounded-2xl font-black hover:bg-primary-600 transition-all shadow-xl shadow-primary-50 active:scale-95">
                                    Rechercher un bus maintenant
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {selectedBooking && (
                    <TicketModal
                        booking={selectedBooking}
                        onClose={() => setSelectedBooking(null)}
                    />
                )}
            </div>
        </div>
    );
};

export default TravelerDashboard;
