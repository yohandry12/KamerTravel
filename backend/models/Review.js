// models/Review.js
module.exports = (sequelize, DataTypes) => {
  const Review = sequelize.define('Review', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    agencyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Agencies',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5,
        isInt: true
      }
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: [0, 500]
      }
    }
  }, {
    timestamps: true,
    indexes: [
      { fields: ['agencyId'] },
      { unique: true, fields: ['userId', 'agencyId'] }
    ]
  });

  // --- OPTIMISATION : Calcul automatique de la moyenne ---
  const updateAgencyStats = async (agencyId) => {
    try {
      const stats = await Review.findOne({
        where: { agencyId },
        attributes: [
          [sequelize.fn('COUNT', sequelize.col('id')), 'totalReviews'],
          [sequelize.fn('AVG', sequelize.col('rating')), 'averageRating']
        ],
        raw: true
      });

      const count = stats?.totalReviews ? parseInt(stats.totalReviews, 10) : 0;
      const avg = stats?.averageRating ? parseFloat(stats.averageRating).toFixed(1) : 0.0;

      // Récupérer Agency depuis sequelize.models pour éviter l'import circulaire
      const Agency = sequelize.models.Agency;
      if (Agency) {
        await Agency.update(
          { averageRating: avg, totalReviews: count },
          { where: { id: agencyId } }
        );
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour des stats agence:", error);
    }
  };

  // Hooks
  Review.afterCreate((review) => updateAgencyStats(review.agencyId));
  Review.afterUpdate((review) => updateAgencyStats(review.agencyId));
  Review.afterDestroy((review) => updateAgencyStats(review.agencyId));

  return Review;
};