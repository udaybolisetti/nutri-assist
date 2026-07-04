const express = require('express');
const router = express.Router();
const { getClients, getClient, getMyClientProfile, updateClient, assignDietitian, deleteClient } = require('../controllers/clientController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.get('/', protect, authorizeRoles('admin', 'dietitian'), getClients);
router.get('/me', protect, authorizeRoles('user'), getMyClientProfile);
router.get('/:id', protect, getClient);
router.put('/me', protect, authorizeRoles('user'), updateClient);
router.put('/:id', protect, authorizeRoles('admin', 'dietitian'), updateClient);
router.put('/:id/assign', protect, authorizeRoles('admin'), assignDietitian);
router.delete('/:id', protect, authorizeRoles('admin'), deleteClient);

module.exports = router;
