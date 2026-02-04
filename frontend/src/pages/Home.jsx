import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { publicService, searchService, getImageUrl } from "../services/api"; // Import API
import {
  Search,
  MapPin,
  Calendar,
  ShieldCheck,
  CreditCard,
  MessageCircle,
  ArrowRight,
  Bus,
  CheckCircle,
  Star,
  Loader2,
  BadgeCheck
} from "lucide-react";

// Dictionnaire d'images de remplacement (Images stables)
const CITY_IMAGES = {
  // Douala : Ambiance urbaine, rue animée
  Douala:
    "https://voyage.maresaonline.com/wp-content/uploads/2015/02/Douala-r%C3%A9gion-du-Littoral-Cameroun-Maresa-voyage.jpg",

  // Yaoundé : Ville sur les collines, verdure
  Yaoundé:
    "https://prod.cdn-medias.jeuneafrique.com/cdn-cgi/image/q=auto,f=auto,metadata=none,width=1215,fit=cover/https://prod.cdn-medias.jeuneafrique.com/medias/2025/12/23/jad20251223-eco-cameroun-budget-septennat-yaounde.jpg",

  // Kribi : Plage, palmiers, détente
  Kribi:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Kribi.jpg/1280px-Kribi.jpg",

  // Bafoussam : Marché, terre rouge, foule
  Bafoussam:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Chefferie_Bafoussam_-_Case_%C3%A0_palabres_03.jpg/330px-Chefferie_Bafoussam_-_Case_%C3%A0_palabres_03.jpg",

  // Bamenda : Paysage montagneux, route sinueuse
  Bamenda:
    "https://discover-cameroon.com/wp-content/uploads/2015/05/Entree-Bamenda-2.jpg",

  // Garoua : Savane, climat sec, nord
  Garoua:
    "https://images.unsplash.com/photo-1516026672322-bc5276183f70?auto=format&fit=crop&q=80&w=400",

  // Image par défaut (Bus sur la route)
  default:
    "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=400",
};
const Home = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    from: "",
    to: "",
    date: "",
  });

  // 1. Récupérer les Agences Partenaires (API)
  const { data: agenciesResponse, isLoading: loadingAgencies } = useQuery({
    queryKey: ["public-agencies"],
    queryFn: () => publicService.getAgencies(),
  });
  // Axios renvoie { data: [...] }, donc on accède à .data
  const partners = agenciesResponse?.data || [];

  // 2. Récupérer des trajets pour peupler "Destinations Populaires" (API)
  const { data: schedulesResponse, isLoading: loadingDestinations } = useQuery({
    queryKey: ["featured-destinations"],
    queryFn: () => searchService.findSchedules({}), // Recherche vide pour avoir du contenu
  });

  // Logique pour extraire les destinations uniques et le prix min
  const destinations = React.useMemo(() => {
    const rawSchedules = schedulesResponse?.data || [];
    const uniqueCities = {};

    rawSchedules.forEach((schedule) => {
      const city = schedule.Route?.destination;
      const price = schedule.priceClassic || schedule.priceVip;

      if (city) {
        // On garde le prix le plus bas trouvé pour cette ville
        if (!uniqueCities[city] || price < uniqueCities[city].price) {
          uniqueCities[city] = {
            name: city,
            price: price,
            // Gestion de l'image (si pas dans le dictionnaire, image par défaut)
            image:
              CITY_IMAGES[city] ||
              CITY_IMAGES[
                Object.keys(CITY_IMAGES).find((k) => city.includes(k))
              ] ||
              CITY_IMAGES["default"],
          };
        }
      }
    });

    return Object.values(uniqueCities).slice(0, 4); // On en garde 4 max
  }, [schedulesResponse]);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = new URLSearchParams(searchParams).toString();
    navigate(`/search?${query}`);
  };

  // Fonction rapide pour cliquer sur une destination populaire
  const searchDestination = (toCity) => {
    const query = new URLSearchParams({ to: toCity }).toString();
    navigate(`/search?${query}`);
  };

  return (
    <div className="bg-neutral-50 min-h-screen font-sans">
      {/* --- HERO SECTION --- */}
      <div className="relative bg-blue-900 h-[500px] md:h-[600px] rounded-b-[40px] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=1920"
            alt="Voyage Bus Cameroun"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-blue-900/90 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center items-center text-center pt-10 pb-32">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
            {partners.length > 0
              ? `Plus de ${partners.length} agences partenaires`
              : "Le meilleur réseau du Cameroun"}
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight mb-6 leading-tight">
            Découvrez le Cameroun <br className="hidden md:block" />
            <span className="text-orange-400 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
              en toute simplicité
            </span>
          </h1>
          <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto font-light">
            Comparez les prix, choisissez votre siège et réservez votre ticket
            de bus en quelques clics.
          </p>
        </div>
      </div>

      {/* --- SEARCH WIDGET (Floating) --- */}
      <div className="relative z-20 max-w-5xl mx-auto px-4 -mt-32 md:-mt-40">
        <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-8 border border-neutral-100">
          <div className="flex items-center gap-6 mb-6">
            <button className="flex items-center gap-2 text-blue-600 font-bold border-b-2 border-blue-600 pb-1">
              <Bus size={20} /> Bus
            </button>
            {/* <button className="flex items-center gap-2 text-neutral-400 hover:text-neutral-600 font-medium pb-1 transition-colors cursor-not-allowed">
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Bientôt</span>
                            Covoiturage
                        </button> */}
          </div>

          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 md:grid-cols-12 gap-4"
          >
            {/* Départ */}
            <div className="md:col-span-4 relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MapPin
                  className="text-neutral-400 group-focus-within:text-blue-500"
                  size={20}
                />
              </div>
              <input
                type="text"
                placeholder="Départ (ex: Douala)"
                value={searchParams.from}
                onChange={(e) =>
                  setSearchParams({ ...searchParams, from: e.target.value })
                }
                className="w-full h-14 pl-12 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-neutral-800 placeholder:text-neutral-400"
                required
              />
              <label className="absolute -top-2.5 left-3 bg-white px-1 text-xs font-semibold text-neutral-500">
                De où ?
              </label>
            </div>

            {/* Destination */}
            <div className="md:col-span-4 relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MapPin
                  className="text-neutral-400 group-focus-within:text-blue-500"
                  size={20}
                />
              </div>
              <input
                type="text"
                placeholder="Arrivée (ex: Yaoundé)"
                value={searchParams.to}
                onChange={(e) =>
                  setSearchParams({ ...searchParams, to: e.target.value })
                }
                className="w-full h-14 pl-12 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-neutral-800 placeholder:text-neutral-400"
                required
              />
              <label className="absolute -top-2.5 left-3 bg-white px-1 text-xs font-semibold text-neutral-500">
                Vers où ?
              </label>
            </div>

            {/* Date */}
            <div className="md:col-span-2 relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Calendar
                  className="text-neutral-400 group-focus-within:text-blue-500"
                  size={20}
                />
              </div>
              <input
                type="date"
                value={searchParams.date}
                onChange={(e) =>
                  setSearchParams({ ...searchParams, date: e.target.value })
                }
                className="w-full h-14 pl-12 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-neutral-800"
                required
              />
              <label className="absolute -top-2.5 left-3 bg-white px-1 text-xs font-semibold text-neutral-500">
                Quand ?
              </label>
            </div>

            {/* Bouton */}
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full h-14 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                <Search size={20} />
                Rechercher
              </button>
            </div>
          </form>

          {/* Trust Badge */}
          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-neutral-500 border-t border-neutral-100 pt-4">
            <span className="flex items-center gap-1">
              <CheckCircle size={14} className="text-green-500" /> Paiement
              sécurisé à l'agence
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle size={14} className="text-green-500" /> Annulation
              gratuite
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle size={14} className="text-green-500" /> Support
              client 24/7
            </span>
          </div>
        </div>
      </div>

      {/* --- FEATURES (Reassurance) --- */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-neutral-900 mb-4">
              Pourquoi réserver avec nous ?
            </h2>
            <p className="text-neutral-500">
              Nous simplifions le voyage en bus au Cameroun en connectant les
              voyageurs aux meilleures agences.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: CreditCard,
                title: "Paiement Flexible",
                desc: "Réservez en ligne, payez via Mobile Money ou directement au guichet de l'agence.",
              },
              {
                icon: ShieldCheck,
                title: "Voyage Garanti",
                desc: "Fini le surbooking. Votre place est réservée et votre ticket QR est envoyé instantanément.",
              },
              {
                icon: MessageCircle,
                title: "Service Client Local",
                desc: "Une question ? Notre équipe basée à Douala et Yaoundé vous répond en quelques minutes.",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="bg-white p-8 rounded-2xl shadow-sm border border-neutral-100 hover:shadow-md transition-shadow group"
              >
                <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <feature.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-neutral-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-neutral-500 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- POPULAR DESTINATIONS (DYNAMIQUE) --- */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold text-neutral-900">
                Destinations populaires
              </h2>
              <p className="text-neutral-500 mt-2">
                Basé sur les trajets disponibles en temps réel
              </p>
            </div>
          </div>

          {loadingDestinations ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-64 bg-neutral-100 rounded-2xl animate-pulse"
                ></div>
              ))}
            </div>
          ) : destinations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {destinations.map((dest, idx) => (
                <div
                  key={idx}
                  onClick={() => searchDestination(dest.name)}
                  className="group cursor-pointer"
                >
                  <div className="relative h-64 rounded-2xl overflow-hidden mb-4 shadow-md">
                    <img
                      src={dest.image}
                      alt={dest.name}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-xl font-bold">{dest.name}</h3>
                      <p className="text-sm font-medium opacity-90 text-orange-300">
                        Dès {dest.price.toLocaleString()} FCFA
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-neutral-50 rounded-2xl border border-dashed border-neutral-300">
              <p className="text-neutral-500">
                Aucun trajet planifié pour le moment.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* --- PARTNERS (DYNAMIQUE) --- */}
      <section className="mt-16 mb-32 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-3 tracking-tight">
              Top Agences
            </h2>
            <p className="text-slate-500 font-medium text-lg">
              Partenaires vérifiés offrant sécurité et confort premium.
            </p>
          </div>
          <Link
            to="/agencies"
            className="text-[#1e3a8a] font-bold flex items-center gap-2 hover:gap-3 transition-all group text-lg px-4 py-2 rounded-lg hover:bg-slate-50"
          >
            Voir tous les partenaires
            <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {loadingAgencies ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="animate-spin text-[#1e3a8a] w-10 h-10" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 perspective-container">
            {partners.length > 0 ? (
              partners.slice(0, 4).map((agency) => (
                <Link
                  to={`/agencies/${agency.id}`}
                  key={agency.id}
                  className="group bg-white p-10 rounded-[2rem] border border-slate-100 shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col items-center text-center tilt-card relative overflow-hidden"
                >
                  {/* Gradient line top */}
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#1e3a8a] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  {/* Logo 3D effect */}
                  <div className="w-32 h-32 relative mb-8 perspective-container">
                    <div className="w-full h-full bg-white rounded-full flex items-center justify-center p-1 shadow-[0_10px_20px_rgba(0,0,0,0.1)] border-4 border-slate-50 group-hover:border-[#1e3a8a]/30 transition-all overflow-hidden transform group-hover:rotate-y-12 duration-500">
                      {agency.logoUrl ? (
                        <img
                          src={getImageUrl(agency.logoUrl)}
                          alt={agency.name}
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <Bus size={40} className="text-neutral-300" />
                      )}
                    </div>
                  </div>

                  <h4 className="font-bold text-2xl mb-3 group-hover:text-[#1e3a8a] transition-colors">
                    {agency.name}
                  </h4>

                  {/* Mock Rating for visual - replace with real data if available */}
                  <div className="flex items-center gap-1 text-[#f97316] mb-6">
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current opacity-50" />
                    <span className="text-sm text-slate-400 font-bold ml-1">
                      4.8
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[#0d9488] bg-[#0d9488]/10 px-5 py-2 rounded-full border border-[#0d9488]/20 animate-pulse-glow">
                    <BadgeCheck className="w-4 h-4 fill-current text-[#0d9488]" />{" "}
                    Verified
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center text-slate-400 italic py-10">
                Devenez notre prochain partenaire !
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
