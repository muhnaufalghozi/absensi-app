const Absensi = require('../models/Absensi');

// POST buat absensi baru
const buatAbsensi = async (req, res) => {
  try {
    const { kelas, tanggal, detail } = req.body;

    const sudahAda = await Absensi.findOne({ kelas, tanggal });
    if (sudahAda) {
      return res.status(400).json({
        message: 'Absensi untuk kelas dan tanggal ini sudah ada',
      });
    }

    const absensi = await Absensi.create({
      kelas,
      tanggal,
      guru: req.user.id,
      detail,
    });

    res.status(201).json({ message: 'Absensi berhasil dibuat', absensi });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// GET semua absensi
const getAllAbsensi = async (req, res) => {
  try {
    const { bulan, tahun } = req.query;
    let filter = {};

    if (bulan && tahun) {
      const awalBulan = new Date(tahun, bulan - 1, 1);
      const akhirBulan = new Date(tahun, bulan, 0, 23, 59, 59);
      filter.tanggal = { $gte: awalBulan, $lte: akhirBulan };
    }

    let absensi;

    if (req.user.role === 'admin') {
      absensi = await Absensi.find(filter)
        .populate('kelas', 'nama tingkat huruf')
        .populate('guru', 'nama')
        .populate('detail.siswa', 'nama nis')
        .sort({ tanggal: -1 });

    } else if (req.user.role === 'guru') {
      absensi = await Absensi.find({ ...filter, guru: req.user.id })
        .populate('kelas', 'nama tingkat huruf')
        .populate('guru', 'nama')
        .populate('detail.siswa', 'nama nis')
        .sort({ tanggal: -1 });

    } else if (req.user.role === 'siswa') {
      absensi = await Absensi.find({ ...filter, kelas: req.user.kelas })
        .populate('kelas', 'nama tingkat huruf')
        .populate('guru', 'nama')
        .populate('detail.siswa', 'nama nis')
        .sort({ tanggal: -1 });
    }

    res.status(200).json(absensi);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// GET absensi by kelas
const getAbsensiByKelas = async (req, res) => {
  try {
    const absensi = await Absensi.find({ kelas: req.params.kelasId })
      .populate('kelas', 'nama tingkat huruf')
      .populate('guru', 'nama')
      .populate('detail.siswa', 'nama nis');

    res.status(200).json(absensi);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// GET rekap absensi per siswa
const getRekapSiswa = async (req, res) => {
  try {
    const { siswaId } = req.params;

    const absensi = await Absensi.find({
      'detail.siswa': siswaId,
    }).populate('kelas', 'nama tingkat huruf');

    let hadir = 0, sakit = 0, izin = 0, alpha = 0;

    absensi.forEach((a) => {
      a.detail.forEach((d) => {
        if (d.siswa.toString() === siswaId) {
          if (d.status === 'hadir') hadir++;
          if (d.status === 'sakit') sakit++;
          if (d.status === 'izin') izin++;
          if (d.status === 'alpha') alpha++;
        }
      });
    });

    res.status(200).json({
      siswaId,
      rekap: { hadir, sakit, izin, alpha },
      total: hadir + sakit + izin + alpha,
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// PUT update absensi
const updateAbsensi = async (req, res) => {
  try {
    const absensi = await Absensi.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!absensi) {
      return res.status(404).json({ message: 'Absensi tidak ditemukan' });
    }
    res.status(200).json({ message: 'Absensi berhasil diupdate', absensi });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// GET statistik semua siswa di 1 kelas
const getStatistikKelas = async (req, res) => {
  try {
    const { bulan, tahun } = req.query;
    const { kelasId } = req.params;

    const filter = { kelas: kelasId };
    if (bulan && tahun) {
      const awalBulan = new Date(tahun, bulan - 1, 1);
      const akhirBulan = new Date(tahun, bulan, 0, 23, 59, 59);
      filter.tanggal = { $gte: awalBulan, $lte: akhirBulan };
    }

    const absensiList = await Absensi.find(filter)
      .populate('detail.siswa', 'nama nis');

    const siswaMap = {};
    absensiList.forEach(a => {
      a.detail.forEach(d => {
        const id = d.siswa?._id?.toString();
        if (!id) return;
        if (!siswaMap[id]) {
          siswaMap[id] = {
            siswa: d.siswa,
            rekap: { hadir: 0, sakit: 0, izin: 0, alpha: 0, total: 0 },
          };
        }
        siswaMap[id].rekap[d.status]++;
        siswaMap[id].rekap.total++;
      });
    });

    res.status(200).json(Object.values(siswaMap));
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// GET rekap per rentang tanggal (hari/minggu/bulan)
const getRekapRentang = async (req, res) => {
  try {
    const { kelasId } = req.params;
    const { dari, sampai } = req.query;

    if (!dari || !sampai) {
      return res.status(400).json({ message: 'Parameter dari dan sampai wajib diisi' });
    }

    const filter = {
      kelas: kelasId,
      tanggal: {
        $gte: new Date(dari),
        $lte: new Date(new Date(sampai).setHours(23, 59, 59)),
      },
    };

    const absensiList = await Absensi.find(filter)
      .populate('detail.siswa', 'nama nis')
      .populate('guru', 'nama')
      .sort({ tanggal: 1 });

    // Rekap per siswa
    const siswaMap = {};
    absensiList.forEach(a => {
      a.detail.forEach(d => {
        const id = d.siswa?._id?.toString();
        if (!id) return;
        if (!siswaMap[id]) {
          siswaMap[id] = {
            siswa: d.siswa,
            rekap: { hadir: 0, sakit: 0, izin: 0, alpha: 0, total: 0 },
            detail: [],
          };
        }
        siswaMap[id].rekap[d.status]++;
        siswaMap[id].rekap.total++;
        siswaMap[id].detail.push({
          tanggal: a.tanggal,
          status: d.status,
          keterangan: d.keterangan || '',
        });
      });
    });

    res.status(200).json({
      dari,
      sampai,
      totalHari: absensiList.length,
      data: Object.values(siswaMap),
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

module.exports = {
  buatAbsensi,
  getAllAbsensi,
  getAbsensiByKelas,
  getRekapSiswa,
  updateAbsensi,
  getStatistikKelas,
  getRekapRentang,
};