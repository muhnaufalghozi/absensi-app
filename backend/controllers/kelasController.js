const Kelas = require('../models/Kelas');

// GET semua kelas
const getAllKelas = async (req, res) => {
  try {
    const kelas = await Kelas.find().populate('waliKelas', 'nama email');
    res.status(200).json(kelas);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// GET 1 kelas by ID
const getKelasById = async (req, res) => {
  try {
    const kelas = await Kelas.findById(req.params.id).populate('waliKelas', 'nama email');
    if (!kelas) {
      return res.status(404).json({ message: 'Kelas tidak ditemukan' });
    }
    res.status(200).json(kelas);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// POST tambah kelas baru
const tambahKelas = async (req, res) => {
  try {
    const { nama, tingkat, huruf, tahunAjaran, waliKelas } = req.body;

    const kelas = await Kelas.create({
      nama,
      tingkat,
      huruf,
      tahunAjaran,
      waliKelas,
    });

    res.status(201).json({
      message: 'Kelas berhasil ditambahkan',
      kelas,
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// PUT update kelas
const updateKelas = async (req, res) => {
  try {
    const kelas = await Kelas.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!kelas) {
      return res.status(404).json({ message: 'Kelas tidak ditemukan' });
    }
    res.status(200).json({
      message: 'Kelas berhasil diupdate',
      kelas,
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// DELETE hapus kelas
const hapusKelas = async (req, res) => {
  try {
    const kelas = await Kelas.findByIdAndDelete(req.params.id);
    if (!kelas) {
      return res.status(404).json({ message: 'Kelas tidak ditemukan' });
    }
    res.status(200).json({ message: 'Kelas berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

module.exports = { getAllKelas, getKelasById, tambahKelas, updateKelas, hapusKelas };