import { useState, useEffect } from "react";
import { agencyService, uploadService } from '../services/api';
import { LayoutDashboard, Bus, Map, Calendar, QrCode, Search, CheckCircle, XCircle, Plus, Trash2, Pencil, AlertCircle, ArrowRight, MapPin, Clock, Camera } from 'lucide-react';
import ImageUpload from '../components/ImageUpload';
import QRScanner from '../components/QRScanner';
import AgencyTicketModal from '../components/AgencyTicketModal';

const AgencyDashboard = () => {
    const [agencyData, setAgencyData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [qrInput, setQrInput] = useState('');
    const [validationResult, setValidationResult] = useState(null);
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    const [selectedScheduleForBookings, setSelectedScheduleForBookings] = useState(null);

    // Form States
    const [showBusForm, setShowBusForm] = useState(false);
    const [editingBusId, setEditingBusId] = useState(null);
    const [busForm, setBusForm] = useState({ plateNumber: '', capacity: 70, type: 'classic', features: { wifi: false, ac: false, tv: false } });

    const [showRouteForm, setShowRouteForm] = useState(false);
    const [editingRouteId, setEditingRouteId] = useState(null);
    const [routeForm, setRouteForm] = useState({ origin: '', destination: '', estimatedDuration: '06 h' });

    const [showScheduleForm, setShowScheduleForm] = useState(false);
    const [scheduleForm, setScheduleForm] = useState({ routeId: '', busId: '', departureTime: '', priceVip: 6000, priceClassic: 3000 });

    const fetchAgencyData = async () => {
        try {
            const response = await agencyService.getAgencyData();
            setAgencyData(response.data);
        } catch (error) {
            console.error("Error fetching agency data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAgencyData();
    }, []);

    const handleValidateTicket = async (e, manualCode = null) => {
        if (e) e.preventDefault();
        const codeToValidate = manualCode || qrInput;
        if (!codeToValidate) return;

        try {
            const response = await agencyService.validateTicket(codeToValidate);
            setValidationResult({ success: true, data: response.data });
            setIsScannerOpen(false);
            setQrInput('');
        } catch (error) {
            setValidationResult({ success: false, message: error.response?.data?.message || 'Ticket invalide' });
            setIsScannerOpen(false);
        }
    };

    const handleConfirmPayment = async (bookingId) => {
        try {
            await agencyService.confirmPayment(bookingId);
            fetchAgencyData();
            setValidationResult(null);
            setQrInput('');
            alert("Paiement confirmé !");
        } catch (error) {
            alert("Erreur lors de la confirmation du paiement.");
        }
    };

    const handleAddBus = async (e) => {
        e.preventDefault();
        try {
            if (editingBusId) {
                await agencyService.updateBus(editingBusId, busForm);
            } else {
                await agencyService.createBus({ ...busForm, agencyId: agencyData.agency.id });
            }
            setShowBusForm(false);
            setEditingBusId(null);
            fetchAgencyData();
            setBusForm({ plateNumber: '', capacity: 70, type: 'classic', features: { wifi: false, ac: false, tv: false } });
        } catch (error) {
            alert("Erreur lors de l'enregistrement du bus.");
        }
    };

    const handleDeleteBus = async (id) => {
        if (window.confirm("Voulez-vous vraiment supprimer ce bus ?")) {
            try {
                await agencyService.deleteBus(id);
                fetchAgencyData();
            } catch (error) {
                alert("Erreur lors de la suppression du bus.");
            }
        }
    };

    const handleAddRoute = async (e) => {
        e.preventDefault();
        try {
            if (editingRouteId) {
                await agencyService.updateRoute(editingRouteId, routeForm);
            } else {
                await agencyService.createRoute({ ...routeForm, agencyId: agencyData.agency.id });
            }
            setShowRouteForm(false);
            setEditingRouteId(null);
            fetchAgencyData();
            setRouteForm({ origin: '', destination: '', estimatedDuration: '06 h' });
        } catch (error) {
            alert("Erreur lors de l'enregistrement du trajet.");
        }
    };

    const handleDeleteRoute = async (id) => {
        if (window.confirm("Voulez-vous vraiment supprimer ce trajet ?")) {
            try {
                await agencyService.deleteRoute(id);
                fetchAgencyData();
            } catch (error) {
                alert("Erreur lors de la suppression du trajet.");
            }
        }
    };

    const handleCreateSchedule = async (e) => {
        e.preventDefault();
        try {
            await agencyService.createSchedule(scheduleForm);
            setShowScheduleForm(false);
            fetchAgencyData();
            setScheduleForm({ routeId: '', busId: '', departureTime: '', priceVip: 6000, priceClassic: 3000 });
        } catch (error) {
            alert("Erreur lors de la programmation du voyage.");
        }
    };

    if (loading) return <div className="text-center py-20 text-neutral-500 font-medium">Initialisation du Dashboard Agence...</div>;

    return (
        <div className="min-h-screen bg-neutral-100 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-neutral-200 hidden lg:block sticky top-0 h-screen">
                <div className="p-6">
                    <div className="font-bold text-xl flex items-center gap-2 mb-8">
                        <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white">K</div>
                        <span>KamerTravel</span>
                    </div>

                    <div className="mb-10 px-2">
                        <ImageUpload
                            initialImage={agencyData?.agency.logoUrl}
                            uploadFn={uploadService.uploadAgencyLogo}
                            onUploadSuccess={(newUrl) => {
                                fetchAgencyData();
                                // Sync with global state (navbar)
                                const user = JSON.parse(localStorage.getItem('user'));
                                if (user && user.Agency) {
                                    user.Agency.logoUrl = newUrl;
                                    localStorage.setItem('user', JSON.stringify(user));
                                    window.dispatchEvent(new Event('auth-update'));
                                }
                            }}
                            label="Logo Agence"
                            shape="square"
                        />
                    </div>

                    <nav className="space-y-1">
                        {[
                            { id: 'overview', icon: LayoutDashboard, label: "Vue d'ensemble" },
                            { id: 'fleet', icon: Bus, label: "Ma Flotte" },
                            { id: 'routes', icon: Map, label: "Trajets & Offres" },
                            { id: 'history', icon: Calendar, label: "Historique" }
                        ].map(item => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-primary-50 text-primary-600 font-bold shadow-sm' : 'text-neutral-500 hover:bg-neutral-50'}`}
                            >
                                <item.icon size={20} /> {item.label}
                            </button>
                        ))}
                    </nav>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1">
                <header className="bg-white border-b border-neutral-200 sticky top-0 z-10 p-6 flex justify-between items-center shadow-sm">
                    <div>
                        <h2 className="text-xl font-bold text-neutral-900">{agencyData?.agency.name}</h2>
                        <p className="text-xs text-neutral-400 font-medium tracking-wider uppercase">
                            {activeTab === 'overview' ? 'Tableau de bord' : activeTab === 'fleet' ? 'Gestion de flotte' : activeTab === 'history' ? 'Historique des transactions' : 'Planification'}
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary-100 rounded-full text-primary-500 flex items-center justify-center font-bold border-2 border-primary-50">
                            {agencyData?.agency.name.charAt(0)}
                        </div>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto">
                    {/* Top Controls: Quick Scanner */}
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-neutral-200 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setIsScannerOpen(true)}
                                className="w-14 h-14 bg-primary-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary-200 hover:scale-105 active:scale-95 transition-all group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                                <Camera size={28} className="relative z-10" />
                            </button>
                            <div>
                                <h3 className="font-bold">Scanner de Ticket</h3>
                                <p className="text-sm text-neutral-400">Utilisez la caméra ou saisissez le code.</p>
                            </div>
                        </div>
                        <form onSubmit={handleValidateTicket} className="flex-1 max-w-lg flex gap-2">
                            <input
                                type="text"
                                placeholder="Entrez le code QR..."
                                value={qrInput}
                                onChange={(e) => setQrInput(e.target.value)}
                                className="w-full h-12 px-6 bg-neutral-50 border border-neutral-200 rounded-2xl outline-none focus:border-primary-500 transition-all focus:bg-white font-mono"
                            />
                            <button className="bg-neutral-900 text-white px-8 font-bold rounded-2xl whitespace-nowrap hover:bg-black transition-all">Vérifier</button>
                        </form>
                    </div>

                    {activeTab === 'overview' && (
                        <div className="space-y-8">
                            {/* Stats Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                {(() => {
                                    const allSchedules = agencyData?.schedules || [];
                                    const totalBookings = allSchedules.reduce((sum, s) => sum + (s.Bookings?.length || 0), 0);
                                    const totalRevenue = allSchedules.reduce((sum, s) => {
                                        return sum + (s.Bookings?.reduce((bSum, b) => bSum + (b.totalPrice || 0), 0) || 0);
                                    }, 0);
                                    const totalSeats = allSchedules.reduce((sum, s) => sum + (s.Bus?.capacity || 0), 0);
                                    const occupiedSeats = allSchedules.reduce((sum, s) => sum + (s.Bookings?.reduce((bSum, b) => bSum + b.passengerCount, 0) || 0), 0);
                                    const occupancy = totalSeats > 0 ? Math.round((occupiedSeats / totalSeats) * 100) : 0;

                                    return [
                                        { label: "Réservations", value: totalBookings, sub: "Toutes périodes", color: "text-blue-600" },
                                        { label: "Chiffre d'affaires", value: `${(totalRevenue / 1000).toFixed(1)}k F`, sub: "Ventes totales", color: "text-green-600" },
                                        { label: "Occupation", value: `${occupancy}%`, sub: "Moyenne flotte", progress: occupancy },
                                        { label: "Flotte Active", value: agencyData?.buses.length, sub: "Bus opérationnels", color: "text-amber-600" }
                                    ].map((stat, i) => (
                                        <div key={i} className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="text-neutral-400 text-[10px] font-bold uppercase mb-2 tracking-widest">{stat.label}</div>
                                            <div className={`text-3xl font-black ${stat.color || 'text-neutral-900'}`}>{stat.value}</div>
                                            <div className="text-neutral-400 text-xs font-bold mt-2 italic">{stat.sub}</div>
                                            {stat.progress !== undefined && (
                                                <div className="w-full bg-neutral-100 h-1.5 rounded-full mt-4">
                                                    <div className="bg-primary-500 h-full rounded-full transition-all duration-1000" style={{ width: `${stat.progress}%` }}></div>
                                                </div>
                                            )}
                                        </div>
                                    ));
                                })()}
                            </div>

                            {/* Activity & Lists Section */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Notifications / Activity Feed */}
                                <div className="bg-white rounded-3xl shadow-sm border border-neutral-200 overflow-hidden flex flex-col">
                                    <div className="p-6 border-b border-neutral-100 flex justify-between items-center bg-red-50/30">
                                        <h3 className="font-bold text-lg text-red-700 flex items-center gap-2">
                                            <AlertCircle size={20} /> Alertes & Annulations
                                        </h3>
                                    </div>
                                    <div className="flex-1 overflow-y-auto max-h-[400px] divide-y divide-neutral-50">
                                        {(() => {
                                            const cancellations = (agencyData?.schedules || []).flatMap(s =>
                                                (s.Bookings || [])
                                                    .filter(b => b.status === 'cancelled')
                                                    .map(b => ({ ...b, schedule: s }))
                                            ).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

                                            if (cancellations.length === 0) {
                                                return (
                                                    <div className="p-10 text-center text-neutral-400 italic text-sm">
                                                        Aucune annulation récente.
                                                    </div>
                                                );
                                            }

                                            return cancellations.map(c => (
                                                <div key={c.id} className="p-4 hover:bg-red-50/10 transition-colors">
                                                    <div className="flex items-start gap-3">
                                                        <div className="mt-1 text-red-500">
                                                            <XCircle size={16} />
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-bold text-neutral-800">CANCELLATION : {c.Tickets?.[0]?.passengerName || 'Client'}</div>
                                                            <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-tight">
                                                                {c.schedule.Route?.origin} → {c.schedule.Route?.destination}
                                                            </div>
                                                            <div className="text-[10px] text-red-400 font-black mt-1 uppercase">
                                                                Libéré le {new Date(c.updatedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ));
                                        })()}
                                    </div>
                                </div>

                                <div className="bg-white rounded-3xl shadow-sm border border-neutral-200 overflow-hidden lg:col-span-1">
                                    <div className="p-6 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/50">
                                        <h3 className="font-bold text-lg">Prochains Départs</h3>
                                        <button onClick={() => setActiveTab('routes')} className="text-primary-600 text-sm font-bold flex items-center gap-1 hover:underline">Voir tout <ArrowRight size={14} /></button>
                                    </div>
                                    <div className="divide-y divide-neutral-50">
                                        {agencyData?.schedules.length > 0 ? (
                                            agencyData.schedules.slice(0, 4).map(s => (
                                                <div key={s.id} className="p-5 flex items-center justify-between hover:bg-neutral-50/50 transition-colors">
                                                    <div className="flex items-center gap-4">
                                                        <div className="bg-neutral-100 p-2.5 rounded-xl text-neutral-500">
                                                            <Clock size={18} />
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-sm text-neutral-800">{s.Route?.origin} → {s.Route?.destination}</div>
                                                            <div className="text-xs text-neutral-400 font-bold">{new Date(s.departureTime).toLocaleString('fr-FR', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <div className="text-right">
                                                            <div className="text-[10px] font-black text-primary-600 uppercase tracking-widest bg-primary-50 px-2 py-1 rounded-md border border-primary-100">
                                                                {s.Bookings?.reduce((sum, b) => sum + b.passengerCount, 0) || 0} Places
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => setSelectedScheduleForBookings(s)}
                                                            className="p-2 text-neutral-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                                                            title="Voir les réservations"
                                                        >
                                                            <Search size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-10 text-center text-neutral-400 italic text-sm">Aucun voyage programmé.</div>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-white rounded-3xl shadow-sm border border-neutral-200 overflow-hidden lg:col-span-1">
                                    <div className="p-6 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/50">
                                        <h3 className="font-bold text-lg">Ma Flotte</h3>
                                        <button onClick={() => setActiveTab('fleet')} className="text-primary-600 text-sm font-bold flex items-center gap-1 hover:underline">Gérer <ArrowRight size={14} /></button>
                                    </div>
                                    <div className="p-6 space-y-4">
                                        {agencyData?.buses.slice(0, 3).map(b => (
                                            <div key={b.id} className="flex items-center gap-4 p-4 bg-neutral-50 border border-neutral-100 rounded-2xl">
                                                <div className="w-12 h-12 bg-white text-primary-600 rounded-xl flex items-center justify-center shadow-sm border border-neutral-100">
                                                    <Bus size={22} />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="font-black text-neutral-800 tracking-tight">{b.plateNumber}</div>
                                                    <div className="text-[10px] text-neutral-400 uppercase font-black tracking-widest">{b.type} • {b.capacity} places</div>
                                                </div>
                                                <div className="flex gap-1.5">
                                                    {b.features.wifi && <div className="w-6 h-6 bg-white rounded-lg flex items-center justify-center text-neutral-400 border border-neutral-100" title="Wifi"><QrCode size={12} /></div>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div className="bg-white rounded-3xl shadow-sm border border-neutral-200 overflow-hidden">
                            <div className="p-8 border-b border-neutral-100 bg-neutral-50/50 flex justify-between items-center">
                                <div>
                                    <h3 className="text-xl font-black text-neutral-900">Journal des Transactions</h3>
                                    <p className="text-sm text-neutral-400 font-bold uppercase tracking-widest mt-1">Tous les tickets validés et payés</p>
                                </div>
                                <div className="bg-primary-50 px-4 py-2 rounded-xl border border-primary-100">
                                    <span className="text-primary-600 font-black">
                                        {agencyData?.schedules.reduce((sum, s) => sum + (s.Bookings?.filter(b => b.status === 'paid').length || 0), 0)} Transactions
                                    </span>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-neutral-50/50 border-b border-neutral-100">
                                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Date / Heure</th>
                                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Passager Principal</th>
                                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Trajet</th>
                                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Classe</th>
                                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-neutral-400">Montant</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-50">
                                        {(() => {
                                            const allPaidBookings = agencyData?.schedules.flatMap(s =>
                                                (s.Bookings || [])
                                                    .filter(b => b.status === 'paid')
                                                    .map(b => ({ ...b, schedule: s }))
                                            ).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

                                            if (allPaidBookings.length === 0) {
                                                return (
                                                    <tr>
                                                        <td colSpan="5" className="px-8 py-12 text-center text-neutral-400 italic font-medium">
                                                            Aucune transaction enregistrée pour le moment.
                                                        </td>
                                                    </tr>
                                                );
                                            }

                                            return allPaidBookings.map(b => (
                                                <tr key={b.id} className="hover:bg-neutral-50/30 transition-colors">
                                                    <td className="px-8 py-6">
                                                        <div className="font-bold text-neutral-900 uppercase text-xs">
                                                            {new Date(b.updatedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                                        </div>
                                                        <div className="text-[10px] text-neutral-400 font-black">{new Date(b.updatedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="font-black text-neutral-800 italic">{b.Tickets?.[0]?.passengerName || 'N/A'}</div>
                                                        <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-tighter">{b.passengerCount} Place(s) total</div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="flex items-center gap-2 font-bold text-neutral-700">
                                                            <span>{b.schedule.Route?.origin}</span>
                                                            <ArrowRight size={12} className="text-neutral-300" />
                                                            <span>{b.schedule.Route?.destination}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${b.travelClass === 'vip' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                                                            {b.travelClass}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-6">
                                                        <div className="font-black text-primary-600 text-lg">
                                                            {b.totalPrice.toLocaleString()} <span className="text-[10px]">FCFA</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ));
                                        })()}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'fleet' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-2xl font-black text-neutral-900">Gestion de la Flotte</h3>
                                <button
                                    onClick={() => {
                                        setShowBusForm(!showBusForm);
                                        setEditingBusId(null);
                                        setBusForm({ plateNumber: '', capacity: 70, type: 'classic', features: { wifi: false, ac: false, tv: false } });
                                    }}
                                    className="bg-primary-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary-600 transition-all shadow-lg shadow-primary-50"
                                >
                                    <Plus size={20} /> Ajouter un Bus
                                </button>
                            </div>

                            {showBusForm && (
                                <form onSubmit={handleAddBus} className="bg-white p-8 rounded-3xl border-2 border-primary-100 shadow-xl animate-in zoom-in-95 duration-200">
                                    <h4 className="font-black text-lg mb-6">{editingBusId ? 'Modifier le Véhicule' : 'Nouveau Véhicule'}</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Immatriculation</label>
                                            <input
                                                required
                                                type="text"
                                                placeholder="ex: LT 123 AB"
                                                className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl mt-1 outline-none focus:border-primary-500"
                                                value={busForm.plateNumber}
                                                onChange={e => setBusForm({ ...busForm, plateNumber: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Capacité (Places)</label>
                                            <input
                                                required
                                                type="number"
                                                className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl mt-1 outline-none focus:border-primary-500"
                                                value={busForm.capacity}
                                                onChange={e => setBusForm({ ...busForm, capacity: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Type de Bus</label>
                                            <select
                                                className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl mt-1 outline-none focus:border-primary-500"
                                                value={busForm.type}
                                                onChange={e => setBusForm({ ...busForm, type: e.target.value })}
                                            >
                                                <option value="classic">Classique</option>
                                                <option value="vip">VIP</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6 mb-8 bg-neutral-50 p-4 rounded-2xl border border-neutral-100">
                                        <span className="text-sm font-bold text-neutral-500">Équipements :</span>
                                        {['wifi', 'ac', 'tv'].map(feat => (
                                            <label key={feat} className="flex items-center gap-2 cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    className="w-5 h-5 accent-primary-500 rounded border-neutral-300"
                                                    checked={busForm.features[feat]}
                                                    onChange={e => setBusForm({ ...busForm, features: { ...busForm.features, [feat]: e.target.checked } })}
                                                />
                                                <span className="text-sm font-bold text-neutral-700 capitalize group-hover:text-primary-600 transition-colors">{feat}</span>
                                            </label>
                                        ))}
                                    </div>
                                    <div className="flex gap-3 justify-end">
                                        <button type="button" onClick={() => { setShowBusForm(false); setEditingBusId(null); }} className="px-6 py-3 font-bold text-neutral-400 hover:text-neutral-600">Annuler</button>
                                        <button type="submit" className="bg-neutral-900 text-white px-10 py-3 rounded-xl font-bold hover:bg-neutral-800 transition-all">
                                            {editingBusId ? 'Mettre à jour' : 'Enregistrer le Bus'}
                                        </button>
                                    </div>
                                </form>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {agencyData?.buses.map(bus => (
                                    <div key={bus.id} className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm relative group overflow-hidden">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center">
                                                <Bus size={24} />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingBusId(bus.id);
                                                        setBusForm({ plateNumber: bus.plateNumber, capacity: bus.capacity, type: bus.type, features: { ...bus.features } });
                                                        setShowBusForm(true);
                                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                                    }}
                                                    className="p-2 text-neutral-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                                                >
                                                    <Pencil size={16} title="Modifier" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteBus(bus.id)}
                                                    className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                >
                                                    <Trash2 size={16} title="Supprimer" />
                                                </button>
                                                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${bus.type === 'vip' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                                                    {bus.type}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-xl font-black text-neutral-900 mb-1">{bus.plateNumber}</div>
                                        <div className="text-xs text-neutral-400 font-bold mb-4 italic">{bus.capacity} places disponibles</div>
                                        <div className="flex gap-2 pt-4 border-t border-neutral-50">
                                            {bus.features.wifi && <span className="p-1 px-2 bg-neutral-50 text-neutral-400 rounded-lg text-[10px] font-bold">WIFI</span>}
                                            {bus.features.ac && <span className="p-1 px-2 bg-neutral-50 text-neutral-400 rounded-lg text-[10px] font-bold">AC</span>}
                                            {bus.features.tv && <span className="p-1 px-2 bg-neutral-50 text-neutral-400 rounded-lg text-[10px] font-bold">TV</span>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'routes' && (
                        <div className="space-y-12">
                            {/* Routes Management */}
                            <section className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-2xl font-black text-neutral-900">Trajets Desservis</h3>
                                    <button
                                        onClick={() => {
                                            setShowRouteForm(!showRouteForm);
                                            setEditingRouteId(null);
                                            setRouteForm({ origin: '', destination: '', estimatedDuration: '06 h' });
                                        }}
                                        className="bg-primary-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary-600 transition-all shadow-lg shadow-primary-50"
                                    >
                                        <Plus size={20} /> Nouveau Trajet
                                    </button>
                                </div>

                                {showRouteForm && (
                                    <form onSubmit={handleAddRoute} className="bg-white p-8 rounded-3xl border-2 border-primary-100 shadow-xl animate-in zoom-in-95 duration-200">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Départ (Ville)</label>
                                                <input
                                                    required
                                                    type="text"
                                                    placeholder="ex: Douala"
                                                    className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl mt-1 outline-none focus:border-primary-500"
                                                    value={routeForm.origin}
                                                    onChange={e => setRouteForm({ ...routeForm, origin: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Arrivée (Ville)</label>
                                                <input
                                                    required
                                                    type="text"
                                                    placeholder="ex: Yaoundé"
                                                    className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl mt-1 outline-none focus:border-primary-500"
                                                    value={routeForm.destination}
                                                    onChange={e => setRouteForm({ ...routeForm, destination: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Durée (ex: 06 h)</label>
                                                <input
                                                    required
                                                    type="text"
                                                    placeholder="ex: 06 h"
                                                    className="w-full h-12 px-4 bg-neutral-50 border border-neutral-200 rounded-xl mt-1 outline-none focus:border-primary-500"
                                                    value={routeForm.estimatedDuration}
                                                    onChange={e => setRouteForm({ ...routeForm, estimatedDuration: e.target.value })}
                                                />
                                            </div>
                                            <div className="flex items-end gap-3 md:col-span-3 justify-end">
                                                <button type="submit" className="bg-neutral-900 text-white h-12 px-10 rounded-xl font-bold hover:bg-neutral-800 transition-all">
                                                    {editingRouteId ? 'Mettre à jour' : 'Créer Trajet'}
                                                </button>
                                                <button type="button" onClick={() => { setShowRouteForm(false); setEditingRouteId(null); }} className="h-12 w-12 flex items-center justify-center text-neutral-400 hover:text-neutral-600"><XCircle /></button>
                                            </div>
                                        </div>
                                    </form>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {agencyData?.routes.map(r => (
                                        <div key={r.id} className="bg-white p-5 rounded-2xl border border-neutral-200 flex items-center justify-between hover:border-primary-200 transition-all">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-neutral-50 rounded-xl flex items-center justify-center text-neutral-400"><Map size={18} /></div>
                                                <div>
                                                    <div className="font-bold text-neutral-800">{r.origin} → {r.destination}</div>
                                                    <div className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Durée est. {r.estimatedDuration}</div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => {
                                                        setEditingRouteId(r.id);
                                                        setRouteForm({ origin: r.origin, destination: r.destination, estimatedDuration: r.estimatedDuration });
                                                        setShowRouteForm(true);
                                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                                    }}
                                                    className="p-2 text-neutral-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteRoute(r.id)}
                                                    className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Schedule / Travel Offers Management */}
                            <section className="space-y-6 pt-12 border-t border-neutral-200">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="text-2xl font-black text-neutral-900">Programmation des Voyages</h3>
                                        <p className="text-sm text-neutral-400">Publiez vos offres de voyage pour les voyageurs.</p>
                                    </div>
                                    <button
                                        onClick={() => setShowScheduleForm(!showScheduleForm)}
                                        className="bg-secondary-500 text-neutral-900 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-secondary-600 transition-all shadow-lg shadow-secondary-50"
                                    >
                                        <Calendar size={20} /> Programmer un Voyage
                                    </button>
                                </div>

                                {showScheduleForm && (
                                    <form onSubmit={handleCreateSchedule} className="bg-white p-10 rounded-[32px] border-2 border-secondary-400 shadow-2xl space-y-8 animate-in slide-in-from-bottom-4 duration-300">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Choisir le Trajet</label>
                                                <select
                                                    required
                                                    className="w-full h-14 px-4 bg-neutral-50 border border-neutral-200 rounded-2xl mt-1 outline-none focus:border-secondary-500"
                                                    value={scheduleForm.routeId}
                                                    onChange={e => setScheduleForm({ ...scheduleForm, routeId: e.target.value })}
                                                >
                                                    <option value="">Sélectionnez une ligne...</option>
                                                    {agencyData?.routes.map(r => <option key={r.id} value={r.id}>{r.origin} → {r.destination}</option>)}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Assigner un Bus</label>
                                                <select
                                                    required
                                                    className="w-full h-14 px-4 bg-neutral-50 border border-neutral-200 rounded-2xl mt-1 outline-none focus:border-secondary-500"
                                                    value={scheduleForm.busId}
                                                    onChange={e => setScheduleForm({ ...scheduleForm, busId: e.target.value })}
                                                >
                                                    <option value="">Sélectionnez un véhicule...</option>
                                                    {agencyData?.buses.map(b => <option key={b.id} value={b.id}>{b.plateNumber} ({b.type})</option>)}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Date & Heure de Départ</label>
                                                <input
                                                    required
                                                    type="datetime-local"
                                                    className="w-full h-14 px-4 bg-neutral-50 border border-neutral-200 rounded-2xl mt-1 outline-none focus:border-secondary-500"
                                                    value={scheduleForm.departureTime}
                                                    onChange={e => setScheduleForm({ ...scheduleForm, departureTime: e.target.value })}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Prix Classique (F)</label>
                                                    <input
                                                        required
                                                        type="number"
                                                        className="w-full h-14 px-4 bg-neutral-50 border border-neutral-200 rounded-2xl mt-1 outline-none focus:border-secondary-500"
                                                        value={scheduleForm.priceClassic}
                                                        onChange={e => setScheduleForm({ ...scheduleForm, priceClassic: e.target.value })}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Prix VIP (F)</label>
                                                    <input
                                                        required
                                                        type="number"
                                                        className="w-full h-14 px-4 bg-neutral-50 border border-neutral-200 rounded-2xl mt-1 outline-none focus:border-secondary-500"
                                                        value={scheduleForm.priceVip}
                                                        onChange={e => setScheduleForm({ ...scheduleForm, priceVip: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-4 justify-end">
                                            <button type="button" onClick={() => setShowScheduleForm(false)} className="px-8 font-bold text-neutral-400">Annuler</button>
                                            <button type="submit" className="bg-secondary-500 text-neutral-900 px-12 h-14 rounded-2xl font-black hover:bg-secondary-600 transition-all shadow-xl shadow-secondary-100">Publier l'offre de voyage</button>
                                        </div>
                                    </form>
                                )}

                                <div className="space-y-4">
                                    {agencyData?.schedules.map(s => (
                                        <div key={s.id} className="bg-white p-6 rounded-3xl border border-neutral-200 flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-md transition-all">
                                            <div className="flex items-center gap-6 flex-1">
                                                <div className="w-14 h-14 bg-neutral-50 rounded-2xl flex items-center justify-center text-primary-500">
                                                    <MapPin size={28} />
                                                </div>
                                                <div>
                                                    <div className="text-xl font-black text-neutral-900">{s.Route.origin} <ArrowRight className="inline mx-2 text-neutral-300" size={16} /> {s.Route.destination}</div>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-sm font-bold text-primary-600">{new Date(s.departureTime).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                                                        <span className="w-1 h-1 bg-neutral-300 rounded-full"></span>
                                                        <span className="text-xs text-neutral-400 font-bold uppercase">{s.Bus.plateNumber} ({s.Bus.type})</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-8 px-8 border-x border-neutral-50">
                                                <div className="text-center">
                                                    <div className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Classique</div>
                                                    <div className="text-lg font-black text-neutral-700">{s.priceClassic} F</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest">VIP</div>
                                                    <div className="text-lg font-black text-neutral-900">{s.priceVip} F</div>
                                                </div>
                                            </div>
                                            <button className="p-3 text-red-400 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={20} /></button>
                                        </div>
                                    ))}
                                    {agencyData?.schedules.length === 0 && (
                                        <div className="bg-white/50 border-2 border-dashed border-neutral-200 rounded-[32px] p-20 text-center">
                                            <Calendar className="mx-auto text-neutral-200 mb-4" size={60} />
                                            <p className="text-neutral-400 font-bold">Aucun voyage n'est programmé actuellement.</p>
                                        </div>
                                    )}
                                </div>
                            </section>
                        </div>
                    )}
                </div>

                {/* Bookings Modal */}
                {selectedScheduleForBookings && (
                    <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-8 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/50">
                                <div>
                                    <h3 className="font-black text-xl text-neutral-900">Réservations: {selectedScheduleForBookings.Route?.origin} → {selectedScheduleForBookings.Route?.destination}</h3>
                                    <p className="text-sm text-neutral-400 font-bold uppercase tracking-widest mt-1">
                                        {new Date(selectedScheduleForBookings.departureTime).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                                <button onClick={() => setSelectedScheduleForBookings(null)} className="p-3 text-neutral-400 hover:text-neutral-900 hover:bg-white rounded-2xl transition-all shadow-sm">
                                    <XCircle size={24} />
                                </button>
                            </div>
                            <div className="p-8 max-h-[60vh] overflow-y-auto">
                                {selectedScheduleForBookings.Bookings?.length > 0 ? (
                                    <div className="space-y-6">
                                        {selectedScheduleForBookings.Bookings.map((booking) => (
                                            <div key={booking.id} className="bg-neutral-50 rounded-2xl border border-neutral-100 p-5">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${booking.travelClass === 'vip' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}>
                                                            {booking.travelClass}
                                                        </div>
                                                        <span className="font-bold text-neutral-900">{booking.passengerCount} place(s)</span>
                                                    </div>
                                                    <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${booking.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                                        {booking.status === 'paid' ? 'Payé' : 'À régler'}
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    {booking.Tickets?.map((ticket, tIdx) => (
                                                        <div key={ticket.id} className="flex items-center gap-3 text-sm text-neutral-600 bg-white p-3 rounded-xl border border-neutral-100 shadow-sm">
                                                            <div className="w-8 h-8 bg-neutral-50 text-neutral-400 rounded-lg flex items-center justify-center text-[10px] font-bold">
                                                                {tIdx + 1}
                                                            </div>
                                                            <span className="font-bold text-neutral-800">{ticket.passengerName}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-12 text-center text-neutral-400 italic">Aucune réservation pour ce voyage.</div>
                                )}
                            </div>
                            <div className="p-8 bg-neutral-50/50 border-t border-neutral-100 flex justify-between items-center text-sm">
                                <span className="font-bold text-neutral-400 text-[10px] uppercase tracking-widest">Total Occupé</span>
                                <span className="font-black text-xl text-primary-600">
                                    {selectedScheduleForBookings.Bookings?.reduce((sum, b) => sum + b.passengerCount, 0) || 0} / {selectedScheduleForBookings.Bus?.capacity}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {isScannerOpen && (
                <QRScanner
                    onScanSuccess={(decodedText) => handleValidateTicket(null, decodedText)}
                    onScanFailure={(error) => console.debug(error)}
                    onClose={() => setIsScannerOpen(false)}
                />
            )}

            {validationResult?.success && (
                <AgencyTicketModal
                    validationData={validationResult.data}
                    onConfirmPayment={handleConfirmPayment}
                    onClose={() => setValidationResult(null)}
                />
            )}
        </div>
    );
};

export default AgencyDashboard;
