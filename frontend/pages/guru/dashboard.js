import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import useResponsive from '../../lib/useResponsive';
import { useRouter } from 'next/router';
import {
  MdCheckCircle,
  MdClass,
  MdCalendarToday,
  MdArrowForward,
  MdAdd,
} from 'react-icons/md';

export default function GuruDashboard() {
  const { user } = useAuth();
  const { isMobile } = useResponsive();
  const router = useRouter();
  const [absensiHariIni, setAbsensiHariIni] = useState([]);
  const [kelasList, setKelasList] = useState([]);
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
        const [absensiRes, kelasRes] = await Promise.all([
          api.get(`/absensi?bulan=${new Date().getMonth() + 1}&tahun=${new Date().getFullYear()}`),
          api.get('/kelas'),
        ]);

        // Filter absensi hari ini
        const hariIniData = absensiRes.data.filter(a => {
          const tgl = new Date(a.tanggal).toISOString().split('T')[0];
          return tgl === tanggalHariIni;
        });

        setAbsensiHariIni(hariIniData);
        setKelasList(kelasRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Untuk mengecek kelas mana yang sudah diabsen hari ini
  const sudahAbsen = (kelasId) => {
    return absensiHariIni.some(a => a.kelas?._id === kelasId || a.kelas === kelasId);
  };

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
          Halo, {user?.nama?.split(' ')[0]}!
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          {hariIni}
        </p>
      </div>

      {/* Stat Hari Ini */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
        gap: '16px',
        marginBottom: '28px',
      }}>

        {/* Total Kelas */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid var(--border)',
        }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            backgroundColor: 'rgba(45, 212, 191, 0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '12px',
          }}>
            <MdClass size={22} color="var(--accent)" />
          </div>
          <p style={{
            color: 'var(--text-primary)', fontSize: '28px',
            fontWeight: '700', lineHeight: '1', marginBottom: '4px',
          }}>
            {loading ? '-' : kelasList.length}
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
            Total Kelas
          </p>
        </div>

        {/* Sudah Absen */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid var(--border)',
        }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            backgroundColor: 'rgba(96, 165, 250, 0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '12px',
          }}>
            <MdCheckCircle size={22} color="#60a5fa" />
          </div>
          <p style={{
            color: 'var(--text-primary)', fontSize: '28px',
            fontWeight: '700', lineHeight: '1', marginBottom: '4px',
          }}>
            {loading ? '-' : absensiHariIni.length}
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
            Sudah Absen
          </p>
        </div>

        {/* Belum Absen */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid var(--border)',
          gridColumn: isMobile ? 'span 2' : 'span 1',
        }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            backgroundColor: 'rgba(248, 113, 113, 0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '12px',
          }}>
            <MdCalendarToday size={22} color="#f87171" />
          </div>
          <p style={{
            color: 'var(--text-primary)', fontSize: '28px',
            fontWeight: '700', lineHeight: '1', marginBottom: '4px',
          }}>
            {loading ? '-' : kelasList.length - absensiHariIni.length}
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
            Belum Absen
          </p>
        </div>

      </div>

      {/* Daftar Kelas & Status Absen */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid var(--border)',
        marginBottom: '20px',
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
            Status Absensi Hari Ini
          </p>
          <button
            onClick={() => router.push('/guru/absensi')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              backgroundColor: 'var(--accent)',
              border: 'none',
              borderRadius: '8px',
              color: '#0f1117',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
            }}
          >
            <MdAdd size={16} /> Absen
          </button>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Memuat...</p>
        ) : kelasList.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Belum ada kelas terdaftar
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {kelasList.map((kelas) => {
              const isAbsen = sudahAbsen(kelas._id);
              return (
                <div
                  key={kelas._id}
                  onClick={() => router.push('/guru/absensi')}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 16px',
                    backgroundColor: 'var(--bg-main)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    border: '1px solid var(--border)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <MdClass size={20} color="var(--text-secondary)" />
                    <div>
                      <p style={{
                        color: 'var(--text-primary)',
                        fontWeight: '600',
                        fontSize: '14px',
                      }}>
                        {kelas.nama}
                      </p>
                      <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '12px',
                      }}>
                        {kelas.tahunAjaran}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '99px',
                      fontSize: '12px',
                      fontWeight: '600',
                      backgroundColor: isAbsen
                        ? 'rgba(45, 212, 191, 0.1)'
                        : 'rgba(248, 113, 113, 0.1)',
                      color: isAbsen ? 'var(--accent)' : '#f87171',
                    }}>
                      {isAbsen ? 'Sudah Absen' : 'Belum Absen'}
                    </span>
                    <MdArrowForward size={16} color="var(--text-secondary)" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}