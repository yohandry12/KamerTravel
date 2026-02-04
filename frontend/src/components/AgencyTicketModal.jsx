import React from 'react';
import { X, CheckCircle, Clock, CreditCard, User, Armchair, MapPin, Calendar, ShieldCheck } from 'lucide-react';

const AgencyTicketModal = ({ validationData, onConfirmPayment, onClose }) => {
    if (!validationData) return null;

    const { status, paymentMethod, primaryPassenger, passengers, totalPrice, qrCodeToken } = validationData;

    return (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-md z-[120] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col border border-white">
                {/* Header */}
                <div className={`p-6 flex justify-between items-center border-b ${status === 'paid' ? 'bg-green-50/50 border-green-100' : 'bg-amber-50/50 border-amber-100'}`}>
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${status === 'paid' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                            <ShieldCheck size={24} />
                        </div>
                        <div>
                            <h3 className="font-black text-neutral-900 italic tracking-tight">Vérification Ticket</h3>
                            <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">Réf: {qrCodeToken?.slice(0, 8).toUpperCase()}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-neutral-200/50 rounded-full transition-colors text-neutral-400">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-8 space-y-6 flex-1 overflow-y-auto max-h-[70vh]">
                    {/* Status Badge */}
                    <div className={`p-4 rounded-2xl border-2 flex items-center gap-4 ${status === 'paid' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                        {status === 'paid' ? <CheckCircle className="text-green-500" /> : <Clock className="text-amber-500 animate-pulse" />}
                        <div>
                            <div className="font-black text-sm uppercase tracking-wider">{status === 'paid' ? 'Ticket Validé & Payé' : 'Vérification OK - Paiement Attendu'}</div>
                            <div className="text-xs opacity-70 font-medium">{status === 'paid' ? 'Embarquement autorisé' : 'Veuillez encaisser le montant'}</div>
                        </div>
                    </div>

                    {/* Passenger & Class */}
                    <div className="bg-neutral-50 p-5 rounded-3xl border border-neutral-100">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-neutral-400 shadow-sm border border-neutral-100">
                                <User size={24} />
                            </div>
                            <div>
                                <div className="text-[10px] text-neutral-400 font-black uppercase tracking-widest mb-0.5">Passager Principal</div>
                                <div className="font-black text-lg text-neutral-900 leading-none">{primaryPassenger}</div>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <div className="flex-1 bg-white p-3 rounded-xl border border-neutral-100">
                                <span className="text-[9px] text-neutral-400 font-black uppercase block mb-1">Passagers</span>
                                <span className="font-bold text-neutral-800">{passengers?.length || 1} Personne(s)</span>
                            </div>
                            <div className="flex-1 bg-white p-3 rounded-xl border border-neutral-100">
                                <span className="text-[9px] text-neutral-400 font-black uppercase block mb-1">Sièges</span>
                                <span className="font-bold text-neutral-800 uppercase">{passengers?.map(p => p.seatNumber).join(', ') || 'Libre'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="p-5 bg-neutral-900 rounded-3xl text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-12 -mt-12"></div>
                        <div className="flex justify-between items-center relative z-10">
                            <div>
                                <div className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-1">Montant à Encaisser</div>
                                <div className="text-3xl font-black italic">{totalPrice?.toLocaleString()} <span className="text-sm">FCFA</span></div>
                            </div>
                            <div className="text-right">
                                <div className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-1">Mode choisi</div>
                                <div className="bg-white/10 px-3 py-1 rounded-lg text-xs font-bold border border-white/10">
                                    {paymentMethod === 'mobile_money' ? 'OM/MTN📱' : 'Cash 🏢'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-neutral-100 bg-neutral-50/50">
                    {status !== 'paid' ? (
                        <button
                            onClick={() => onConfirmPayment(validationData.bookingId)}
                            className="w-full h-14 bg-primary-600 text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-primary-700 transition-all active:scale-95 shadow-xl shadow-primary-500/20"
                        >
                            <CreditCard size={20} /> Confirmer Paiement & Embarquement
                        </button>
                    ) : (
                        <button
                            onClick={onClose}
                            className="w-full h-14 bg-neutral-900 text-white rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all active:scale-95"
                        >
                            Terminer
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AgencyTicketModal;
