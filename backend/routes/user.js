const express = require('express');
const router = express.Router();
const {
  getAllGuru,
  getAllSiswa,
  getSiswaByKelas,
  getUserById,
  updateUser,
  hapusUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { isAdmin, isGuru } = require('../middleware/role');

// Semua route butuh login
// Hanya admin yang bisa akses semua data user
router.get('/guru', protect, isAdmin, getAllGuru);
router.get('/siswa', protect, isAdmin, getAllSiswa);
router.get('/siswa/kelas/:kelasId', protect, isGuru, getSiswaByKelas);
router.get('/:id', protect, getUserById);
router.put('/:id', protect, isAdmin, updateUser);
router.delete('/:id', protect, isAdmin, hapusUser);

module.exports = router;