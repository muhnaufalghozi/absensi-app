const express = require('express');
const router = express.Router();
const {
  buatAbsensi,
  getAllAbsensi,
  getAbsensiByKelas,
  getRekapSiswa,
  updateAbsensi,
  getStatistikKelas,
  getRekapRentang,
} = require('../controllers/absensiController');
const { protect } = require('../middleware/auth');
const { isGuru } = require('../middleware/role');

router.get('/rekap-rentang/:kelasId', protect, getRekapRentang);
router.get('/', protect, getAllAbsensi);
router.get('/kelas/:kelasId', protect, getAbsensiByKelas);
router.get('/rekap/:siswaId', protect, getRekapSiswa);
router.get('/statistik/:kelasId', protect, getStatistikKelas);
router.post('/', protect, isGuru, buatAbsensi);
router.put('/:id', protect, isGuru, updateAbsensi);

module.exports = router;