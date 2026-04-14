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
  MdCalendarToday,
  MdClass,
} from 'react-icons/md';

export default function SiswaDashboard() {
  const { user } = useAuth();
  const { isMobile } = useResponsive();
  const [rekap, setRekap] = useState({ hadir: 0, sakit: 0, izin: 0, alpha: 0 });
  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(true);

  const bulanIni = new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!user?.id) return;

        const res = await api.get(`/absensi/rekap/${user.id}`);
        setRekap(res.data.rekap);

        const riwayatRes = await api.get(`/absensi?siswaId=${user.id}`);
        setRiwayat(riwayatRes.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const total = rekap.hadir + rekap.sakit + rekap.izin + rekap.alpha;
  const persentase = total > 0 ? Math.round((rekap.hadir / total) * 100) : 0;

  const statCards = [
    {
      label: 'Hadir',
      value: rekap.hadir,
      icon: MdCheckCircle,
      color: '#2dd4bf',
      bg: 'rgba(45, 212, 191, 0.1)',
    },
    {
      label: 'Sakit',
      value: rekap.sakit,
      icon: MdSick,
      color: '#facc15',
      bg: 'rgba(250, 204, 21, 0.1)',
    },
    {
      label: 'Izin',
      value: rekap.izin,
      icon: MdAssignment,
      color: '#60a5fa',
      bg: 'rgba(96, 165, 250, 0.1)',
    },
    {
      label: 'Alpha',
      value: rekap.alpha,
      icon: MdCancel,
      color: '#f87171',
      bg: 'rgba(248, 113, 113, 0.1)',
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
          Halo, {user?.nama?.split(' ')[0]}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Rekap absensi bulan {bulanIni}
        </p>
      </div>

      {/* Info Kelas */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: '12px',
        padding: '16px 20px',
        border: '1px solid var(--border)',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>
        <MdClass size={22} color="var(--accent)" />
        <div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Kelas</p>
          <p style={{
            color: 'var(--text-primary)',
            fontWeight: '600',
            fontSize: '15px',
          }}>
            {user?.kelas?.nama || 'Belum ada kelas'}
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '24px',
      }}>
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} style={{
              backgroundColor: 'var(--bg-card)',
              borderRadius: '12px',
              padding: '20px',
              border: '1px solid var(--border)',
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: card.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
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
              <p style={{
                color: 'var(--text-secondary)',
                fontSize: '13px',
              }}>
                {card.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Persentase Kehadiran */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid var(--border)',
        marginBottom: '24px',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px',
        }}>
          <p style={{
            color: 'var(--text-primary)',
            fontWeight: '600',
            fontSize: '15px',
          }}>
            Persentase Kehadiran
          </p>
          <p style={{
            color: persentase >= 75 ? 'var(--accent)' : '#f87171',
            fontWeight: '700',
            fontSize: '20px',
          }}>
            {loading ? '-' : `${persentase}%`}
          </p>
        </div>

        {/* Progress Bar */}
        <div style={{
          width: '100%',
          height: '10px',
          backgroundColor: 'var(--bg-main)',
          borderRadius: '99px',
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${persentase}%`,
            height: '100%',
            backgroundColor: persentase >= 75 ? 'var(--accent)' : '#f87171',
            borderRadius: '99px',
            transition: 'width 0.5s ease',
          }} />
        </div>

        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '12px',
          marginTop: '8px',
        }}>
          {persentase >= 75
            ? 'Kehadiran kamu sudah memenuhi syarat minimal 75%'
            : 'Kehadiran kamu belum memenuhi syarat minimal 75%'}
        </p>
      </div>

      {/* Riwayat Terbaru */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid var(--border)',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
        }}>
          <p style={{
            color: 'var(--text-primary)',
            fontWeight: '600',
            fontSize: '15px',
          }}>
            Riwayat Terbaru
          </p>
          <a href="/siswa/riwayat" style={{
            color: 'var(--accent)',
            fontSize: '13px',
            textDecoration: 'none',
            fontWeight: '500',
          }}>
            Lihat semua
          </a>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Memuat...</p>
        ) : riwayat.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '24px 0',
          }}>
            <MdCalendarToday size={32} color="var(--text-secondary)" style={{ marginBottom: '8px' }} />
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              Belum ada riwayat absensi
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {riwayat.map((item, i) => {
              const detail = item.detail?.find(d => {
                const siswaId = d.siswa?._id || d.siswa;
                return siswaId?.toString() === user?.id?.toString();
                });
              const status = detail?.status || '-';
              const statusColor = {
                hadir: '#2dd4bf',
                sakit: '#facc15',
                izin: '#60a5fa',
                alpha: '#f87171',
              }[status] || 'var(--text-secondary)';

              return (
                <div key={i} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px',
                  backgroundColor: 'var(--bg-main)',
                  borderRadius: '8px',
                }}>
                  <div>
                    <p style={{
                      color: 'var(--text-primary)',
                      fontSize: '14px',
                      fontWeight: '500',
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
                      marginTop: '2px',
                    }}>
                      {item.kelas?.nama || '-'}
                    </p>
                  </div>
                  <span style={{
                    color: statusColor,
                    backgroundColor: `${statusColor}20`,
                    padding: '4px 12px',
                    borderRadius: '99px',
                    fontSize: '13px',
                    fontWeight: '600',
                    textTransform: 'capitalize',
                  }}>
                    {status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}