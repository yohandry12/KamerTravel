import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Luggage, CreditCard, ChevronLeft, ArrowRight, CheckCircle2, Trash2, ShieldCheck, Star } from 'lucide-react';
import api from '../services/api';

const Booking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [schedule, setSchedule] = useState(null);
    const [loading, setLoading] = useState(true);
    const [travelClass, setTravelClass] = useState('classic'); // 'classic' or 'vip'
    const [user, setUser] = useState(null);
    const [passengers, setPassengers] = useState([{ fullName: '' }]);
    const [bookingSuccess, setBookingSuccess] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('agency'); // 'agency' or 'mobile_money'

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        const fetchSchedule = async () => {
            try {
                const response = await api.get('/search');
                const item = response.data.find(s => s.id === parseInt(id));
                setSchedule(item);
                // Default to VIP if it's a VIP bus and has a price, else classic
                if (item?.Bus?.type === 'vip' && item?.priceVip) {
                    setTravelClass('vip');
                }
            } catch (error) {
                console.error("Error fetching schedule:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSchedule();
    }, [id]);

    const handleAddPassenger = () => {
        setPassengers([...passengers, { fullName: '' }]);
    };

    const handleRemovePassenger = (index) => {
        if (passengers.length > 1) {
            setPassengers(passengers.filter((_, i) => i !== index));
        }
    };

    const handlePassengerChange = (index, value) => {
        const updated = [...passengers];
        updated[index] = { ...updated[index], fullName: value };
        setPassengers(updated);
    };

    const handleSetPassengerCount = (count) => {
        const newCount = Math.max(1, parseInt(count) || 1);
        const newPassengers = Array.from({ length: newCount }, (_, i) =>
            passengers[i] ? { ...passengers[i] } : { fullName: '' }
        );
        setPassengers(newPassengers);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user) {
            alert("Veuillez vous connecter pour réserver.");
            navigate('/login');
            return;
        }

        if (user.role !== 'traveler') {
            alert("Seuls les comptes Voyageur peuvent effectuer des réservations.");
            return;
        }

        try {
            const response = await api.post('/bookings', {
                scheduleId: parseInt(id),
                passengers: passengers,
                travelClass: travelClass, // Send selected class to backend
                paymentMethod: paymentMethod
            });
            setBookingSuccess(response.data);
        } catch (error) {
            alert(error.response?.data?.message || "Erreur lors de la réservation.");
            console.error("Booking error:", error);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-neutral-50">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-neutral-500 font-medium tracking-wide">Préparation de votre voyage...</p>
            </div>
        </div>
    );

    if (!schedule) return (
        <div className="min-h-screen flex items-center justify-center bg-neutral-50">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-neutral-900 mb-2">Oups !</h2>
                <p className="text-neutral-500 mb-6">Ce trajet semble ne plus être disponible.</p>
                <button onClick={() => navigate('/')} className="px-6 py-3 bg-primary-500 text-white font-bold rounded-2xl shadow-lg border-2 border-primary-400 hover:scale-105 transition-all">Retour à l'accueil</button>
            </div>
        </div>
    );

    const currentPrice = travelClass === 'vip' ? schedule.priceVip : schedule.priceClassic;
    const totalPrice = currentPrice * passengers.length;

    if (bookingSuccess) {
        return (
            <div className="max-w-xl mx-auto py-20 px-4 text-center">
                <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                    <CheckCircle2 size={56} />
                </div>
                <h2 className="text-4xl font-black text-neutral-900 mb-4 italic tracking-tight">C'est validé !</h2>
                <p className="text-neutral-500 text-lg mb-8 leading-relaxed">
                    Votre place en classe <span className="font-bold text-primary-600 uppercase">{travelClass}</span> chez <strong>{schedule.Agency?.name}</strong> est réservée.
                </p>

                <div className="bg-white p-8 rounded-[32px] mb-8 border border-neutral-100 shadow-2xl shadow-neutral-200/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full -mr-16 -mt-16"></div>
                    <div className="text-xs text-neutral-400 uppercase font-black tracking-widest mb-3">Code de réservation</div>
                    <div className="text-4xl font-mono font-black text-primary-600 mb-4">{bookingSuccess.qrToken?.slice(0, 8).toUpperCase()}</div>
                    <div className="pt-6 border-t border-neutral-50 flex justify-between items-center text-sm">
                        <span className="text-neutral-400">
                            {bookingSuccess.paymentMethod === 'mobile_money' ? 'Payé via Mobile Money :' : 'À régler à l\'agence :'}
                        </span>
                        <span className={`text-xl font-black ${bookingSuccess.paymentMethod === 'mobile_money' ? 'text-green-600' : 'text-neutral-900'}`}>
                            {totalPrice.toLocaleString()} FCFA
                        </span>
                    </div>
                </div>

                <button
                    onClick={() => navigate('/')}
                    className="w-full h-16 bg-neutral-900 text-white font-black rounded-2xl shadow-xl hover:bg-primary-600 transition-all active:scale-95"
                >
                    Retour à l'accueil
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-50 py-10">
            <div className="max-w-6xl mx-auto px-4">
                <button onClick={() => navigate(-1)} className="group flex items-center gap-2 text-neutral-400 hover:text-neutral-900 mb-8 transition-all font-bold">
                    <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Retour aux résultats
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Left Column: Form */}
                    <div className="lg:col-span-8 space-y-8">
                        <div>
                            <h2 className="text-4xl font-black text-neutral-900 tracking-tight italic mb-2">Finalisez votre voyage</h2>
                            <p className="text-neutral-500 font-medium">Quelques détails et vous êtes prêt à partir.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Class Selection */}
                            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-neutral-100">
                                <h3 className="text-xl font-black mb-6 flex items-center gap-3 italic">
                                    <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                                        <Star className="text-primary-600" size={20} />
                                    </div>
                                    Choisissez votre confort
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div
                                        onClick={() => setTravelClass('classic')}
                                        className={`p-6 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden ${travelClass === 'classic' ? 'border-primary-500 bg-primary-50/30' : 'border-neutral-100 bg-white hover:border-neutral-200'}`}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="font-black text-lg">Classique</span>
                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${travelClass === 'classic' ? 'border-primary-500 bg-primary-500' : 'border-neutral-200'}`}>
                                                {travelClass === 'classic' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                            </div>
                                        </div>
                                        <div className="text-2xl font-black text-neutral-900 mb-1">{schedule.priceClassic.toLocaleString()} <span className="text-sm">FCFA</span></div>
                                        <div className="text-xs text-neutral-400 font-bold uppercase tracking-widest">Siège standard</div>
                                    </div>

                                    {schedule.priceVip && (
                                        <div
                                            onClick={() => setTravelClass('vip')}
                                            className={`p-6 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden ${travelClass === 'vip' ? 'border-secondary-500 bg-secondary-50/30' : 'border-neutral-100 bg-white hover:border-neutral-200'}`}
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-black text-lg">Premium VIP</span>
                                                    <span className="text-[10px] bg-secondary-500 text-neutral-900 px-2 py-0.5 rounded-full font-black uppercase tracking-tighter">Recommended</span>
                                                </div>
                                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${travelClass === 'vip' ? 'border-secondary-500 bg-secondary-500' : 'border-neutral-200'}`}>
                                                    {travelClass === 'vip' && <div className="w-2 h-2 bg-neutral-900 rounded-full"></div>}
                                                </div>
                                            </div>
                                            <div className="text-2xl font-black text-neutral-900 mb-1">{schedule.priceVip.toLocaleString()} <span className="text-sm">FCFA</span></div>
                                            <div className="text-xs text-neutral-400 font-bold uppercase tracking-widest">Confort maximum + boisson</div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Passenger Details */}
                            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-neutral-100">
                                <h3 className="text-xl font-black mb-6 flex items-center gap-3 italic">
                                    <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                                        <User className="text-primary-600" size={20} />
                                    </div>
                                    Configuration du voyage
                                </h3>

                                <div className="mb-8">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2 block">Nombre de places</label>
                                    <div className="flex flex-wrap gap-2">
                                        {[1, 2, 3, 4, 5].map((num) => (
                                            <button
                                                key={num}
                                                type="button"
                                                onClick={() => handleSetPassengerCount(num)}
                                                className={`w-12 h-12 rounded-xl font-black text-sm transition-all ${passengers.length === num ? 'bg-primary-500 text-white shadow-lg shadow-primary-200' : 'bg-neutral-50 text-neutral-400 hover:bg-neutral-100'}`}
                                            >
                                                {num}
                                            </button>
                                        ))}
                                        <div className="h-12 w-px bg-neutral-100 mx-1"></div>
                                        <input
                                            type="number"
                                            min="1"
                                            max="20"
                                            value={passengers.length}
                                            onChange={(e) => handleSetPassengerCount(e.target.value)}
                                            className="w-16 h-12 px-3 bg-neutral-50 border border-neutral-100 rounded-xl focus:bg-white focus:border-primary-500 outline-none font-black text-center text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {passengers.map((p, index) => (
                                        <div key={index} className="group flex items-center gap-4 animate-in slide-in-from-left-4 duration-300" style={{ animationDelay: `${index * 50}ms` }}>
                                            <div className="flex-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2 block">Passager {index + 1}</label>
                                                <input
                                                    type="text"
                                                    placeholder="Nom complet du passager"
                                                    value={p.fullName}
                                                    onChange={(e) => handlePassengerChange(index, e.target.value)}
                                                    className="w-full h-14 px-6 bg-neutral-50 border border-neutral-100 rounded-2xl focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 outline-none font-bold transition-all"
                                                    required
                                                />
                                            </div>
                                            {passengers.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemovePassenger(index)}
                                                    className="mt-6 p-3 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                    title="Supprimer ce passager"
                                                >
                                                    <Trash2 size={20} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleAddPassenger}
                                    className="mt-6 flex items-center gap-2 text-primary-600 font-black hover:bg-primary-50 px-5 py-2.5 rounded-xl transition-all active:scale-95 text-sm"
                                >
                                    + Ajouter un autre passager
                                </button>
                            </div>

                            {/* Payment Info */}
                            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-neutral-100">
                                <h3 className="text-xl font-black mb-6 flex items-center gap-3 italic">
                                    <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
                                        <CreditCard className="text-primary-600" size={20} />
                                    </div>
                                    Mode de paiement
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div
                                        onClick={() => setPaymentMethod('agency')}
                                        className={`p-6 border-2 rounded-[28px] cursor-pointer transition-all flex flex-col gap-4 ${paymentMethod === 'agency' ? 'border-primary-500 bg-primary-50/50' : 'border-neutral-100 bg-white hover:border-neutral-200'}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${paymentMethod === 'agency' ? 'bg-primary-500 text-white' : 'bg-neutral-100 text-neutral-400'}`}>
                                                <ShieldCheck size={24} />
                                            </div>
                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'agency' ? 'border-primary-500 bg-primary-500' : 'border-neutral-200'}`}>
                                                {paymentMethod === 'agency' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="font-black text-neutral-900 tracking-tight">Paiement à l'agence</div>
                                            <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest mt-1">Zéro frais en ligne</div>
                                        </div>
                                    </div>

                                    <div
                                        onClick={() => setPaymentMethod('mobile_money')}
                                        className={`p-6 border-2 rounded-[28px] cursor-pointer transition-all flex flex-col gap-4 ${paymentMethod === 'mobile_money' ? 'border-secondary-500 bg-secondary-50/50' : 'border-neutral-100 bg-white hover:border-neutral-200'}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${paymentMethod === 'mobile_money' ? 'bg-secondary-500 text-neutral-900' : 'bg-neutral-100 text-neutral-400'}`}>
                                                <div className="font-black text-xs">OM/MTN</div>
                                            </div>
                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'mobile_money' ? 'border-secondary-500 bg-secondary-500' : 'border-neutral-200'}`}>
                                                {paymentMethod === 'mobile_money' && <div className="w-2 h-2 bg-neutral-900 rounded-full"></div>}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="font-black text-neutral-900 tracking-tight">Orange/MTN Money</div>
                                            <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest mt-1">Validation instantanée</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={user && user.role !== 'traveler'}
                                className={`group relative w-full h-20 font-black rounded-[32px] text-2xl transition-all duration-500 overflow-hidden shadow-[0_20px_50px_-15px_rgba(5,150,105,0.4)] ${user && user.role !== 'traveler'
                                    ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed shadow-none'
                                    : 'bg-gradient-to-br from-primary-600 to-primary-800 text-white hover:shadow-[0_30px_60px_-15px_rgba(5,150,105,0.6)] hover:-translate-y-1.5 active:scale-[0.98]'
                                    }`}
                            >
                                <div className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full ${user?.role === 'traveler' && 'group-hover:animate-shimmer'}`}></div>
                                <span className="relative flex items-center justify-center gap-3">
                                    {user && user.role !== 'traveler' ? 'Réservé aux Voyageurs' : 'Réserver mon voyage'}
                                    {(!user || user.role === 'traveler') && <ArrowRight size={28} className="group-hover:translate-x-2 transition-transform duration-500" />}
                                </span>
                            </button>
                        </form>
                    </div>

                    {/* Right Column: Trip Summary */}
                    <div className="lg:col-span-4">
                        <div className="bg-white rounded-[40px] shadow-2xl shadow-neutral-200/50 border border-neutral-100 sticky top-24 overflow-hidden">
                            <div className="bg-neutral-900 p-8 text-white">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-black text-2xl tracking-tighter italic">{schedule.Agency?.name}</span>
                                    <div className="flex flex-col items-end gap-1">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${travelClass === 'vip' ? 'bg-secondary-500 text-neutral-900' : 'bg-white/10 text-white'}`}>
                                            {travelClass}
                                        </span>
                                        {schedule.Bus?.plateNumber && (
                                            <span className="text-[10px] font-bold text-white/40 tracking-widest uppercase">
                                                {schedule.Bus.plateNumber}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <p className="text-white/50 text-xs font-bold uppercase tracking-widest">Travel Summary</p>
                            </div>

                            <div className="p-8">
                                <div className="flex items-center gap-4 mb-10 bg-neutral-50 p-6 rounded-[32px] relative">
                                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white border border-neutral-100 rounded-full flex items-center justify-center">
                                        <ArrowRight size={14} className="text-neutral-300" />
                                    </div>
                                    <div className="flex-1 text-center">
                                        <div className="text-xs text-neutral-400 font-bold uppercase tracking-widest mb-1">Départ</div>
                                        <div className="font-black text-neutral-900">{schedule.Route?.origin}</div>
                                        <div className="text-xl font-black text-primary-600 mt-1">{new Date(schedule.departureTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                                    </div>
                                    <div className="flex-1 text-center">
                                        <div className="text-xs text-neutral-400 font-bold uppercase tracking-widest mb-1">Arrivée</div>
                                        <div className="font-black text-neutral-900">{schedule.Route?.destination}</div>
                                        <div className="text-xl font-black text-neutral-400 mt-1">
                                            {schedule.arrivalTimeEst ? new Date(schedule.arrivalTimeEst).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6">
                                    <div className="flex justify-between items-center text-neutral-500 font-bold text-sm">
                                        <span>Billet ({travelClass}) x {passengers.length}</span>
                                        <span>{totalPrice.toLocaleString()} FCFA</span>
                                    </div>
                                    <div className="flex justify-between items-end pt-8 border-t border-neutral-50">
                                        <div className="text-xs text-neutral-400 font-black uppercase tracking-widest">Net à payer</div>
                                        <div className="text-4xl font-black text-neutral-900 tracking-tighter leading-none">
                                            {totalPrice.toLocaleString()}
                                            <span className="text-sm ml-1">FCFA</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="px-8 py-5 bg-amber-50 text-amber-600 text-[10px] font-black uppercase tracking-widest text-center">
                                ★ No booking fees applied
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Booking;
