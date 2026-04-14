const mongoose = require('mongoose');

const detailAbsensiSchema = new mongoose.Schema({
  siswa: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['hadir', 'sakit', 'izin', 'alpha'],
    required: true,
  },
  keterangan: {
    type: String,
    default: '',
  },
});

const absensiSchema = new mongoose.Schema(
  {
    kelas: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kelas',
      required: true,
    },
    tanggal: {
      type: Date,
      required: true,
    },
    guru: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    detail: [detailAbsensiSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Absensi', absensiSchema);