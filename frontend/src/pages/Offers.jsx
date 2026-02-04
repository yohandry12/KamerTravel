import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchService, getImageUrl } from "../services/api";
import {
  Bus,
  Wifi,
  Wind,
  Zap,
  Star,
  Armchair,
  ArrowRight,
  Tag,
  Sparkles,
  Utensils
} from "lucide-react";

const Offers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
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

  const filteredOffers = offers.filter((offer) => {
    if (activeTab === "all") return true;
    return offer.Bus.type === activeTab;
  });

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0d9488] mb-4"></div>
        <p className="text-slate-500 font-medium">
          Chargement des offres...
        </p>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-12 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto px-4">
        
        {/* Header Section */}
        <header className="mb-10 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
                Offres Disponibles
            </h1>
            <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                <p className="text-slate-500 text-lg">
                    Comparez et réservez les meilleurs trajets du Cameroun.
                </p>
                
                {/* Tabs / Filter */}
                <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                    {["all", "vip", "classic"].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all capitalize ${
                        activeTab === tab
                            ? "bg-[#0d9488] text-white shadow-sm"
                            : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                        }`}
                    >
                        {tab === 'all' ? 'Tout' : tab}
                    </button>
                    ))}
                </div>
            </div>
        </header>

        {/* Offers List (Stack) */}
        {filteredOffers.length > 0 ? (
          <div className="space-y-6">
            {filteredOffers.map((offer) => {
                const isVip = offer.Bus.type === 'vip';
                
                return (
                  <div
                    key={offer.id}
                    className={`relative rounded-[20px] p-6 md:p-8 transition-all duration-300 hover:shadow-xl group flex flex-col md:flex-row items-center gap-6 md:gap-8 ${
                        isVip 
                        ? "bg-amber-50/50 border-2 border-amber-200 shadow-amber-100" 
                        : "bg-white border border-slate-100 shadow-sm"
                    }`}
                  >
                    {/* Badge VIP Absolute (Top Right) */}
                    {isVip && (
                        <div className="absolute top-0 right-0 bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-bl-2xl rounded-tr-[18px]">
                            Premium Class
                        </div>
                    )}

                    {/* 1. Left Section: Agency Info */}
                    <div className="flex flex-col items-center md:items-start text-center md:text-left min-w-[140px]">
                        <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center overflow-hidden mb-3">
                            {offer.Agency?.logoUrl ? (
                                <img
                                src={getImageUrl(offer.Agency.logoUrl)}
                                alt={offer.Agency.name}
                                className="w-full h-full object-cover"
                                />
                            ) : (
                                <Bus size={32} className={isVip ? "text-amber-500" : "text-[#0d9488]"} />
                            )}
                        </div>
                        <h3 className="font-extrabold text-slate-900 text-lg leading-tight mb-1">
                            {offer.Agency?.name}
                        </h3>
                        <div className="flex items-center gap-2 mb-2 justify-center md:justify-start">
                            <div className="flex text-amber-400">
                                <Star size={12} fill="currentColor" />
                                <span className="text-xs font-bold text-slate-600 ml-1">4.8</span>
                            </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${
                            isVip 
                            ? "bg-amber-100 text-amber-700 border-amber-200" 
                            : "bg-blue-50 text-blue-600 border-blue-100"
                        }`}>
                            {offer.Bus.type}
                        </span>
                    </div>

                    {/* 2. Middle Section: Timeline & Route */}
                    <div className="flex-1 w-full border-t border-b md:border-0 border-slate-100 py-4 md:py-0">
                        <div className="flex items-center justify-between mb-2">
                            <div className="text-center md:text-left">
                                <div className="text-2xl font-black text-slate-900">{formatTime(offer.departureTime)}</div>
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">{offer.Route.origin}</div>
                            </div>
                            
                            {/* Visual Line */}
                            <div className="flex-1 px-4 md:px-8 flex flex-col items-center">
                                <span className="text-[10px] font-bold text-slate-400 mb-1">
                                    {offer.Route.estimatedDuration || "4h 00m"}
                                </span>
                                <div className="w-full flex items-center gap-2">
                                    <div className={`h-[2px] w-full rounded-full ${isVip ? 'bg-amber-200' : 'bg-slate-200'}`}></div>
                                    <div className={`p-1.5 rounded-full border-2 bg-white ${isVip ? 'border-amber-400 text-amber-500' : 'border-[#0d9488] text-[#0d9488]'}`}>
                                        <Bus size={14} />
                                    </div>
                                    <div className={`h-[2px] w-full rounded-full ${isVip ? 'bg-amber-200' : 'bg-slate-200'}`}></div>
                                </div>
                                <span className={`text-[10px] font-bold mt-1 uppercase ${isVip ? 'text-amber-500' : 'text-[#0d9488]'}`}>
                                    Direct
                                </span>
                            </div>

                            <div className="text-center md:text-right">
                                <div className="text-2xl font-black text-slate-900">{formatTime(offer.arrivalTimeEst)}</div>
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">{offer.Route.destination}</div>
                            </div>
                        </div>

                        {/* Amenities Icons */}
                        <div className="flex justify-center md:justify-center gap-4 mt-3">
                             <div className="flex items-center gap-1 text-slate-400" title="Wifi">
                                <Wifi size={16} className={isVip ? "text-amber-500" : ""} />
                                {isVip && <span className="text-[10px] font-bold text-amber-600">FREE</span>}
                             </div>
                             <div className="flex items-center gap-1 text-slate-400" title="Climatisation">
                                <Wind size={16} />
                             </div>
                             <div className="flex items-center gap-1 text-slate-400" title="Prise électrique">
                                <Zap size={16} />
                             </div>
                             {isVip && (
                                <>
                                    <div className="flex items-center gap-1 text-slate-400">
                                        <Utensils size={16} className="text-amber-500"/>
                                        <span className="text-[10px] font-bold text-amber-600">SNACK</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-slate-400">
                                        <Armchair size={16} className="text-amber-500"/>
                                        <span className="text-[10px] font-bold text-amber-600">XL SEAT</span>
                                    </div>
                                </>
                             )}
                        </div>
                    </div>

                    {/* 3. Right Section: Price & Action */}
                    <div className="flex flex-col items-center md:items-end min-w-[160px] gap-1">
                        <div className="text-right">
                             <div className={`text-3xl font-black ${isVip ? 'text-amber-500' : 'text-[#0d9488]'}`}>
                                {isVip ? offer.priceVip.toLocaleString() : offer.priceClassic.toLocaleString()} 
                                <span className="text-sm font-bold text-slate-500 ml-1">F</span>
                             </div>
                             <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-4 text-center md:text-right">
                                {isVip ? "Tout inclus" : "Par personne"}
                             </div>
                        </div>

                        <button
                            onClick={() => navigate(`/book/${offer.id}`)}
                            className={`w-full md:w-auto py-3 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg ${
                                isVip 
                                ? "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-200" 
                                : "bg-slate-900 hover:bg-slate-800 text-white shadow-slate-200"
                            }`}
                        >
                            Sélectionner 
                            {isVip ? <Sparkles size={18} /> : <ArrowRight size={18} />}
                        </button>
                    </div>

                  </div>
                );
            })}
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
              <Tag size={48} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">
              Aucune offre disponible
            </h3>
            <p className="text-slate-500">Revenez plus tard pour de nouvelles opportunités.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Offers;