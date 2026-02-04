const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import models
db.User = require('./User')(sequelize, Sequelize);
db.Agency = require('./Agency')(sequelize, Sequelize);
db.Bus = require('./Bus')(sequelize, Sequelize);
db.Route = require('./Route')(sequelize, Sequelize);
db.Schedule = require('./Schedule')(sequelize, Sequelize);
db.Booking = require('./Booking')(sequelize, Sequelize);
db.Ticket = require('./Ticket')(sequelize, Sequelize);
db.Review = require('./Review')(sequelize, Sequelize);

// Define associations
// User <-> Agency
db.User.hasOne(db.Agency, { foreignKey: 'adminId' });
db.Agency.belongsTo(db.User, { foreignKey: 'adminId', as: 'admin' });

// Agency <-> Bus
db.Agency.hasMany(db.Bus, { foreignKey: 'agencyId' });
db.Bus.belongsTo(db.Agency, { foreignKey: 'agencyId' });

// Agency <-> Route
db.Agency.hasMany(db.Route, { foreignKey: 'agencyId' });
db.Route.belongsTo(db.Agency, { foreignKey: 'agencyId' });

// Route <-> Schedule
db.Route.hasMany(db.Schedule, { foreignKey: 'routeId' });
db.Schedule.belongsTo(db.Route, { foreignKey: 'routeId' });
db.Schedule.belongsTo(db.Bus, { foreignKey: 'busId' }); // A schedule uses a specific bus
db.Agency.hasMany(db.Schedule, { foreignKey: 'agencyId' });
db.Schedule.belongsTo(db.Agency, { foreignKey: 'agencyId' });

// Schedule <-> Booking
db.Schedule.hasMany(db.Booking, { foreignKey: 'scheduleId' });
db.Booking.belongsTo(db.Schedule, { foreignKey: 'scheduleId' });

// User <-> Booking
db.User.hasMany(db.Booking, { foreignKey: 'userId' });
db.Booking.belongsTo(db.User, { foreignKey: 'userId' });

// Booking <-> Ticket
db.Booking.hasMany(db.Ticket, { foreignKey: 'bookingId' });
db.Ticket.belongsTo(db.Booking, { foreignKey: 'bookingId' });

// 👇 AJOUT DES ASSOCIATIONS POUR LES AVIS (REVIEWS)
// User <-> Review
db.User.hasMany(db.Review, { foreignKey: 'userId' });
db.Review.belongsTo(db.User, { foreignKey: 'userId' }); // Important pour récupérer l'auteur de l'avis

// Agency <-> Review
db.Agency.hasMany(db.Review, { foreignKey: 'agencyId' });
db.Review.belongsTo(db.Agency, { foreignKey: 'agencyId' });

module.exports = db;
