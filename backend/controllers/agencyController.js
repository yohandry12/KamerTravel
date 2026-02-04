const db = require('../models');
const Agency = db.Agency;
const Bus = db.Bus;
const Route = db.Route;
const Schedule = db.Schedule;

// --- Agency Management ---

exports.createAgency = async (req, res) => {
    try {
        const { name, logoUrl, contactInfo } = req.body;
        // Assuming req.user is set by auth middleware and is an agency admin
        // For now, we take adminId from body or middleware
        const adminId = req.user?.id || req.body.adminId;

        const agency = await Agency.create({
            name,
            logoUrl,
            contactInfo,
            adminId
        });
        res.status(201).json(agency);
    } catch (error) {
        console.error("Error creating agency:", error);
        res.status(500).json({ message: "Error creating agency", error: error.message });
    }
};

exports.getAgencyData = async (req, res) => {
    try {
        const adminId = req.user.id;
        const agency = await Agency.findOne({
            where: { adminId },
            include: [
                { model: Bus },
                { model: Route },
                {
                    model: Schedule,
                    include: [
                        { model: Route },
                        { model: Bus },
                        {
                            model: db.Booking,
                            include: [{ model: db.Ticket }]
                        }
                    ]
                }
            ]
        });

        if (!agency) return res.status(404).json({ message: "Agency not found for this user." });

        // We return an object structure expected by the frontend
        res.json({
            agency: {
                id: agency.id,
                name: agency.name,
                logoUrl: agency.logoUrl,
                contactInfo: agency.contactInfo
            },
            buses: agency.Buses || [],
            routes: agency.Routes || [],
            schedules: agency.Schedules || []
        });
    } catch (error) {
        console.error("Error fetching agency data:", error);
        res.status(500).json({ message: "Error fetching agency data", error: error.message });
    }
};

exports.getMyAgency = async (req, res) => {
    try {
        const adminId = req.user.id;
        const agency = await Agency.findOne({ where: { adminId } });
        if (!agency) return res.status(404).json({ message: "Agency not found for this user." });
        res.json(agency);
    } catch (error) {
        console.error("Error fetching agency:", error);
        res.status(500).json({ message: "Error fetching agency", error: error.message });
    }
};

// --- Bus Management ---

exports.createBus = async (req, res) => {
    try {
        const { plateNumber, capacity, type, features } = req.body;
        const adminId = req.user.id;

        const agency = await Agency.findOne({ where: { adminId } });
        if (!agency) return res.status(404).json({ message: "Agency not found." });

        const bus = await Bus.create({
            plateNumber,
            capacity,
            type,
            features,
            agencyId: agency.id
        });
        res.status(201).json(bus);
    } catch (error) {
        console.error("Error adding bus:", error);
        res.status(500).json({ message: "Error adding bus", error: error.message });
    }
};

// --- Route Management ---

exports.createRoute = async (req, res) => {
    try {
        const { origin, destination, estimatedDuration } = req.body;
        const adminId = req.user.id;

        const agency = await Agency.findOne({ where: { adminId } });
        if (!agency) return res.status(404).json({ message: "Agency not found." });

        const route = await Route.create({
            origin,
            destination,
            estimatedDuration,
            agencyId: agency.id
        });
        res.status(201).json(route);
    } catch (error) {
        console.error("Error adding route:", error);
        res.status(500).json({ message: "Error adding route", error: error.message });
    }
};

// --- Schedule Management ---

exports.createSchedule = async (req, res) => {
    try {
        const { departureTime, arrivalTimeEst, priceVip, priceClassic, routeId, busId } = req.body;
        const adminId = req.user.id;

        const agency = await Agency.findOne({ where: { adminId } });
        if (!agency) return res.status(404).json({ message: "Agency not found." });

        // Calculate arrival time based on route duration if not provided
        let arrival = arrivalTimeEst;
        if (!arrival) {
            const route = await Route.findByPk(routeId);
            const departureDate = new Date(departureTime);

            // Extract numbers from duration string like "06 h" or "6h"
            const durationMatch = route.estimatedDuration?.match(/\d+/);
            const hours = durationMatch ? parseInt(durationMatch[0]) : 6; // Default to 6 if parsing fails

            arrival = new Date(departureDate.getTime() + hours * 60 * 60 * 1000);
        }

        const schedule = await Schedule.create({
            departureTime,
            arrivalTimeEst: arrival,
            priceVip,
            priceClassic,
            routeId,
            busId,
            agencyId: agency.id
        });

        res.status(201).json(schedule);
    } catch (error) {
        res.status(500).json({ message: "Error creating schedule", error: error.message });
    }
};

exports.updateBus = async (req, res) => {
    try {
        const { id } = req.params;
        const { plateNumber, capacity, type, features } = req.body;
        const adminId = req.user.id;

        const agency = await Agency.findOne({ where: { adminId } });
        const bus = await Bus.findOne({ where: { id, agencyId: agency.id } });

        if (!bus) return res.status(404).json({ message: "Bus non trouvé ou non autorisé." });

        await bus.update({ plateNumber, capacity, type, features });
        res.json(bus);
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la mise à jour du bus", error: error.message });
    }
};

exports.deleteBus = async (req, res) => {
    try {
        const { id } = req.params;
        const adminId = req.user.id;

        const agency = await Agency.findOne({ where: { adminId } });
        const bus = await Bus.findOne({ where: { id, agencyId: agency.id } });

        if (!bus) return res.status(404).json({ message: "Bus non trouvé ou non autorisé." });

        await bus.destroy();
        res.json({ message: "Bus supprimé avec succès." });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la suppression du bus", error: error.message });
    }
};

exports.updateRoute = async (req, res) => {
    try {
        const { id } = req.params;
        const { origin, destination, estimatedDuration } = req.body;
        const adminId = req.user.id;

        const agency = await Agency.findOne({ where: { adminId } });
        const route = await Route.findOne({ where: { id, agencyId: agency.id } });

        if (!route) return res.status(404).json({ message: "Trajet non trouvé ou non autorisé." });

        await route.update({ origin, destination, estimatedDuration });
        res.json(route);
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la mise à jour du trajet", error: error.message });
    }
};

exports.deleteRoute = async (req, res) => {
    try {
        const { id } = req.params;
        const adminId = req.user.id;

        const agency = await Agency.findOne({ where: { adminId } });
        const route = await Route.findOne({ where: { id, agencyId: agency.id } });

        if (!route) return res.status(404).json({ message: "Trajet non trouvé ou non autorisé." });

        await route.destroy();
        res.json({ message: "Trajet supprimé avec succès." });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de la suppression du trajet", error: error.message });
    }
};
