const express = require('express');
const router = express.Router();
const { getAllUsers, getUser, updateUser, deleteUser, approveDietitian, updatePassword } = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', protect, authorizeRoles('admin'), getAllUsers);
router.get('/:id', protect, getUser);
router.put('/:id', protect, upload.single('profileImage'), updateUser);
router.delete('/:id', protect, authorizeRoles('admin'), deleteUser);
router.put('/:id/approve', protect, authorizeRoles('admin'), approveDietitian);
router.put('/:id/password', protect, updatePassword);

module.exports = router;
