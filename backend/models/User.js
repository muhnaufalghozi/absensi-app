const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    nama: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'guru', 'siswa'], required: true },
    nomorHP: { type: String },
    nip: { type: String },
    mataPelajaran: { type: String },
    nis: { type: String },
    kelas: { type: mongoose.Schema.Types.ObjectId, ref: 'Kelas' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);