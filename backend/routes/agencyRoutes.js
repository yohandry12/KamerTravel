const express = require('express');
const router = express.Router();
const agencyController = require('../controllers/agencyController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, agencyController.createAgency);
router.get('/', authMiddleware, agencyController.getAgencyData);
router.get('/me', authMiddleware, agencyController.getMyAgency);

router.post('/buses', authMiddleware, agencyController.createBus);
router.put('/buses/:id', authMiddleware, agencyController.updateBus);
router.delete('/buses/:id', authMiddleware, agencyController.deleteBus);

router.post('/routes', authMiddleware, agencyController.createRoute);
router.put('/routes/:id', authMiddleware, agencyController.updateRoute);
router.delete('/routes/:id', authMiddleware, agencyController.deleteRoute);

router.post('/schedules', authMiddleware, agencyController.createSchedule);

module.exports = router;
