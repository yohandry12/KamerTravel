const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (errors.isEmpty()) {
        return next();
    }
    return res.status(400).json({ errors: errors.array() });
};

exports.registerValidation = [
    body('email').isEmail().withMessage('Enter a valid email address'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    validate
];

exports.bookingValidation = [
    body('scheduleId').isInt().withMessage('Valid Schedule ID is required'),
    body('passengers').isArray({ min: 1 }).withMessage('At least one passenger is required'),
    body('passengers.*.fullName').notEmpty().withMessage('Each passenger must have a full name'),
    validate
];

exports.loginValidation = [
    body('email').isEmail().withMessage('Enter a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
    validate
];
