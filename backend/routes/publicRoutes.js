const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');

router.get('/agencies', publicController.getAgencies);
router.get('/agencies/:id/schedules', publicController.getAgencySchedules);

module.exports = router;
