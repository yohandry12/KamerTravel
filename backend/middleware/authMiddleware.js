const jwt = require('jsonwebtoken');
const db = require('../models');
const User = db.User;

module.exports = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ message: "Authentication failed. No token provided." });
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: "Authentication failed. No token provided." });
        }

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_change_me');

        // Verify user still exists in database
        const user = await User.findByPk(decodedToken.id);
        if (!user) {
            return res.status(401).json({ message: "Authentication failed. User no longer exists." });
        }

        req.user = { id: decodedToken.id, role: decodedToken.role };
        next();
    } catch (error) {
        return res.status(401).json({ message: "Authentication failed. Invalid token." });
    }
};
