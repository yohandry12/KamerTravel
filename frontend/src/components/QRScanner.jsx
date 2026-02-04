import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Camera, X } from 'lucide-react';

const QRScanner = ({ onScanSuccess, onScanFailure, onClose }) => {
    const scannerRef = useRef(null);

    useEffect(() => {
        const scanner = new Html5QrcodeScanner(
            "qr-reader",
            {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0
            },
            /* verbose= */ false
        );

        scanner.render(onScanSuccess, onScanFailure);

        return () => {
            scanner.clear().catch(error => {
                console.error("Failed to clear html5QrcodeScanner. ", error);
            });
        };
    }, [onScanSuccess, onScanFailure]);

    return (
        <div className="fixed inset-0 bg-neutral-900/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl relative">
                <div className="p-6 border-b border-neutral-100 flex justify-between items-center bg-neutral-50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600">
                            <Camera size={20} />
                        </div>
                        <h3 className="font-black text-neutral-900 tracking-tight italic">Scanner de Ticket</h3>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-neutral-200 rounded-full transition-colors text-neutral-400">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-4">
                    <div id="qr-reader" className="w-full rounded-2xl overflow-hidden border-4 border-neutral-100 shadow-inner"></div>
                </div>

                <div className="p-6 bg-neutral-50 text-center">
                    <p className="text-xs text-neutral-400 font-bold uppercase tracking-widest leading-none">Veuillez centrer le code QR dans le carré</p>
                </div>
            </div>
        </div>
    );
};

export default QRScanner;
