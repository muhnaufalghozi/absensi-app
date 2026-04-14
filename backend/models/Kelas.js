const mongoose = require('mongoose');

const kelasSchema = new mongoose.Schema(
  {
    nama: {
      type: String,
      required: true,
    },
    tingkat: {
      type: Number,
      enum: [1, 2, 3],
      required: true,
    },
    huruf: {
      type: String,
      enum: ['A', 'B', 'C'],
      required: true,
    },
    tahunAjaran: {
      type: String,
      required: true,
    },
    waliKelas: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Kelas', kelasSchema);