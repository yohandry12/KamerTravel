const db = require('../models');
const User = db.User;
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    const t = await db.sequelize.transaction();
    try {
        const { email, password, firstName, lastName, phone, role, agencyName } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            await t.rollback();
            return res.status(400).json({ message: "Email already in use." });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            email,
            password_hash: hashedPassword,
            firstName,
            lastName,
            phone,
            role: role || 'traveler'
        }, { transaction: t });

        // If role is agency_admin, create the agency
        if (role === 'agency_admin') {
            if (!agencyName) {
                await t.rollback();
                return res.status(400).json({ message: "Agency name is required for agency admin registration." });
            }
            await db.Agency.create({
                name: agencyName,
                adminId: user.id
            }, { transaction: t });
        }

        await t.commit();
        res.status(201).json({
            message: "User registered successfully",
            userId: user.id,
            role: user.role
        });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: "Error registering user", error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        // Check password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ message: "Invalid password." });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'secret_key_change_me',
            { expiresIn: '24h' }
        );

        // Include Agency info if agency_admin
        let agency = null;
        if (user.role === 'agency_admin') {
            agency = await db.Agency.findOne({ where: { adminId: user.id } });
        }

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName,
                avatarUrl: user.avatarUrl,
                Agency: agency
            }
        });

    } catch (error) {
        res.status(500).json({ message: "Error logging in", error: error.message });
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        let agency = null;
        if (user.role === 'agency_admin') {
            agency = await db.Agency.findOne({ where: { adminId: user.id } });
        }

        res.json({
            id: user.id,
            email: user.email,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName,
            avatarUrl: user.avatarUrl,
            Agency: agency
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching user data", error: error.message });
    }
};
