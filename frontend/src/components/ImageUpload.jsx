import React, { useState } from 'react';
import { Camera, Loader2, UploadCloud, X } from 'lucide-react';
import { getImageUrl } from '../services/api';

const ImageUpload = ({ initialImage, onUploadSuccess, uploadFn, label = "Photo de profil", shape = "circle" }) => {
    const [preview, setPreview] = useState(getImageUrl(initialImage));
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validation
        if (!file.type.startsWith('image/')) {
            setError("Veuillez sélectionner une image valide.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("L'image est trop volumineuse (max 2MB).");
            return;
        }

        setError(null);
        setUploading(true);

        try {
            const formData = new FormData();
            formData.append('image', file);

            const response = await uploadFn(formData);
            const newUrl = response.data.url;

            setPreview(getImageUrl(newUrl));
            if (onUploadSuccess) onUploadSuccess(newUrl);
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'envoi.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="flex flex-col items-center gap-4">
            <div className="relative group">
                <div className={`
                    ${shape === 'circle' ? 'rounded-full' : 'rounded-3xl'} 
                    bg-neutral-100 border-4 border-white shadow-xl overflow-hidden 
                    w-32 h-32 flex items-center justify-center relative
                `}>
                    {preview ? (
                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-neutral-300">
                            <UploadCloud size={40} />
                        </div>
                    )}

                    {uploading && (
                        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center">
                            <Loader2 className="text-white animate-spin" size={32} />
                        </div>
                    )}

                    <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-all">
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} disabled={uploading} />
                        <div className="bg-white p-2.5 rounded-full shadow-lg scale-0 group-hover:scale-100 transition-all duration-200">
                            <Camera size={20} className="text-primary-600" />
                        </div>
                    </label>
                </div>
            </div>

            <div className="text-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block mb-1">{label}</span>
                {error && <span className="text-[10px] font-bold text-red-500">{error}</span>}
                {!error && !uploading && <span className="text-[10px] text-neutral-300 italic">PNG, JPG ou WEBP • Max 2MB</span>}
            </div>
        </div>
    );
};

export default ImageUpload;
