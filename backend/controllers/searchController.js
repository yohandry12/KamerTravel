const db = require('../models');
const Schedule = db.Schedule;
const Route = db.Route;
const Agency = db.Agency;
const Bus = db.Bus;
const { Op } = require('sequelize');

exports.searchSchedules = async (req, res) => {
    try {
        const { from, to, date, passengers } = req.query;

        // Basic filtering conditions
        let whereConditions = {};

        // Filter by date (Start of day to End of day)
        if (date) {
            const searchDate = new Date(date);
            const nextDay = new Date(searchDate);
            nextDay.setDate(searchDate.getDate() + 1);

            whereConditions.departureTime = {
                [Op.gte]: searchDate,
                [Op.lt]: nextDay
            };
        }

        // Find schedules matching criteria
        const schedules = await Schedule.findAll({
            where: whereConditions,
            include: [
                {
                    model: Route,
                    where: {
                        ...(from && { origin: { [Op.like]: `%${from}%` } }),
                        ...(to && { destination: { [Op.like]: `%${to}%` } })
                    }
                },
                {
                    model: Bus,
                    include: [{ model: Agency }]
                },
                {
                    model: Agency // Direct association for newer records
                }
            ],
            order: [['departureTime', 'ASC']]
        });

        // Map to ensure direct .Agency exists (fallback to .Bus.Agency for legacy)
        const results = schedules.map(s => {
            const offer = s.toJSON();
            if (!offer.Agency && offer.Bus && offer.Bus.Agency) {
                offer.Agency = offer.Bus.Agency;
            }
            return offer;
        });

        res.json(results);
    } catch (error) {
        console.error("Error searching schedules:", error);
        res.status(500).json({ message: "Error searching schedules", error: error.message });
    }
};
