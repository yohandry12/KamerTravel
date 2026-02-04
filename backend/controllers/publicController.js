const db = require('../models');
const { Op } = require('sequelize');
const Agency = db.Agency;
const Schedule = db.Schedule;
const Route = db.Route;
const Bus = db.Bus;

exports.getAgencies = async (req, res) => {
    try {
        const agencies = await Agency.findAll({
            include: [
                {
                    model: Schedule,
                    where: {
                        departureTime: { [Op.gt]: new Date() }
                    },
                    required: false
                }
            ]
        });

        // Map to include trip count
        const results = agencies.map(agency => {
            const data = agency.toJSON();
            data.tripCount = data.Schedules?.length || 0;
            delete data.Schedules; // We don't need the full schedule objects here
            return data;
        });

        res.json(results);
    } catch (error) {
        console.error("Error fetching public agencies:", error);
        res.status(500).json({ message: "Error fetching agencies", error: error.message });
    }
};

exports.getAgencySchedules = async (req, res) => {
    try {
        const { id } = req.params;

        const schedules = await Schedule.findAll({
            where: {
                agencyId: id,
                departureTime: { [Op.gt]: new Date() }
            },
            include: [
                { model: Route },
                { model: Bus },
                { model: Agency }
            ],
            order: [['departureTime', 'ASC']]
        });

        res.json(schedules);
    } catch (error) {
        console.error("Error fetching agency schedules:", error);
        res.status(500).json({ message: "Error fetching schedules", error: error.message });
    }
};
