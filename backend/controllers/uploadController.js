const db = require('../models');
const User = db.User;
const Agency = db.Agency;

exports.uploadProfileImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Aucun fichier téléchargé." });
        }

        const userId = req.user.id;
        const fileUrl = `/uploads/${req.file.filename}`;

        // Update user record
        await User.update({ avatarUrl: fileUrl }, { where: { id: userId } });

        res.json({
            message: "Photo de profil mise à jour.",
            url: fileUrl
        });
    } catch (error) {
        console.error("Upload error:", error);
        res.status(500).json({ message: "Erreur lors de l'upload.", error: error.message });
    }
};

exports.uploadAgencyLogo = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Aucun fichier téléchargé." });
        }

        const adminId = req.user.id;
        const fileUrl = `/uploads/${req.file.filename}`;

        const agency = await Agency.findOne({ where: { adminId } });
        if (!agency) {
            return res.status(404).json({ message: "Agence non trouvée." });
        }

        await agency.update({ logoUrl: fileUrl });

        res.json({
            message: "Logo de l'agence mis à jour.",
            url: fileUrl
        });
    } catch (error) {
        console.error("Logo upload error:", error);
        res.status(500).json({ message: "Erreur lors de l'upload du logo.", error: error.message });
    }
};
