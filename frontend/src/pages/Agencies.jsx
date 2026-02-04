import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicService, getImageUrl } from '../services/api';
import { Building2, ArrowRight, MapPin, Loader2, Info } from 'lucide-react';

const Agencies = () => {
    const [agencies, setAgencies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAgencies = async () => {
            try {
                const response = await publicService.getAgencies();
                setAgencies(response.data);
            } catch (error) {
                console.error("Error fetching agencies:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAgencies();
    }, []);

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
                <Loader2 className="text-primary-500 animate-spin" size={48} />
                <p className="text-neutral-400 font-bold uppercase tracking-widest text-xs">Chargement des agences...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-50/50 py-16 px-4">
            <div className="max-w-6xl mx-auto">
                <header className="mb-12 text-center">
                    <div className="inline-flex items-center justify-center p-3 bg-primary-100 text-primary-600 rounded-2xl mb-4 shadow-sm border border-primary-50">
                        <Building2 size={32} />
                    </div>
                    <h1 className="text-4xl font-black text-neutral-900 mb-4 tracking-tight italic">Nos Agences Partenaires</h1>
                    <p className="text-neutral-500 max-w-2xl mx-auto font-medium">Découvrez les meilleures compagnies de transport du Cameroun et réservez votre voyage en toute simplicité.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {agencies.length === 0 ? (
                        <div className="col-span-full py-20 text-center bg-white rounded-[40px] border-2 border-dashed border-neutral-200">
                            <Info size={48} className="mx-auto text-neutral-300 mb-4" />
                            <p className="text-neutral-400 font-bold uppercase tracking-widest text-sm">Aucune agence disponible pour le moment.</p>
                        </div>
                    ) : (
                        agencies.map((agency) => (
                            <Link
                                key={agency.id}
                                to={`/agencies/${agency.id}`}
                                className="group bg-white rounded-[40px] p-8 shadow-sm hover:shadow-2xl hover:shadow-primary-500/10 border border-neutral-100 transition-all duration-500 relative overflow-hidden"
                            >
                                {/* Background Decorative Element */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-bl-[100px] -mr-8 -mt-8 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                <div className="relative z-10">
                                    <div className="w-20 h-20 bg-neutral-50 rounded-3xl mb-6 overflow-hidden border border-neutral-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                        {agency.logoUrl ? (
                                            <img src={getImageUrl(agency.logoUrl)} alt={agency.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <Building2 size={32} className="text-neutral-300" />
                                        )}
                                    </div>

                                    <h3 className="text-2xl font-black text-neutral-900 mb-2 truncate">{agency.name}</h3>

                                    <div className="flex items-center gap-2 text-primary-600 font-black text-sm uppercase tracking-widest mb-6">
                                        <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                                        {agency.tripCount} Voyage{agency.tripCount > 1 ? 's' : ''} disponible{agency.tripCount > 1 ? 's' : ''}
                                    </div>

                                    <div className="flex items-center justify-between pt-6 border-t border-neutral-100">
                                        <span className="text-neutral-400 font-bold uppercase tracking-tighter text-xs">Voir les départs</span>
                                        <div className="w-10 h-10 bg-neutral-900 text-white rounded-full flex items-center justify-center group-hover:bg-primary-500 transition-colors shadow-lg">
                                            <ArrowRight size={20} />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Agencies;
