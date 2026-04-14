const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const buatToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// ===========================
// REGISTER (guru & siswa)
// ===========================
const register = async (req, res) => {
  try {
    const { nama, email, password, role, nip, mataPelajaran, nomorHP, nis, kelas } = req.body;

    // Validasi role — hanya guru dan siswa yang bisa daftar sendiri
    if (role === 'admin') {
      return res.status(403).json({
        message: 'Akses ditolak. Akun admin tidak bisa didaftarkan lewat sini',
      });
    }

    // Validasi role harus diisi
    if (!role || (role !== 'guru' && role !== 'siswa')) {
      return res.status(400).json({
        message: 'Role harus diisi dengan guru atau siswa',
      });
    }

    // Validasi khusus siswa — kelas wajib diisi
    if (role === 'siswa' && !kelas) {
      return res.status(400).json({
        message: 'Siswa wajib memilih kelas',
      });
    }

    // Cek apakah email sudah dipakai
    const emailSudahAda = await User.findOne({ email });
    if (emailSudahAda) {
      return res.status(400).json({
        message: 'Email sudah terdaftar',
      });
    }

    // Enkripsi password
    const passwordHash = bcrypt.hashSync(password, 10);

    // Siapkan data user
    const dataUser = {
      nama,
      email,
      password: passwordHash,
      role,
      nomorHP,
    };

    // Tambah data khusus guru
    if (role === 'guru') {
      dataUser.nip = nip;
      dataUser.mataPelajaran = mataPelajaran;
    }

    // Tambah data khusus siswa
    if (role === 'siswa') {
      dataUser.nis = nis;
      dataUser.kelas = kelas;
    }

    const user = await User.create(dataUser);
    const token = buatToken(user._id);

    res.status(201).json({
      message: 'Registrasi berhasil',
      token,
      user: {
        id: user._id,
        nama: user.nama,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// ===========================
// LOGIN (semua peran)
// ===========================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).populate('kelas', 'nama tingkat huruf');
    if (!user) {
      return res.status(400).json({ message: 'Email atau password salah' });
    }

    const passwordBenar = bcrypt.compareSync(password, user.password);
    if (!passwordBenar) {
      return res.status(400).json({ message: 'Email atau password salah' });
    }

    const token = buatToken(user._id);

    res.status(200).json({
      message: 'Login berhasil',
      token,
      user: {
        id: user._id,
        nama: user.nama,
        email: user.email,
        role: user.role,
        kelas: user.kelas || null,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// ===========================
// GET PROFIL SENDIRI
// ===========================
const getProfil = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('kelas', 'nama tingkat huruf');
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

module.exports = { register, login, getProfil };