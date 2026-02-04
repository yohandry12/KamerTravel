import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, Share2, MapPin, Calendar, Clock, User, Armchair, ShieldCheck, CreditCard } from 'lucide-react';

const TicketModal = ({ booking, onClose }) => {
    if (!booking) return null;

    const schedule = booking.Schedule;
    const departureDate = new Date(schedule?.departureTime);
    const arrivalDate = new Date(schedule?.arrivalTimeEst);

    return (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-md max-h-[92vh] rounded-[32px] md:rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col">
                {/* Header */}
                <div className="p-5 md:p-6 flex justify-between items-center border-b border-neutral-100 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 md:w-10 md:h-10 bg-primary-50 rounded-lg md:rounded-xl flex items-center justify-center text-primary-600">
                            <ShieldCheck size={20} className="md:w-6 md:h-6" />
                        </div>
                        <div>
                            <h3 className="font-black text-neutral-900 italic tracking-tight text-sm md:text-base">Détails du Ticket</h3>
                            <p className="text-[9px] md:text-[10px] text-neutral-400 font-bold uppercase tracking-widest">Référence: {booking.qrCodeToken?.slice(0, 8).toUpperCase()}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded-full transition-colors text-neutral-400">
                        <X size={20} className="md:w-6 md:h-6" />
                    </button>
                </div>

                {/* Ticket Content */}
                <div className="flex-1 overflow-y-auto p-5 md:p-8 scrollbar-thin scrollbar-thumb-neutral-200 scrollbar-track-transparent">
                    {/* QR Code Section */}
                    <div className="bg-neutral-50 p-6 md:p-8 rounded-[28px] md:rounded-[32px] flex flex-col items-center mb-6 md:mb-8 border border-neutral-100 relative">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 py-1 rounded-full border border-neutral-100 text-[10px] font-black uppercase tracking-widest text-primary-600 shadow-sm whitespace-nowrap">
                            Scan à l'embarquement
                        </div>
                        <div className="bg-white p-3 md:p-4 rounded-xl md:rounded-2xl shadow-xl mb-4 border border-neutral-100">
                            <QRCodeSVG
                                value={booking.qrCodeToken}
                                size={140}
                                level="H"
                                includeMargin={true}
                                className="md:w-[180px] md:h-[180px]"
                            />
                        </div>
                        <p className="text-[11px] md:text-xs text-neutral-400 font-medium text-center leading-relaxed">Présentez ce code à l'agent de l'agence <br /><span className="font-black text-neutral-900 uppercase tracking-tight">{schedule?.Agency?.name}</span></p>
                    </div>

                    {/* Trip Info Card */}
                    <div className="space-y-4 md:space-y-6">
                        <div className="flex items-center gap-4 md:gap-6 bg-neutral-900 p-5 md:p-6 rounded-2xl md:rounded-3xl text-white relative overflow-hidden shadow-xl shadow-neutral-950/20">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-12 -mt-12"></div>
                            <div className="flex-1 text-center border-r border-white/10 pr-4">
                                <div className="text-[9px] md:text-[10px] text-white/40 font-black uppercase mb-1">{schedule?.Route?.origin}</div>
                                <div className="text-xl md:text-2xl font-black italic tracking-tighter">{departureDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>

                            </div>
                            <div className="flex-1 text-center pl-4">
                                <div className="text-[9px] md:text-[10px] text-white/40 font-black uppercase mb-1">{schedule?.Route?.destination}</div>
                                <div className="text-xl md:text-2xl font-black italic text-white/60 tracking-tighter italic">{arrivalDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100">
                                <div className="flex items-center gap-2 text-neutral-400 mb-1">
                                    <Calendar size={14} />
                                    <span className="text-[10px] font-black uppercase">Date</span>
                                </div>
                                <div className="font-bold text-neutral-800 text-sm">
                                    {departureDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </div>
                            </div>
                            <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100">
                                <div className="flex items-center gap-2 text-neutral-400 mb-1">
                                    <Armchair size={14} />
                                    <span className="text-[10px] font-black uppercase">Classe / Sièges</span>
                                </div>
                                <div className="font-bold text-neutral-800 text-sm uppercase">
                                    {booking.travelClass} • {booking.passengerCount} Place(s)
                                </div>
                            </div>
                        </div>

                        {/* Passenger List */}
                        <div className="bg-neutral-50 rounded-2xl border border-neutral-100 divide-y divide-neutral-200/50">
                            <div className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-neutral-400">Liste des Passagers</div>
                            {(booking.Tickets || []).map((t, idx) => (
                                <div key={t.id || idx} className="p-4 flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-neutral-400 shadow-sm border border-neutral-100">
                                            <User size={16} />
                                        </div>
                                        <div className="font-bold text-neutral-800 text-sm">{t.passengerName}</div>
                                    </div>
                                    <div className="bg-white px-3 py-1 rounded-lg border border-neutral-100 text-xs font-black text-primary-600 shadow-sm">
                                        Siège {t.seatNumber || (idx + 1)}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Boarding Note */}
                        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex items-start gap-3">
                            <Clock size={16} className="text-amber-600 mt-0.5" />
                            <div>
                                <div className="text-[10px] text-amber-600 font-black uppercase tracking-widest">Heure limite d'embarquement</div>
                                <div className="font-bold text-amber-700 text-sm">
                                    {new Date(new Date(schedule?.departureTime).getTime() - 30 * 60000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                                <p className="text-[10px] text-amber-600/70 font-medium">Veuillez vous présenter 30 minutes avant le départ.</p>
                            </div>
                        </div>

                        <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-primary-600 shadow-sm">
                                    <CreditCard size={18} />
                                </div>
                                <div>
                                    <div className="text-[10px] text-neutral-400 font-black uppercase">Paiement via {booking.paymentMethod === 'mobile_money' ? 'Mobile Money' : 'Agence'}</div>
                                    <div className="font-bold text-neutral-800 text-sm">{booking.status === 'paid' ? 'Transaction Confirmée' : 'Paiement attendu'}</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-[20px] font-black text-primary-600">{(booking.totalPrice || 0).toLocaleString()} <span className="text-xs">F</span></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-5 md:p-6 border-t border-neutral-100 flex gap-3 md:gap-4 bg-white flex-shrink-0">
                    <button className="flex-1 h-12 md:h-14 bg-neutral-900 text-white rounded-xl md:rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all active:scale-95 shadow-lg shadow-neutral-900/10">
                        <Download size={18} className="md:w-5 md:h-5" /> <span className="text-sm md:text-base">Télécharger PDF</span>
                    </button>
                    <button className="w-12 h-12 md:w-14 md:h-14 bg-neutral-50 text-neutral-400 rounded-xl md:rounded-2xl flex items-center justify-center hover:bg-neutral-100 transition-all active:scale-95 border border-neutral-100">
                        <Share2 size={18} className="md:w-5 md:h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TicketModal;
