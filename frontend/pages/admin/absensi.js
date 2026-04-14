import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import useResponsive from '../../lib/useResponsive';
import {
  MdCheckCircle,
  MdSick,
  MdAssignment,
  MdCancel,
  MdSave,
  MdClass,
  MdLock,
} from 'react-icons/md';

const STATUS = [
  { value: 'hadir', label: 'Hadir', icon: MdCheckCircle, color: '#2dd4bf' },
  { value: 'sakit', label: 'Sakit', icon: MdSick, color: '#facc15' },
  { value: 'izin', label: 'Izin', icon: MdAssignment, color: '#60a5fa' },
  { value: 'alpha', label: 'Alpha', icon: MdCancel, color: '#f87171' },
];

export default function GuruAbsensi() {
  const { user } = useAuth();
  const { isMobile } = useResponsive();
  const [kelasList, setKelasList] = useState([]);
  const [siswaList, setSiswaList] = useState([]);
  const [absensiHariIni, setAbsensiHariIni] = useState([]);
  const [selectedKelas, setSelectedKelas] = useState('');
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [absensi, setAbsensi] = useState({});
  const [keterangan, setKeterangan] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingSiswa, setLoadingSiswa] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [sudahAbsen, setSudahAbsen] = useState(false);

  const tanggalHariIni = new Date().toISOString().split('T')[0];

  // kelas & absensi hari ini
  useEffect(() => {
    const fetchInit = async () => {
      try {
        const [kelasRes, absensiRes] = await Promise.all([
          api.get('/kelas'),
          api.get(`/absensi?bulan=${new Date().getMonth() + 1}&tahun=${new Date().getFullYear()}`),
        ]);
        setKelasList(kelasRes.data);

        // Filter absensi hari ini saja
        const hariIni = absensiRes.data.filter(a => {
          const tgl = new Date(a.tanggal).toISOString().split('T')[0];
          return tgl === tanggalHariIni;
        });
        setAbsensiHariIni(hariIni);
      } catch (err) {
        console.error(err);
      }
    };
    fetchInit();
  }, []);

  // Cek sudah absen & siswa saat kelas dipilih
  useEffect(() => {
    if (!selectedKelas) return;

    // Cek apakah kelas ini sudah diabsen hari ini
    const kelasAbsen = absensiHariIni.some(a => {
      const kelasId = a.kelas?._id || a.kelas;
      return kelasId?.toString() === selectedKelas;
    });
    setSudahAbsen(kelasAbsen);

    // Siswa di kelas ini
    setLoadingSiswa(true);
    api.get(`/user/siswa/kelas/${selectedKelas}`)
      .then(res => {
        setSiswaList(res.data);
        const defaultAbsensi = {};
        res.data.forEach(s => { defaultAbsensi[s._id] = 'hadir'; });
        setAbsensi(defaultAbsensi);
        setKeterangan({});
      })
      .catch(console.error)
      .finally(() => setLoadingSiswa(false));
  }, [selectedKelas, absensiHariIni]);

  const handleStatus = (siswaId, status) => {
    setAbsensi(prev => ({ ...prev, [siswaId]: status }));
  };

  const handleKeterangan = (siswaId, value) => {
    setKeterangan(prev => ({ ...prev, [siswaId]: value }));
  };

  const setSemuaStatus = (status) => {
    const updated = {};
    siswaList.forEach(s => { updated[s._id] = status; });
    setAbsensi(updated);
  };

  const handleSubmit = async () => {
    if (!selectedKelas) return setError('Pilih kelas terlebih dahulu');
    if (siswaList.length === 0) return setError('Tidak ada siswa di kelas ini');

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const detail = siswaList.map(s => ({
        siswa: s._id,
        status: absensi[s._id] || 'hadir',
        keterangan: keterangan[s._id] || '',
      }));

      await api.post('/absensi', { kelas: selectedKelas, tanggal, detail });

      setSuccess('Absensi berhasil disimpan!');
      setSudahAbsen(true);

      // Update daftar absensi hari ini
      const absensiRes = await api.get(
        `/absensi?bulan=${new Date().getMonth() + 1}&tahun=${new Date().getFullYear()}`
      );
      const hariIni = absensiRes.data.filter(a => {
        const tgl = new Date(a.tanggal).toISOString().split('T')[0];
        return tgl === tanggalHariIni;
      });
      setAbsensiHariIni(hariIni);

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan absensi');
    } finally {
      setLoading(false);
    }
  };

  const stats = STATUS.map(s => ({
    ...s,
    count: Object.values(absensi).filter(v => v === s.value).length,
  }));

  return (
    <Layout>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          color: 'var(--text-primary)',
          fontSize: isMobile ? '20px' : '24px',
          fontWeight: '700',
          marginBottom: '4px',
        }}>
          Input Absensi
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Pilih kelas lalu isi status kehadiran siswa
        </p>
      </div>

      {/* Success / Error */}
      {success && (
        <div style={{
          backgroundColor: 'rgba(45, 212, 191, 0.1)',
          border: '1px solid var(--accent)',
          borderRadius: '8px',
          padding: '12px 16px',
          marginBottom: '16px',
          color: 'var(--accent)',
          fontSize: '14px',
          fontWeight: '500',
        }}>
          {success}
        </div>
      )}
      {error && (
        <div style={{
          backgroundColor: '#450a0a',
          border: '1px solid #ef4444',
          borderRadius: '8px',
          padding: '12px 16px',
          marginBottom: '16px',
          color: '#fca5a5',
          fontSize: '14px',
        }}>
          {error}
        </div>
      )}

      {/* Pilih Kelas & Tanggal */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid var(--border)',
        marginBottom: '20px',
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
        gap: '16px',
      }}>
        {/* Pilih Kelas */}
        <div>
          <label style={{
            display: 'block',
            color: 'var(--text-secondary)',
            fontSize: '13px',
            fontWeight: '500',
            marginBottom: '8px',
          }}>
            Pilih Kelas
          </label>
          <div style={{ position: 'relative' }}>
            <MdClass style={{
              position: 'absolute', left: '12px', top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-secondary)', fontSize: '18px',
            }} />
            <select
              value={selectedKelas}
              onChange={(e) => {
                setSelectedKelas(e.target.value);
                setSuccess('');
                setError('');
              }}
              style={{
                width: '100%',
                padding: '11px 12px 11px 40px',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                color: selectedKelas ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontSize: '14px',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="">Pilih kelas...</option>
              {kelasList.map(k => {
                const isAbsen = absensiHariIni.some(a => {
                  const kelasId = a.kelas?._id || a.kelas;
                  return kelasId?.toString() === k._id.toString();
                });
                return (
                  <option key={k._id} value={k._id}>
                    {k.nama} {isAbsen ? '✓ Sudah Diabsen' : ''}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Pilih Tanggal */}
        <div>
          <label style={{
            display: 'block',
            color: 'var(--text-secondary)',
            fontSize: '13px',
            fontWeight: '500',
            marginBottom: '8px',
          }}>
            Tanggal
          </label>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            style={{
              width: '100%',
              padding: '11px 12px',
              backgroundColor: 'var(--bg-main)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              fontSize: '14px',
              outline: 'none',
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
          />
        </div>
      </div>

      {/* Notif Sudah Absen */}
      {selectedKelas && sudahAbsen && (
        <div style={{
          backgroundColor: 'rgba(45, 212, 191, 0.08)',
          border: '1px solid var(--accent)',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: 'rgba(45, 212, 191, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <MdLock size={22} color="var(--accent)" />
          </div>
          <div>
            <p style={{
              color: 'var(--accent)',
              fontWeight: '700',
              fontSize: '15px',
              marginBottom: '2px',
            }}>
              Kelas Sudah Diabsen Hari Ini
            </p>
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: '13px',
            }}>
              Absensi untuk kelas ini sudah tercatat. Pilih kelas lain atau hubungi admin jika perlu koreksi.
            </p>
          </div>
        </div>
      )}

      {/* Daftar Siswa */}
      {selectedKelas && !sudahAbsen && (
        <div style={{
          backgroundColor: 'var(--bg-card)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid var(--border)',
          marginBottom: '20px',
        }}>

          {/* Statistik */}
          {siswaList.length > 0 && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '10px',
              marginBottom: '16px',
            }}>
              {stats.map(s => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.value}
                    onClick={() => setSemuaStatus(s.value)}
                    style={{
                      backgroundColor: 'var(--bg-main)',
                      borderRadius: '10px',
                      padding: '12px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      border: '1px solid var(--border)',
                      transition: 'all 0.2s',
                    }}
                    title={`Set semua ${s.label}`}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = s.color}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    <Icon size={18} color={s.color} />
                    <p style={{
                      color: 'var(--text-primary)',
                      fontSize: '20px',
                      fontWeight: '700',
                      margin: '4px 0 2px',
                    }}>
                      {s.count}
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>
                      {s.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '12px',
            marginBottom: '14px',
          }}>
            Klik kartu statistik di atas untuk set semua siswa sekaligus
          </p>

          {/* List Siswa */}
          {loadingSiswa ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Memuat siswa...</p>
          ) : siswaList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <MdClass size={36} color="var(--text-secondary)" />
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '10px' }}>
                Belum ada siswa di kelas ini
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {siswaList.map((siswa, i) => (
                <div key={siswa._id} style={{
                  backgroundColor: 'var(--bg-main)',
                  borderRadius: '10px',
                  padding: '14px',
                  border: '1px solid var(--border)',
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: isMobile ? 'wrap' : 'nowrap',
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      flex: 1,
                      minWidth: isMobile ? '100%' : 'auto',
                    }}>
                      <div style={{
                        width: '28px', height: '28px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--bg-card)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600',
                        flexShrink: 0,
                      }}>
                        {i + 1}
                      </div>
                      <div>
                        <p style={{ color: 'var(--text-primary)', fontWeight: '600', fontSize: '14px' }}>
                          {siswa.nama}
                        </p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                          {siswa.nis || '-'}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {STATUS.map(s => {
                        const Icon = s.icon;
                        const isActive = absensi[siswa._id] === s.value;
                        return (
                          <button
                            key={s.value}
                            onClick={() => handleStatus(siswa._id, s.value)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '6px 10px',
                              borderRadius: '8px',
                              border: `1px solid ${isActive ? s.color : 'var(--border)'}`,
                              backgroundColor: isActive ? `${s.color}20` : 'transparent',
                              color: isActive ? s.color : 'var(--text-secondary)',
                              fontSize: '12px',
                              fontWeight: isActive ? '600' : '400',
                              cursor: 'pointer',
                              transition: 'all 0.15s',
                            }}
                          >
                            <Icon size={14} />
                            {s.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {(absensi[siswa._id] === 'sakit' || absensi[siswa._id] === 'izin') && (
                    <input
                      placeholder="Keterangan (opsional)..."
                      value={keterangan[siswa._id] || ''}
                      onChange={(e) => handleKeterangan(siswa._id, e.target.value)}
                      style={{
                        width: '100%',
                        marginTop: '10px',
                        padding: '9px 12px',
                        backgroundColor: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        color: 'var(--text-primary)',
                        fontSize: '13px',
                        outline: 'none',
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tombol Simpan — hanya tampil kalau belum absen */}
      {selectedKelas && !sudahAbsen && siswaList.length > 0 && (
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: '100%',
            padding: '14px',
            backgroundColor: loading ? '#1e4a4a' : 'var(--accent)',
            color: '#0f1117',
            border: 'none',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: '700',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            if (!loading) e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
          }}
          onMouseLeave={(e) => {
            if (!loading) e.currentTarget.style.backgroundColor = 'var(--accent)';
          }}
        >
          <MdSave size={20} />
          {loading ? 'Menyimpan...' : 'Simpan Absensi'}
        </button>
      )}
    </Layout>
  );
}