import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../lib/api';
import useResponsive from '../../lib/useResponsive';
import {
  MdPeople,
  MdClass,
  MdCheckCircle,
  MdWarning,
  MdPerson,
} from 'react-icons/md';

export default function AdminDashboard() {
  const { isMobile } = useResponsive();
  const [stats, setStats] = useState({
    totalSiswa: 0,
    totalGuru: 0,
    totalKelas: 0,
    absensiHariIni: 0,
    belumAbsen: 0,
  });
  const [kelasBelumAbsen, setKelasBelumAbsen] = useState([]);
  const [loading, setLoading] = useState(true);

  const hariIni = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const tanggalHariIni = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [siswaRes, guruRes, kelasRes, absensiRes] = await Promise.all([
          api.get('/user/siswa'),
          api.get('/user/guru'),
          api.get('/kelas'),
          api.get(`/absensi?bulan=${new Date().getMonth() + 1}&tahun=${new Date().getFullYear()}`),
        ]);

        // Filter absensi hari ini
        const hariIniData = absensiRes.data.filter(a => {
          const tgl = new Date(a.tanggal).toISOString().split('T')[0];
          return tgl === tanggalHariIni;
        });

        // Kelas yang belum absen hari ini
        const kelasYangAbsen = hariIniData.map(a => a.kelas?._id || a.kelas);
        const belumAbsen = kelasRes.data.filter(k =>
          !kelasYangAbsen.some(id => id?.toString() === k._id.toString())
        );

        setStats({
          totalSiswa: siswaRes.data.length,
          totalGuru: guruRes.data.length,
          totalKelas: kelasRes.data.length,
          absensiHariIni: hariIniData.length,
          belumAbsen: belumAbsen.length,
        });
        setKelasBelumAbsen(belumAbsen);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    {
      label: 'Total Siswa',
      value: stats.totalSiswa,
      icon: MdPerson,
      color: '#60a5fa',
      bg: 'rgba(96, 165, 250, 0.1)',
      href: '/admin/siswa',
    },
    {
      label: 'Total Guru',
      value: stats.totalGuru,
      icon: MdPeople,
      color: '#a78bfa',
      bg: 'rgba(167, 139, 250, 0.1)',
      href: '/admin/guru',
    },
    {
      label: 'Total Kelas',
      value: stats.totalKelas,
      icon: MdClass,
      color: '#2dd4bf',
      bg: 'rgba(45, 212, 191, 0.1)',
      href: '/admin/kelas',
    },
    {
      label: 'Sudah Absen',
      value: stats.absensiHariIni,
      icon: MdCheckCircle,
      color: '#4ade80',
      bg: 'rgba(74, 222, 128, 0.1)',
      href: '/admin/rekap',
    },
  ];

  return (
    <Layout>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{
          color: 'var(--text-primary)',
          fontSize: isMobile ? '20px' : '24px',
          fontWeight: '700',
          marginBottom: '4px',
        }}>
          Dashboard Admin
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          {hariIni}
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '28px',
      }}>
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <a key={card.label} href={card.href} style={{ textDecoration: 'none' }}>
              <div style={{
                backgroundColor: 'var(--bg-card)',
                borderRadius: '12px',
                padding: '20px',
                border: '1px solid var(--border)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = card.color}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{
                  width: '40px', height: '40px',
                  borderRadius: '10px',
                  backgroundColor: card.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '12px',
                }}>
                  <Icon size={22} color={card.color} />
                </div>
                <p style={{
                  color: 'var(--text-primary)',
                  fontSize: '28px',
                  fontWeight: '700',
                  lineHeight: '1',
                  marginBottom: '4px',
                }}>
                  {loading ? '-' : card.value}
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                  {card.label}
                </p>
              </div>
            </a>
          );
        })}
      </div>

      {/* Kelas Belum Absen */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid var(--border)',
        marginBottom: '20px',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '16px',
        }}>
          <MdWarning size={20} color="#facc15" />
          <p style={{ color: 'var(--text-primary)', fontWeight: '600', fontSize: '15px' }}>
            Kelas Belum Absen Hari Ini
          </p>
          <span style={{
            marginLeft: 'auto',
            backgroundColor: 'rgba(250, 204, 21, 0.1)',
            color: '#facc15',
            padding: '3px 10px',
            borderRadius: '99px',
            fontSize: '12px',
            fontWeight: '600',
          }}>
            {stats.belumAbsen} kelas
          </span>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Memuat...</p>
        ) : kelasBelumAbsen.length === 0 ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px',
            backgroundColor: 'rgba(45, 212, 191, 0.08)',
            borderRadius: '10px',
            border: '1px solid rgba(45, 212, 191, 0.2)',
          }}>
            <MdCheckCircle size={22} color="var(--accent)" />
            <p style={{ color: 'var(--accent)', fontSize: '14px', fontWeight: '500' }}>
              Semua kelas sudah melakukan absensi hari ini!
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {kelasBelumAbsen.map(kelas => (
              <div key={kelas._id} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                backgroundColor: 'var(--bg-main)',
                borderRadius: '10px',
                border: '1px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <MdClass size={18} color="var(--text-secondary)" />
                  <div>
                    <p style={{ color: 'var(--text-primary)', fontWeight: '600', fontSize: '14px' }}>
                      {kelas.nama}
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                      {kelas.tahunAjaran}
                    </p>
                  </div>
                </div>
                <span style={{
                  backgroundColor: 'rgba(248, 113, 113, 0.1)',
                  color: '#f87171',
                  padding: '4px 10px',
                  borderRadius: '99px',
                  fontSize: '12px',
                  fontWeight: '600',
                }}>
                  Belum Absen
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}