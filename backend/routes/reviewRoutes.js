// routes/reviewRoutes.js
const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const authMiddleware = require("../middleware/authMiddleware");

// POST /api/reviews : Ajouter ou modifier un avis (Nécessite connexion)
router.post("/", authMiddleware, reviewController.addReview);

// GET /api/reviews/agency/:agencyId : Lire les avis d'une agence (Public)
router.get("/agency/:agencyId", reviewController.getAgencyReviews);

// DELETE /api/reviews/:id : Supprimer un avis (Nécessite connexion)
router.delete("/:id", authMiddleware, reviewController.deleteReview);

module.exports = router;
