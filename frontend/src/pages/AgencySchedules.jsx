import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { publicService, getImageUrl } from '../services/api';
import { Calendar, Clock, MapPin, Bus, Loader2, ArrowLeft, Building2, ChevronRight } from 'lucide-react';

const AgencySchedules = () => {
    const { id } = useParams();
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [agency, setAgency] = useState(null);

    useEffect(() => {
        const fetchSchedules = async () => {
            try {
                const response = await publicService.getAgencySchedules(id);
                setSchedules(response.data);
                if (response.data.length > 0) {
                    setAgency(response.data[0].Agency);
                }
            } catch (error) {
                console.error("Error fetching agency schedules:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSchedules();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
                <Loader2 className="text-primary-500 animate-spin" size={48} />
                <p className="text-neutral-400 font-bold uppercase tracking-widest text-xs">Récupération des voyages...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-50/50 py-12 px-4">
            <div className="max-w-5xl mx-auto">
                {/* Breadcrumbs / Back */}
                <Link to="/agencies" className="inline-flex items-center gap-2 text-neutral-400 hover:text-primary-600 font-bold uppercase tracking-widest text-[10px] mb-8 transition-colors group">
                    <div className="p-2 bg-white rounded-xl shadow-sm border border-neutral-100 group-hover:bg-primary-50 group-hover:border-primary-100">
                        <ArrowLeft size={16} />
                    </div>
                    Retour aux agences
                </Link>

                <header className="bg-white rounded-[40px] p-10 border border-neutral-100 shadow-sm mb-12 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                    {/* Decorative Background */}
                    <div className="absolute top-0 left-0 w-64 h-64 bg-primary-50/30 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl opacity-50" />

                    <div className="w-32 h-32 bg-neutral-50 rounded-[32px] border border-neutral-100 flex items-center justify-center relative z-10 shadow-inner overflow-hidden">
                        {agency?.logoUrl ? (
                            <img src={getImageUrl(agency.logoUrl)} alt={agency.name} className="w-full h-full object-cover" />
                        ) : (
                            <Building2 size={48} className="text-neutral-200" />
                        )}
                    </div>

                    <div className="relative z-10 flex-1 text-center md:text-left">
                        <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                            <h1 className="text-4xl font-black text-neutral-900 tracking-tight italic">{agency?.name || 'Agence'}</h1>
                            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                        </div>
                        <p className="text-neutral-500 font-bold uppercase tracking-widest text-xs mb-4">Programme des départs disponibles</p>
                        <div className="flex flex-wrap justify-center md:justify-start gap-3">
                            <div className="bg-neutral-900 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tighter">
                                {schedules.length} Voyage{schedules.length > 1 ? 's' : ''} trouvé{schedules.length > 1 ? 's' : ''}
                            </div>
                        </div>
                    </div>
                </header>

                <div className="space-y-6">
                    {schedules.length === 0 ? (
                        <div className="bg-white p-20 rounded-[40px] text-center border-2 border-dashed border-neutral-200">
                            <Calendar size={48} className="mx-auto text-neutral-200 mb-4" />
                            <h3 className="text-xl font-black text-neutral-900 mb-2">Aucun départ prévu</h3>
                            <p className="text-neutral-400">Cette agence n'a pas encore programmé de voyages pour les jours à venir.</p>
                        </div>
                    ) : (
                        schedules.map((schedule) => (
                            <div key={schedule.id} className="bg-white rounded-[40px] p-8 border border-neutral-100 shadow-sm hover:shadow-xl transition-all duration-500 group">
                                <div className="flex flex-col lg:flex-row lg:items-center gap-8">
                                    {/* Route Info */}
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 text-primary-600 font-bold uppercase tracking-[0.2em] text-[10px] mb-4">
                                            <MapPin size={12} />
                                            <span>Trajet Programmé</span>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <div>
                                                <div className="text-2xl font-black text-neutral-900">{schedule.Route?.origin}</div>
                                                <div className="text-sm font-bold text-neutral-400 italic">Départ {new Date(schedule.departureTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                                            </div>
                                            <div className="flex-1 border-t-4 border-dotted border-neutral-100 relative">
                                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4">
                                                    <Bus size={20} className="text-neutral-300 group-hover:text-primary-500 transition-colors" />
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-2xl font-black text-neutral-900">{schedule.Route?.destination}</div>
                                                <div className="text-sm font-bold text-neutral-400 italic">Arrivée estimée {new Date(schedule.arrivalTimeEst).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pricing & CTA */}
                                    <div className="flex items-center gap-6 border-l border-neutral-100 pl-8">
                                        <div className="text-right flex flex-col gap-2">
                                            <div className="flex items-center justify-end gap-3 translate-x-4">
                                                <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest bg-amber-50 px-2 py-1 rounded">VIP</span>
                                                <span className="text-xl font-black text-neutral-900">{schedule.priceVip.toLocaleString()} F</span>
                                            </div>
                                            <div className="flex items-center justify-end gap-3">
                                                <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded">Classic</span>
                                                <span className="text-xl font-bold text-neutral-500">{schedule.priceClassic.toLocaleString()} F</span>
                                            </div>
                                        </div>
                                        <Link
                                            to={`/book/${schedule.id}`}
                                            className="bg-neutral-900 text-white px-8 py-5 rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-primary-600 transition-all shadow-xl active:scale-95 flex items-center gap-3"
                                        >
                                            Réserver
                                            <ChevronRight size={16} />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default AgencySchedules;
