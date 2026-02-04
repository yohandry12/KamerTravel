import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchService } from '../services/api';
import { Bus, MapPin, Clock, Filter, ArrowRight, Wifi, Wind, Tv } from 'lucide-react';

const Offers = () => {
    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, vip, classic
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOffers = async () => {
            try {
                const response = await searchService.findSchedules({});
                setOffers(response.data);
            } catch (error) {
                console.error("Error fetching offers:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOffers();
    }, []);

    const filteredOffers = offers.filter(offer => {
        if (filter === 'all') return true;
        return offer.Bus.type === filter;
    });

    if (loading) return <div className="min-h-screen flex items-center justify-center text-neutral-500 font-medium">Chargement des meilleures offres...</div>;

    return (
        <div className="min-h-screen bg-neutral-50 py-12">
            <div className="max-w-7xl mx-auto px-4">
                <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-extrabold text-neutral-900 tracking-tight mb-2">Toutes les offres de voyage</h1>
                        <p className="text-neutral-500 text-lg">Découvrez les trajets disponibles à travers tout le pays.</p>
                    </div>

                    <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-neutral-200 w-fit">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filter === 'all' ? 'bg-primary-500 text-white shadow-lg shadow-primary-100' : 'text-neutral-500 hover:text-neutral-700'}`}
                        >
                            Tous
                        </button>
                        <button
                            onClick={() => setFilter('vip')}
                            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filter === 'vip' ? 'bg-primary-500 text-white shadow-lg shadow-primary-100' : 'text-neutral-500 hover:text-neutral-700'}`}
                        >
                            VIP
                        </button>
                        <button
                            onClick={() => setFilter('classic')}
                            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filter === 'classic' ? 'bg-primary-500 text-white shadow-lg shadow-primary-100' : 'text-neutral-500 hover:text-neutral-700'}`}
                        >
                            Classique
                        </button>
                    </div>
                </header>

                {filteredOffers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredOffers.map((offer) => (
                            <div key={offer.id} className="bg-white rounded-3xl shadow-sm border border-neutral-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                                <div className="p-6">
                                    {/* Agency Header */}
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600 font-bold">
                                                {offer.Agency?.name?.charAt(0) || 'K'}
                                            </div>
                                            <div>
                                                <div className="font-bold text-neutral-900">{offer.Agency?.name || 'Agence Inconnue'}</div>
                                                <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">{offer.Bus?.type || 'Class'} Class</div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-black text-primary-600">
                                                {offer.Bus.type === 'vip' ? offer.priceVip : offer.priceClassic}
                                                <span className="text-xs ml-1">F</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Route Info */}
                                    <div className="space-y-4 mb-8">
                                        <div className="flex items-start gap-4">
                                            <div className="flex flex-col items-center gap-1 mt-1">
                                                <div className="w-2.5 h-2.5 rounded-full border-2 border-primary-500 bg-white"></div>
                                                <div className="w-0.5 h-8 bg-neutral-100"></div>
                                                <MapPin className="text-secondary-500" size={14} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="text-sm font-bold text-neutral-900">{offer.Route.origin}</div>
                                                <div className="text-xs text-neutral-400 mb-4">{new Date(offer.departureTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                                                <div className="text-sm font-bold text-neutral-900">{offer.Route.destination}</div>
                                                <div className="text-xs text-neutral-400 mb-4">{new Date(offer.arrivalTimeEst).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Features */}
                                    <div className="flex items-center gap-4 mb-8 pb-6 border-b border-neutral-50">
                                        {offer.Bus?.features?.wifi && <div className="group/feat flex items-center gap-1.5 text-neutral-400 hover:text-primary-500 transition-colors"><Wifi size={14} /> <span className="text-[10px] font-bold uppercase">Wifi</span></div>}
                                        {offer.Bus?.features?.ac && <div className="group/feat flex items-center gap-1.5 text-neutral-400 hover:text-primary-500 transition-colors"><Wind size={14} /> <span className="text-[10px] font-bold uppercase">Clim</span></div>}
                                        {offer.Bus?.features?.tv && <div className="group/feat flex items-center gap-1.5 text-neutral-400 hover:text-primary-500 transition-colors"><Tv size={14} /> <span className="text-[10px] font-bold uppercase">TV</span></div>}
                                    </div>

                                    {/* Actions */}
                                    <button
                                        onClick={() => navigate(`/book/${offer.id}`)}
                                        className="w-full bg-neutral-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 group-hover:bg-primary-600 transition-all duration-300 shadow-lg shadow-neutral-100"
                                    >
                                        Réserver ma place <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-neutral-200">
                        <div className="w-20 h-20 bg-neutral-50 text-neutral-300 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Bus size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">Aucune offre disponible</h3>
                        <p className="text-neutral-500">Revenez plus tard pour voir les nouveaux départs.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Offers;
