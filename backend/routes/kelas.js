const express = require('express');
const router = express.Router();
const { getAllKelas, getKelasById, tambahKelas, updateKelas, hapusKelas } = require('../controllers/kelasController');
const { protect } = require('../middleware/auth');
const { isAdmin } = require('../middleware/role');

// PUBLIK — tidak perlu login (khusus untuk form register siswa)
router.get('/publik', getAllKelas);

// Semua route kelas butuh login
router.get('/', protect, getAllKelas);
router.get('/:id', protect, getKelasById);

// Hanya admin yang bisa tambah, update, hapus
router.post('/', protect, isAdmin, tambahKelas);
router.put('/:id', protect, isAdmin, updateKelas);
router.delete('/:id', protect, isAdmin, hapusKelas);

module.exports = router;