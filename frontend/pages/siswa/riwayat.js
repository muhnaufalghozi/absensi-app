import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import useResponsive from '../../lib/useResponsive';
import { MdCalendarToday, MdFilterList } from 'react-icons/md';

const statusColor = {
  hadir: { color: '#2dd4bf', bg: 'rgba(45, 212, 191, 0.1)' },
  sakit: { color: '#facc15', bg: 'rgba(250, 204, 21, 0.1)' },
  izin: { color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.1)' },
  alpha: { color: '#f87171', bg: 'rgba(248, 113, 113, 0.1)' },
};

export default function SiswaRiwayat() {
  const { user } = useAuth();
  const { isMobile } = useResponsive();
  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterBulan, setFilterBulan] = useState('');

  // Buat daftar bulan untuk filter
  const bulanOptions = [
    { value: '', label: 'Semua Bulan' },
    { value: '1', label: 'Januari' },
    { value: '2', label: 'Februari' },
    { value: '3', label: 'Maret' },
    { value: '4', label: 'April' },
    { value: '5', label: 'Mei' },
    { value: '6', label: 'Juni' },
    { value: '7', label: 'Juli' },
    { value: '8', label: 'Agustus' },
    { value: '9', label: 'September' },
    { value: '10', label: 'Oktober' },
    { value: '11', label: 'November' },
    { value: '12', label: 'Desember' },
  ];

  useEffect(() => {
    const fetchRiwayat = async () => {
      setLoading(true);
      try {
        const tahun = new Date().getFullYear();
        const query = filterBulan
          ? `/absensi?bulan=${filterBulan}&tahun=${tahun}`
          : '/absensi';

        const res = await api.get(query);

        console.log('Data absensi:', res.data);
        console.log('User ID:', user?.id);
        // Filter hanya absensi yang mengandung siswa
        const filtered = res.data.filter(a =>
        a.detail?.some(d => {
            const siswaId = d.siswa?._id || d.siswa;
            return siswaId?.toString() === user?.id?.toString();
        })
        );

        setRiwayat(filtered);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user?.id) fetchRiwayat();
  }, [user, filterBulan]);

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
          Riwayat Absensi
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          {user?.kelas?.nama || '-'}
        </p>
      </div>

      {/* Filter Bulan */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '20px',
      }}>
        <MdFilterList size={20} color="var(--text-secondary)" />
        <select
          value={filterBulan}
          onChange={(e) => setFilterBulan(e.target.value)}
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            padding: '8px 12px',
            fontSize: '14px',
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          {bulanOptions.map(b => (
            <option key={b.value} value={b.value}>{b.label}</option>
          ))}
        </select>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '13px',
          marginLeft: 'auto',
        }}>
          {riwayat.length} data
        </p>
      </div>

      {/* List Riwayat */}
      {loading ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 0',
          color: 'var(--text-secondary)',
          fontSize: '14px',
        }}>
          Memuat...
        </div>
      ) : riwayat.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '48px 0',
          backgroundColor: 'var(--bg-card)',
          borderRadius: '12px',
          border: '1px solid var(--border)',
        }}>
          <MdCalendarToday size={40} color="var(--text-secondary)" />
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '14px',
            marginTop: '12px',
          }}>
            Belum ada riwayat absensi
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {riwayat.map((item, i) => {
            const detail = item.detail?.find(
              d => d.siswa?._id === user?.id || d.siswa === user?.id
            );
            const status = detail?.status || '-';
            const keterangan = detail?.keterangan || '';
            const s = statusColor[status] || { color: 'var(--text-secondary)', bg: 'transparent' };

            return (
              <div key={i} style={{
                backgroundColor: 'var(--bg-card)',
                borderRadius: '12px',
                padding: '16px',
                border: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
              }}>
                {/* Tanggal & Info */}
                <div style={{ flex: 1 }}>
                  <p style={{
                    color: 'var(--text-primary)',
                    fontWeight: '600',
                    fontSize: '14px',
                    marginBottom: '4px',
                  }}>
                    {new Date(item.tanggal).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                  <p style={{
                    color: 'var(--text-secondary)',
                    fontSize: '12px',
                  }}>
                    {item.kelas?.nama || '-'}
                  </p>
                  {keterangan && (
                    <p style={{
                      color: 'var(--text-secondary)',
                      fontSize: '12px',
                      marginTop: '4px',
                      fontStyle: 'italic',
                    }}>
                      "{keterangan}"
                    </p>
                  )}
                </div>

                {/* Status Badge */}
                <span style={{
                  color: s.color,
                  backgroundColor: s.bg,
                  padding: '6px 14px',
                  borderRadius: '99px',
                  fontSize: '13px',
                  fontWeight: '600',
                  textTransform: 'capitalize',
                  whiteSpace: 'nowrap',
                  border: `1px solid ${s.color}40`,
                }}>
                  {status}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}

