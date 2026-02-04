import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
    Wifi, Wind, Zap, Star, Bus, Armchair, 
    Sun, Moon, Sunrise, RotateCcw, Filter
} from 'lucide-react';
import api, { getImageUrl } from '../services/api';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);

    // Mock states for filters (visual only for now)
    const [priceRange, setPriceRange] = useState(15000);
    const [selectedTime, setSelectedTime] = useState('morning');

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

    const formatTime = (dateString) => {
        return new Date(dateString).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="min-h-screen bg-[#F8F9FA] py-8 font-sans text-slate-800">
            <div className="max-w-7xl mx-auto px-4">
                
                {/* Header Info */}
                <div className="flex items-center justify-between mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                    <div>
                        <h1 className="text-xl font-bold flex items-center gap-2">
                            {searchParams.get('from') || 'Douala'} 
                            <span className="text-slate-400">→</span> 
                            {searchParams.get('to') || 'Yaoundé'}
                        </h1>
                        <p className="text-slate-500 text-sm mt-1">
                            {new Date(searchParams.get('date') || new Date()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-slate-500">Sort by:</span>
                        <select className="bg-slate-50 border-none text-sm font-bold text-slate-700 focus:ring-0 rounded-lg py-2 px-3 cursor-pointer hover:bg-slate-100 transition-colors">
                            <option>Earliest Departure</option>
                            <option>Cheapest Price</option>
                            <option>Fastest Route</option>
                        </select>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    
                    {/* --- LEFT SIDEBAR (FILTERS) --- */}
                    <aside className="hidden lg:block w-72 shrink-0 space-y-8">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-lg">Filters</h3>
                                <button className="text-xs text-[#0d9488] font-bold hover:underline">Reset All</button>
                            </div>

                            {/* Price Range */}
                            <div className="mb-8">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 block">Price Range</label>
                                <input 
                                    type="range" 
                                    min="3000" 
                                    max="20000" 
                                    value={priceRange}
                                    onChange={(e) => setPriceRange(e.target.value)}
                                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0d9488]" 
                                />
                                <div className="flex justify-between text-xs font-bold text-slate-600 mt-2">
                                    <span>3,000 F</span>
                                    <span>{parseInt(priceRange).toLocaleString()} F</span>
                                </div>
                            </div>

                            {/* Departure Time */}
                            <div className="mb-8">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 block">Departure</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        onClick={() => setSelectedTime('morning')}
                                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${selectedTime === 'morning' ? 'border-[#0d9488] bg-[#0d9488]/5 text-[#0d9488]' : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                                    >
                                        <Sunrise size={20} className="mb-1" />
                                        <span className="text-xs font-bold">Morning</span>
                                    </button>
                                    <button 
                                        onClick={() => setSelectedTime('afternoon')}
                                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${selectedTime === 'afternoon' ? 'border-[#0d9488] bg-[#0d9488]/5 text-[#0d9488]' : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                                    >
                                        <Sun size={20} className="mb-1" />
                                        <span className="text-xs font-bold">Afternoon</span>
                                    </button>
                                    <button 
                                        onClick={() => setSelectedTime('night')}
                                        className={`col-span-2 flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${selectedTime === 'night' ? 'border-[#0d9488] bg-[#0d9488]/5 text-[#0d9488]' : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                                    >
                                        <Moon size={20} className="mb-1" />
                                        <span className="text-xs font-bold">Night</span>
                                    </button>
                                </div>
                            </div>

                            {/* Bus Class */}
                            <div className="mb-8">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 block">Bus Class</label>
                                <div className="space-y-3">
                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <div className="w-5 h-5 rounded border border-slate-300 flex items-center justify-center transition-colors group-hover:border-[#0d9488] peer-checked:bg-[#0d9488] peer-checked:border-[#0d9488]">
                                            <input type="checkbox" className="w-4 h-4 text-[#0d9488] rounded focus:ring-0 cursor-pointer" defaultChecked />
                                        </div>
                                        <span className="text-sm font-medium text-slate-700">VIP (Gold Class)</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="checkbox" className="w-4 h-4 text-[#0d9488] rounded border-slate-300 focus:ring-0 cursor-pointer" />
                                        <span className="text-sm font-medium text-slate-700">Classic</span>
                                    </label>
                                </div>
                            </div>

                            {/* Agencies */}
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 block">Agencies</label>
                                <div className="space-y-3">
                                    {['Finexs Voyages', 'Touristique Express', 'General Express', 'Buca Voyage'].map((agency) => (
                                        <label key={agency} className="flex items-center gap-3 cursor-pointer">
                                            <input type="checkbox" className="w-4 h-4 text-[#0d9488] rounded border-slate-300 focus:ring-0 cursor-pointer" defaultChecked />
                                            <span className="text-sm font-medium text-slate-700">{agency}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* --- RIGHT COLUMN (RESULTS) --- */}
                    <main className="flex-1">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-900">{schedules.length} Available Trips</h2>
                            <button className="lg:hidden flex items-center gap-2 text-sm font-bold text-[#0d9488]">
                                <Filter size={16} /> Filters
                            </button>
                        </div>

                        <div className="space-y-4">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0d9488] mb-4"></div>
                                    <p className="text-slate-500">Searching specifically for you...</p>
                                </div>
                            ) : schedules.length > 0 ? (
                                schedules.map((schedule) => (
                                    <div key={schedule.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow group relative overflow-hidden">
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                                            
                                            {/* Column 1: Agency */}
                                            <div className="md:col-span-3 flex flex-col items-center md:items-start text-center md:text-left border-b md:border-b-0 md:border-r border-slate-100 pb-4 md:pb-0 md:pr-4">
                                                <div className="w-16 h-16 mb-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center p-2 text-[#0d9488]">
                                                    {schedule.Agency.logoUrl ? (
                                                        <img src={getImageUrl(schedule.Agency.logoUrl)} alt={schedule.Agency.name} className="w-full h-full object-contain" />
                                                    ) : (
                                                        <Bus size={32} />
                                                    )}
                                                </div>
                                                <h3 className="font-bold text-slate-900 text-lg leading-tight">{schedule.Agency.name}</h3>
                                                <div className="flex items-center gap-1 mt-1">
                                                    <Star size={14} className="fill-amber-400 text-amber-400" />
                                                    <Star size={14} className="fill-amber-400 text-amber-400" />
                                                    <Star size={14} className="fill-amber-400 text-amber-400" />
                                                    <Star size={14} className="fill-amber-400 text-amber-400" />
                                                    <span className="text-xs text-slate-400 ml-1 font-medium">(128)</span>
                                                </div>
                                            </div>

                                            {/* Column 2: Time & Route */}
                                            <div className="md:col-span-6 flex items-center justify-between px-2 md:px-6">
                                                <div className="text-center md:text-left">
                                                    <div className="text-2xl font-bold text-slate-900">{formatTime(schedule.departureTime)}</div>
                                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mt-1">{schedule.Route.origin}</div>
                                                </div>

                                                <div className="flex-1 px-4 flex flex-col items-center">
                                                    <div className="text-xs font-bold text-slate-400 mb-2">{schedule.Route.estimatedDuration || '4h 15m'}</div>
                                                    <div className="w-full flex items-center gap-2">
                                                        <div className="h-[2px] w-full bg-slate-200 relative">
                                                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border-2 border-[#0d9488] bg-white"></div>
                                                        </div>
                                                        <Bus size={16} className="text-[#0d9488]" />
                                                        <div className="h-[2px] w-full bg-slate-200 relative">
                                                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#0d9488]"></div>
                                                        </div>
                                                    </div>
                                                    <div className="text-[10px] font-bold text-slate-300 uppercase mt-2">Direct</div>
                                                </div>

                                                <div className="text-center md:text-right">
                                                    <div className="text-2xl font-bold text-slate-900">{formatTime(schedule.arrivalTimeEst)}</div>
                                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mt-1">{schedule.Route.destination}</div>
                                                </div>
                                            </div>

                                            {/* Column 3: Price & Action */}
                                            <div className="md:col-span-3 flex flex-col items-end justify-between h-full pl-4 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0">
                                                <div className="flex flex-col items-end w-full">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest mb-2 ${
                                                        schedule.Bus.type === 'vip' 
                                                        ? 'bg-amber-100 text-amber-700' 
                                                        : 'bg-slate-100 text-slate-600'
                                                    }`}>
                                                        {schedule.Bus.type === 'vip' ? 'VIP Class' : 'Classic'}
                                                    </span>
                                                    <div className="flex gap-2 text-slate-300 mb-4">
                                                        <Wifi size={16} className="hover:text-[#0d9488] transition-colors" />
                                                        <Wind size={16} className="hover:text-[#0d9488] transition-colors" />
                                                        <Zap size={16} className="hover:text-[#0d9488] transition-colors" />
                                                    </div>
                                                </div>
                                                
                                                <div className="w-full text-right">
                                                    <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Per Person</div>
                                                    <div className="text-2xl font-bold text-[#0d9488] mb-3">
                                                        {schedule.Bus.type === 'vip' ? schedule.priceVip.toLocaleString() : schedule.priceClassic.toLocaleString()} 
                                                        <span className="text-sm text-slate-500 font-medium ml-1">FCFA</span>
                                                    </div>
                                                    <button 
                                                        onClick={() => navigate(`/book/${schedule.id}`)}
                                                        className="w-full py-3 bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold rounded-xl shadow-lg shadow-teal-900/10 transition-all transform active:scale-95"
                                                    >
                                                        Select Seat
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Footer: Seats Remaining */}
                                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-28 md:bottom-4 flex items-center gap-2">
                                            <Armchair size={14} className="text-rose-500" />
                                            <span className="text-xs font-bold text-rose-500">
                                                {Math.floor(Math.random() * 20) + 2} seats remaining
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-slate-200">
                                    <RotateCcw size={48} className="mx-auto text-slate-200 mb-4" />
                                    <h3 className="text-xl font-bold text-slate-900 mb-2">No trips found</h3>
                                    <p className="text-slate-500 mb-6">Try changing your filters or travel date.</p>
                                    <button 
                                        onClick={() => navigate('/')}
                                        className="text-[#0d9488] font-bold hover:underline"
                                    >
                                        Clear all filters
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Pagination (Visual) */}
                        {schedules.length > 0 && (
                            <div className="flex justify-center gap-2 mt-12">
                                <button className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 flex items-center justify-center">{'<'}</button>
                                <button className="w-10 h-10 rounded-xl bg-[#0d9488] text-white font-bold shadow-lg shadow-teal-900/20 flex items-center justify-center">1</button>
                                <button className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 flex items-center justify-center">2</button>
                                <button className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 flex items-center justify-center">3</button>
                                <button className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 flex items-center justify-center">{'>'}</button>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default SearchResults;