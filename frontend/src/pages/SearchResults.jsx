import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Coffee, Tv, Wifi, Wind, ChevronRight, Filter } from 'lucide-react';
import api, { getImageUrl } from '../services/api';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSchedules = async () => {
            try {
                setLoading(true);
                const response = await api.get('/search', { params: Object.fromEntries(searchParams) });
                setSchedules(response.data);
            } catch (error) {
                console.error("Error fetching schedules:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSchedules();
    }, [searchParams]);

    return (
        <div className="min-h-screen bg-neutral-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                {/* Header Results */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-neutral-900">
                            {searchParams.get('from')} → {searchParams.get('to')}
                        </h2>
                        <p className="text-neutral-500">{new Date(searchParams.get('date')).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 border border-neutral-200 rounded-lg bg-white text-sm font-medium hover:bg-neutral-50 transition-colors">
                        <Filter size={16} /> Filtrer
                    </button>
                </div>

                {/* Results List */}
                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center py-20">Chargement des meilleures offres...</div>
                    ) : schedules.length > 0 ? (
                        schedules.map((schedule) => (
                            <div key={schedule.id} className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden hover:shadow-md transition-shadow">
                                <div className="p-6">
                                    {/* Agency Header */}
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center overflow-hidden">
                                                {schedule.Agency.logoUrl ? (
                                                    <img src={getImageUrl(schedule.Agency.logoUrl)} alt={schedule.Agency.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="font-bold text-neutral-400">{schedule.Agency.name.charAt(0)}</span>
                                                )}
                                            </div>
                                            <span className="font-semibold text-lg">{schedule.Agency.name}</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm text-neutral-400 mb-1">À partir de</div>
                                            <div className="text-2xl font-bold text-primary-500">{schedule.priceClassic.toLocaleString()} FCFA</div>
                                        </div>
                                    </div>

                                    {/* Trip Details */}
                                    <div className="flex items-center justify-between gap-4 py-4 border-t border-b border-neutral-50 mb-6">
                                        <div className="text-center">
                                            <div className="text-xl font-bold">{new Date(schedule.departureTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                                            <div className="text-sm text-neutral-400">{schedule.Route.origin}</div>
                                        </div>

                                        <div className="flex-1 flex flex-col items-center">
                                            <div className="text-xs text-neutral-300 font-medium mb-1">{schedule.Route.estimatedDuration || '06 h'}</div>
                                            <div className="relative w-full h-px bg-neutral-200">
                                                <div className="absolute top-1/2 left-0 -translate-y-1/2 w-2 h-2 bg-neutral-200 rounded-full"></div>
                                                <div className="absolute top-1/2 right-0 -translate-y-1/2 w-2 h-2 bg-primary-500 rounded-full"></div>
                                            </div>
                                        </div>

                                        <div className="text-center">
                                            <div className="text-xl font-bold">{new Date(schedule.arrivalTimeEst).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                                            <div className="text-sm text-neutral-400">{schedule.Route.destination}</div>
                                        </div>
                                    </div>

                                    {/* Footer Card */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-4">
                                            {schedule.Bus.type === 'vip' && (
                                                <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold uppercase tracking-wider">
                                                    VIP
                                                </span>
                                            )}
                                            <div className="flex items-center gap-3 text-neutral-400">
                                                <Wifi size={16} title="Wifi" />
                                                <Wind size={16} title="Clim" />
                                                <Tv size={16} title="TV" />
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => navigate(`/book/${schedule.id}`)}
                                            className="flex items-center gap-2 bg-primary-500 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-primary-600 transition-colors"
                                        >
                                            Réserver <ChevronRight size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-neutral-200">
                            <p className="text-neutral-500">Aucun voyage trouvé pour cette date.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SearchResults;
