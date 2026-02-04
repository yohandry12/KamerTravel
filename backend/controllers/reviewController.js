// controllers/reviewController.js
const Review = require('../models/Review');
const User = require('../models/User'); // Pour afficher le nom de l'auteur
const Agency = require('../models/Agency');

exports.addReview = async (req, res) => {
    try {
        const userId = req.user.id; // Supposant que le middleware auth ajoute user à req
        const { agencyId, rating, comment } = req.body;

        // 1. Validation basique
        if (!agencyId || !rating) {
            return res.status(400).json({ message: "L'ID de l'agence et la note sont requis." });
        }

        // 2. Vérifier si l'agence existe
        const agency = await Agency.findByPk(agencyId);
        if (!agency) {
            return res.status(404).json({ message: "Agence introuvable." });
        }

        // 3. Création ou Mise à jour (Upsert)
        // On cherche si un avis existe déjà pour ce user/agence
        const existingReview = await Review.findOne({ where: { userId, agencyId } });

        if (existingReview) {
            // Mise à jour
            existingReview.rating = rating;
            existingReview.comment = comment;
            await existingReview.save();
            return res.status(200).json({ message: "Votre avis a été mis à jour.", data: existingReview });
        } else {
            // Création
            const newReview = await Review.create({
                userId,
                agencyId,
                rating,
                comment
            });
            return res.status(201).json({ message: "Avis ajouté avec succès.", data: newReview });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur lors de l'ajout de l'avis." });
    }
};

exports.getAgencyReviews = async (req, res) => {
    try {
        const { agencyId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const { count, rows } = await Review.findAndCountAll({
            where: { agencyId },
            limit: limit,
            offset: offset,
            order: [['createdAt', 'DESC']], // Les plus récents en premier
            include: [
                {
                    model: User,
                    attributes: ['id', 'firstName', 'lastName', 'avatarUrl'] // On ne renvoie pas le mot de passe !
                }
            ]
        });

        res.status(200).json({
            totalItems: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            reviews: rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur lors de la récupération des avis." });
    }
};

exports.deleteReview = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const review = await Review.findByPk(id);

        if (!review) {
            return res.status(404).json({ message: "Avis introuvable." });
        }

        // Vérifier que c'est bien l'auteur qui supprime (ou un admin)
        if (review.userId !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Non autorisé." });
        }

        await review.destroy();
        res.status(200).json({ message: "Avis supprimé." });

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur." });
    }
};