const db = require('../models');
const { Op } = require('sequelize');
const Booking = db.Booking;
const Ticket = db.Ticket;
const Schedule = db.Schedule;
const User = db.User;
const Route = db.Route;
const Bus = db.Bus;
const Agency = db.Agency;
const crypto = require('crypto');

exports.createBooking = async (req, res) => {
    const t = await db.sequelize.transaction();
    try {
        const { scheduleId, passengers, travelClass } = req.body;
        const { id: userId, role } = req.user; // From auth middleware

        // 0. Only travelers can book
        if (role !== 'traveler') {
            await t.rollback();
            return res.status(403).json({ message: "Seuls les voyageurs peuvent effectuer des réservations." });
        }

        // 1. Fetch Schedule to check price and capacity
        const schedule = await Schedule.findByPk(scheduleId);
        if (!schedule) {
            await t.rollback();
            return res.status(404).json({ message: "Schedule not found" });
        }

        // 2. Calculate Total Price based on selected class
        const selectedClass = travelClass === 'vip' ? 'vip' : 'classic';
        const pricePerPerson = selectedClass === 'vip' ? schedule.priceVip : schedule.priceClassic;

        if (!pricePerPerson) {
            await t.rollback();
            return res.status(400).json({ message: `Ce trajet ne propose pas de tarif ${selectedClass}` });
        }

        const totalPrice = pricePerPerson * passengers.length;

        // 3. Generate QR Token
        const qrCodeToken = crypto.randomUUID();

        // 4. Create Booking
        const { paymentMethod = 'agency' } = req.body;
        const bookingStatus = paymentMethod === 'agency' ? 'confirmed' : 'pending';

        const booking = await Booking.create({
            userId,
            scheduleId,
            status: bookingStatus,
            paymentMethod,
            paymentStatus: 'pending',
            qrCodeToken,
            totalPrice,
            passengerCount: passengers.length,
            travelClass: selectedClass
        }, { transaction: t });

        // 5. Create Tickets for each passenger
        const ticketPromises = passengers.map(p => {
            return Ticket.create({
                bookingId: booking.id,
                passengerName: p.fullName, // Expecting { fullName: "..." }
                status: 'valid'
            }, { transaction: t });
        });

        await Promise.all(ticketPromises);

        await t.commit();

        res.status(201).json({
            message: "Booking created successfully",
            bookingId: booking.id,
            qrToken: qrCodeToken,
            amountDue: totalPrice
        });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: "Error creating booking", error: error.message });
    }
};

exports.getBookingDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await Booking.findByPk(id, {
            include: [
                { model: Ticket },
                { model: Schedule, include: [db.Route, db.Bus, db.Agency] }
            ]
        });

        if (!booking) return res.status(404).json({ message: "Booking not found" });

        // Security check: only owner or admin can view
        if (booking.userId !== req.user.id && req.user.role !== 'super_admin') {
            return res.status(403).json({ message: "Unauthorized" });
        }

        res.json(booking);
    } catch (error) {
        res.status(500).json({ message: "Error fetching booking", error: error.message });
    }
};

exports.validateTicket = async (req, res) => {
    try {
        const { qrToken } = req.body;

        const booking = await Booking.findOne({
            where: {
                qrCodeToken: {
                    [Op.like]: `${qrToken}%`
                }
            },
            include: [{ model: Ticket }]
        });

        if (!booking) {
            return res.status(400).json({ valid: false, message: "Ticket introuvable ou code invalide" });
        }

        // Check status
        if (booking.status === 'paid' || booking.status === 'completed') {
            return res.status(400).json({
                valid: false,
                message: "Ticket already used/paid",
                timestamp: booking.updatedAt
            });
        }

        if (booking.status === 'cancelled') {
            return res.status(400).json({ valid: false, message: "Booking was cancelled" });
        }

        // If status is 'confirmed', it is valid for payment/boarding
        res.json({
            valid: true,
            bookingId: booking.id,
            passengerCount: booking.passengerCount,
            totalPrice: booking.totalPrice,
            status: booking.status,
            paymentMethod: booking.paymentMethod,
            primaryPassenger: booking.Tickets[0]?.passengerName || "N/A",
            passengers: booking.Tickets,
            message: "Ticket Valid. Proceed to payment."
        });

    } catch (error) {
        res.status(500).json({ message: "Error validating ticket", error: error.message });
    }
};

exports.confirmPayment = async (req, res) => {
    try {
        const { bookingId } = req.body;

        const booking = await Booking.findByPk(bookingId);
        if (!booking) return res.status(404).json({ message: "Booking not found" });

        booking.status = 'paid';
        await booking.save();

        res.json({ success: true, message: "Payment confirmed. Boarding authorized." });
    } catch (error) {
        res.status(500).json({ message: "Error confirming payment", error: error.message });
    }
}

exports.getTravelerBookings = async (req, res) => {
    try {
        const userId = req.user.id;
        const bookings = await Booking.findAll({
            where: { userId },
            include: [
                { model: Ticket },
                {
                    model: Schedule,
                    include: [
                        { model: Route },
                        { model: Bus },
                        { model: Agency }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(bookings);
    } catch (error) {
        console.error("Error fetching traveler bookings:", error);
        res.status(500).json({ message: "Erreur lors de la récupération de vos réservations." });
    }
};

exports.cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await Booking.findByPk(id);

        if (!booking) return res.status(404).json({ message: "Réservation introuvable." });

        // Security check: only owner can cancel
        if (booking.userId !== req.user.id) {
            return res.status(403).json({ message: "Vous n'êtes pas autorisé à annuler cette réservation." });
        }

        // Only "confirmed" (pending payment at agency) can be cancelled by traveler
        // Note: paid or already cancelled bookings shouldn't be touched by the traveler here
        if (booking.status !== 'confirmed') {
            return res.status(400).json({ message: "Seules les réservations en attente de paiement à l'agence peuvent être annulées." });
        }

        booking.status = 'cancelled';
        await booking.save();

        res.json({ success: true, message: "Réservation annulée avec succès." });
    } catch (error) {
        res.status(500).json({ message: "Erreur lors de l'annulation", error: error.message });
    }
};
