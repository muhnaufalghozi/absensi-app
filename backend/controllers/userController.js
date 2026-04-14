const User = require('../models/User');
const bcrypt = require('bcryptjs');

// GET semua guru
const getAllGuru = async (req, res) => {
  try {
    const guru = await User.find({ role: 'guru' })
      .select('-password')
      .sort('nama');

    res.status(200).json(guru);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// GET semua siswa
const getAllSiswa = async (req, res) => {
  try {
    const siswa = await User.find({ role: 'siswa' })
      .select('-password')
      .populate('kelas', 'nama tingkat huruf')
      .sort('nama');

    res.status(200).json(siswa);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// GET siswa by kelas
const getSiswaByKelas = async (req, res) => {
  try {
    const siswa = await User.find({ role: 'siswa', kelas: req.params.kelasId })
      .select('-password')
      .populate('kelas', 'nama tingkat huruf')
      .sort('nama');

    res.status(200).json(siswa);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// GET 1 user by ID
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('kelas', 'nama tingkat huruf');

    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// PUT update user
const updateUser = async (req, res) => {
  try {
    const { nama, email, password, nip, nis, mataPelajaran, nomorHP, kelas } = req.body;

    // Siapkan data yang akan diupdate
    const dataUpdate = { nama, email, nip, nis, mataPelajaran, nomorHP, kelas };

    // Kalau password diisi, enkripsi dulu
    if (password) {
      dataUpdate.password = bcrypt.hashSync(password, 10);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      dataUpdate,
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    res.status(200).json({
      message: 'Data user berhasil diupdate',
      user,
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// DELETE hapus user
const hapusUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    res.status(200).json({ message: 'User berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

module.exports = { getAllGuru, getAllSiswa, getSiswaByKelas, getUserById, updateUser, hapusUser };