import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../lib/api';
import useResponsive from '../../lib/useResponsive';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import {
  MdFilterList,
  MdCheckCircle,
  MdSick,
  MdAssignment,
  MdCancel,
  MdPerson,
  MdClass,
  MdDownload,
} from 'react-icons/md';

export default function AdminRekap() {
  const { isMobile } = useResponsive();
  const [kelasList, setKelasList] = useState([]);
  const [selectedKelas, setSelectedKelas] = useState('');
  const [selectedKelasNama, setSelectedKelasNama] = useState('');
  const [mode, setMode] = useState('bulan');
  const [selectedBulan, setSelectedBulan] = useState(String(new Date().getMonth() + 1));
  const [selectedTanggal, setSelectedTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [mingguDari, setMingguDari] = useState('');
  const [mingguSampai, setMingguSampai] = useState('');
  const [rekapData, setRekapData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ringkasan, setRingkasan] = useState({ hadir: 0, sakit: 0, izin: 0, alpha: 0 });

  const bulanOptions = [
    { value: '1', label: 'Januari' }, { value: '2', label: 'Februari' },
    { value: '3', label: 'Maret' }, { value: '4', label: 'April' },
    { value: '5', label: 'Mei' }, { value: '6', label: 'Juni' },
    { value: '7', label: 'Juli' }, { value: '8', label: 'Agustus' },
    { value: '9', label: 'September' }, { value: '10', label: 'Oktober' },
    { value: '11', label: 'November' }, { value: '12', label: 'Desember' },
  ];

  const tahun = new Date().getFullYear();

  useEffect(() => {
    api.get('/kelas').then(res => setKelasList(res.data)).catch(console.error);
    const now = new Date();
    const day = now.getDay();
    const senin = new Date(now);
    senin.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
    const jumat = new Date(senin);
    jumat.setDate(senin.getDate() + 4);
    setMingguDari(senin.toISOString().split('T')[0]);
    setMingguSampai(jumat.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (!selectedKelas) return;
    fetchRekap();
  }, [selectedKelas, mode, selectedBulan, selectedTanggal, mingguDari, mingguSampai]);

  const fetchRekap = async () => {
    setLoading(true);
    try {
      let res;
      if (mode === 'bulan') {
        res = await api.get(`/absensi/statistik/${selectedKelas}?bulan=${selectedBulan}&tahun=${tahun}`);
        setRekapData(res.data);
      } else {
        let dari, sampai;
        if (mode === 'hari') {
          dari = selectedTanggal;
          sampai = selectedTanggal;
        } else {
          dari = mingguDari;
          sampai = mingguSampai;
        }
        res = await api.get(`/absensi/rekap-rentang/${selectedKelas}?dari=${dari}&sampai=${sampai}`);
        setRekapData(res.data.data);
      }

      // Hitung ringkasan
      const data = mode === 'bulan' ? res.data : res.data.data;
      const total = { hadir: 0, sakit: 0, izin: 0, alpha: 0 };
      data.forEach(item => {
        total.hadir += item.rekap.hadir;
        total.sakit += item.rekap.sakit;
        total.izin += item.rekap.izin;
        total.alpha += item.rekap.alpha;
      });
      setRingkasan(total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getPersentase = (hadir, total) => {
    if (total === 0) return 0;
    return Math.round((hadir / total) * 100);
  };

  const getPeriodeLabel = () => {
    if (mode === 'hari') return `Tanggal ${new Date(selectedTanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`;
    if (mode === 'minggu') return `${new Date(mingguDari).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })} - ${new Date(mingguSampai).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`;
    return `${bulanOptions.find(b => b.value === selectedBulan)?.label} ${tahun}`;
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text(`Rekap Absensi - ${selectedKelasNama}`, 14, 15);
    doc.setFontSize(10);
    doc.text(`Periode: ${getPeriodeLabel()}`, 14, 22);
    doc.text(`Total Hadir: ${ringkasan.hadir} | Sakit: ${ringkasan.sakit} | Izin: ${ringkasan.izin} | Alpha: ${ringkasan.alpha}`, 14, 29);

    const rows = rekapData.map((item, i) => [
      i + 1,
      item.siswa?.nama || '-',
      item.siswa?.nis || '-',
      item.rekap.hadir,
      item.rekap.sakit,
      item.rekap.izin,
      item.rekap.alpha,
      item.rekap.total,
      `${getPersentase(item.rekap.hadir, item.rekap.total)}%`,
    ]);

    autoTable(doc, {
      startY: 34,
      head: [['No', 'Nama Siswa', 'NIS', 'Hadir', 'Sakit', 'Izin', 'Alpha', 'Total', 'Kehadiran']],
      body: rows,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [45, 212, 191], textColor: '#000' },
      alternateRowStyles: { fillColor: [245, 245, 245] },
    });

    doc.save(`Rekap_${selectedKelasNama}_${getPeriodeLabel()}.pdf`);
  };

  const exportExcel = () => {
    const rows = rekapData.map((item, i) => ({
      No: i + 1,
      'Nama Siswa': item.siswa?.nama || '-',
      NIS: item.siswa?.nis || '-',
      Hadir: item.rekap.hadir,
      Sakit: item.rekap.sakit,
      Izin: item.rekap.izin,
      Alpha: item.rekap.alpha,
      Total: item.rekap.total,
      'Kehadiran (%)': `${getPersentase(item.rekap.hadir, item.rekap.total)}%`,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rekap Absensi');
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buf]), `Rekap_${selectedKelasNama}_${getPeriodeLabel()}.xlsx`);
  };

  const ringkasanCards = [
    { label: 'Total Hadir', value: ringkasan.hadir, icon: MdCheckCircle, color: '#2dd4bf', bg: 'rgba(45, 212, 191, 0.1)' },
    { label: 'Total Sakit', value: ringkasan.sakit, icon: MdSick, color: '#facc15', bg: 'rgba(250, 204, 21, 0.1)' },
    { label: 'Total Izin', value: ringkasan.izin, icon: MdAssignment, color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.1)' },
    { label: 'Total Alpha', value: ringkasan.alpha, icon: MdCancel, color: '#f87171', bg: 'rgba(248, 113, 113, 0.1)' },
  ];

  return (
    <Layout>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          color: 'var(--text-primary)',
          fontSize: isMobile ? '20px' : '24px',
          fontWeight: '700', marginBottom: '4px',
        }}>
          Rekap Absensi
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Rekap kehadiran semua kelas
        </p>
      </div>

      {/* Filter Card */}
      <div style={{
        backgroundColor: 'var(--bg-card)', borderRadius: '12px',
        padding: '20px', border: '1px solid var(--border)', marginBottom: '20px',
      }}>

        {/* Pilih Kelas */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{
            display: 'block', color: 'var(--text-secondary)',
            fontSize: '13px', fontWeight: '500', marginBottom: '8px',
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
                const k = kelasList.find(k => k._id === e.target.value);
                setSelectedKelasNama(k?.nama || '');
              }}
              style={{
                width: '100%', padding: '11px 12px 11px 40px',
                backgroundColor: 'var(--bg-main)', border: '1px solid var(--border)',
                borderRadius: '8px', color: 'var(--text-primary)',
                fontSize: '14px', outline: 'none', cursor: 'pointer',
              }}
            >
              <option value="">Pilih kelas...</option>
              {kelasList.map(k => (
                <option key={k._id} value={k._id}>{k.nama}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Pilih Mode */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{
            display: 'block', color: 'var(--text-secondary)',
            fontSize: '13px', fontWeight: '500', marginBottom: '8px',
          }}>
            Periode
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['hari', 'minggu', 'bulan'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  flex: 1, padding: '9px', borderRadius: '8px',
                  border: `1px solid ${mode === m ? 'var(--accent)' : 'var(--border)'}`,
                  backgroundColor: mode === m ? 'rgba(45, 212, 191, 0.1)' : 'transparent',
                  color: mode === m ? 'var(--accent)' : 'var(--text-secondary)',
                  fontWeight: mode === m ? '600' : '400',
                  fontSize: '13px', cursor: 'pointer',
                  textTransform: 'capitalize', transition: 'all 0.2s',
                }}
              >
                {m === 'hari' ? 'Per Hari' : m === 'minggu' ? 'Per Minggu' : 'Per Bulan'}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Hari */}
        {mode === 'hari' && (
          <div>
            <label style={{
              display: 'block', color: 'var(--text-secondary)',
              fontSize: '13px', fontWeight: '500', marginBottom: '8px',
            }}>
              Pilih Tanggal
            </label>
            <input
              type="date" value={selectedTanggal}
              onChange={(e) => setSelectedTanggal(e.target.value)}
              style={{
                width: '100%', padding: '11px 12px',
                backgroundColor: 'var(--bg-main)', border: '1px solid var(--border)',
                borderRadius: '8px', color: 'var(--text-primary)',
                fontSize: '14px', outline: 'none',
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
        )}

        {/* Filter Minggu */}
        {mode === 'minggu' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gap: '12px',
          }}>
            <div>
              <label style={{
                display: 'block', color: 'var(--text-secondary)',
                fontSize: '13px', fontWeight: '500', marginBottom: '8px',
              }}>
                Dari Tanggal
              </label>
              <input
                type="date" value={mingguDari}
                onChange={(e) => setMingguDari(e.target.value)}
                style={{
                  width: '100%', padding: '11px 12px',
                  backgroundColor: 'var(--bg-main)', border: '1px solid var(--border)',
                  borderRadius: '8px', color: 'var(--text-primary)',
                  fontSize: '14px', outline: 'none',
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
            <div>
              <label style={{
                display: 'block', color: 'var(--text-secondary)',
                fontSize: '13px', fontWeight: '500', marginBottom: '8px',
              }}>
                Sampai Tanggal
              </label>
              <input
                type="date" value={mingguSampai}
                onChange={(e) => setMingguSampai(e.target.value)}
                style={{
                  width: '100%', padding: '11px 12px',
                  backgroundColor: 'var(--bg-main)', border: '1px solid var(--border)',
                  borderRadius: '8px', color: 'var(--text-primary)',
                  fontSize: '14px', outline: 'none',
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          </div>
        )}

        {/* Filter Bulan */}
        {mode === 'bulan' && (
          <div>
            <label style={{
              display: 'block', color: 'var(--text-secondary)',
              fontSize: '13px', fontWeight: '500', marginBottom: '8px',
            }}>
              Pilih Bulan
            </label>
            <select
              value={selectedBulan}
              onChange={(e) => setSelectedBulan(e.target.value)}
              style={{
                width: '100%', padding: '11px 12px',
                backgroundColor: 'var(--bg-main)', border: '1px solid var(--border)',
                borderRadius: '8px', color: 'var(--text-primary)',
                fontSize: '14px', outline: 'none', cursor: 'pointer',
              }}
            >
              {bulanOptions.map(b => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Ringkasan Stat */}
      {selectedKelas && rekapData.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
          gap: '12px', marginBottom: '20px',
        }}>
          {ringkasanCards.map(card => {
            const Icon = card.icon;
            return (
              <div key={card.label} style={{
                backgroundColor: 'var(--bg-card)', borderRadius: '12px',
                padding: '16px', border: '1px solid var(--border)',
              }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '8px',
                  backgroundColor: card.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '10px',
                }}>
                  <Icon size={20} color={card.color} />
                </div>
                <p style={{
                  color: 'var(--text-primary)', fontSize: '24px',
                  fontWeight: '700', lineHeight: '1', marginBottom: '4px',
                }}>
                  {card.value}
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                  {card.label}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Tombol Export */}
      {selectedKelas && rekapData.length > 0 && (
        <div style={{
          display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap',
        }}>
          <p style={{
            color: 'var(--text-secondary)', fontSize: '13px',
            alignSelf: 'center', flex: 1,
          }}>
            {rekapData.length} siswa • {getPeriodeLabel()}
          </p>
          <button
            onClick={exportPDF}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '9px 16px',
              backgroundColor: 'rgba(248, 113, 113, 0.1)',
              border: '1px solid #f87171', borderRadius: '8px',
              color: '#f87171', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f87171';
              e.currentTarget.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(248, 113, 113, 0.1)';
              e.currentTarget.style.color = '#f87171';
            }}
          >
            <MdDownload size={16} /> Export PDF
          </button>
          <button
            onClick={exportExcel}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '9px 16px',
              backgroundColor: 'rgba(74, 222, 128, 0.1)',
              border: '1px solid #4ade80', borderRadius: '8px',
              color: '#4ade80', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#4ade80';
              e.currentTarget.style.color = '#0f1117';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(74, 222, 128, 0.1)';
              e.currentTarget.style.color = '#4ade80';
            }}
          >
            <MdDownload size={16} /> Export Excel
          </button>
        </div>
      )}

      {/* Tabel Rekap */}
      {!selectedKelas ? (
        <div style={{
          backgroundColor: 'var(--bg-card)', borderRadius: '12px',
          padding: '48px', border: '1px solid var(--border)', textAlign: 'center',
        }}>
          <MdFilterList size={40} color="var(--text-secondary)" />
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '12px' }}>
            Pilih kelas untuk melihat rekap absensi
          </p>
        </div>
      ) : loading ? (
        <div style={{
          backgroundColor: 'var(--bg-card)', borderRadius: '12px',
          padding: '48px', border: '1px solid var(--border)',
          textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px',
        }}>
          Memuat data...
        </div>
      ) : rekapData.length === 0 ? (
        <div style={{
          backgroundColor: 'var(--bg-card)', borderRadius: '12px',
          padding: '48px', border: '1px solid var(--border)', textAlign: 'center',
        }}>
          <MdPerson size={40} color="var(--text-secondary)" />
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '12px' }}>
            Belum ada data absensi untuk periode ini
          </p>
        </div>
      ) : (
        <div style={{
          backgroundColor: 'var(--bg-card)', borderRadius: '12px',
          border: '1px solid var(--border)', overflow: 'hidden',
        }}>
          {/* Header Tabel */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr repeat(4, 36px)' : '2fr repeat(4, 1fr) 1fr',
            gap: '8px', padding: '14px 20px',
            backgroundColor: 'var(--bg-main)',
            borderBottom: '1px solid var(--border)',
          }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px', fontWeight: '600' }}>
              NAMA SISWA
            </p>
            {[
              { icon: MdCheckCircle, color: '#2dd4bf', label: 'HADIR' },
              { icon: MdSick, color: '#facc15', label: 'SAKIT' },
              { icon: MdAssignment, color: '#60a5fa', label: 'IZIN' },
              { icon: MdCancel, color: '#f87171', label: 'ALPHA' },
            ].map((s, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '4px',
              }}>
                <s.icon size={14} color={s.color} />
                {!isMobile && (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '12px', fontWeight: '600' }}>
                    {s.label}
                  </p>
                )}
              </div>
            ))}
            {!isMobile && (
              <p style={{
                color: 'var(--text-secondary)', fontSize: '12px',
                fontWeight: '600', textAlign: 'center',
              }}>
                KEHADIRAN
              </p>
            )}
          </div>

          {/* Baris Siswa */}
          {rekapData.map((item, i) => {
            const persen = getPersentase(item.rekap.hadir, item.rekap.total);
            return (
              <div key={i} style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr repeat(4, 36px)' : '2fr repeat(4, 1fr) 1fr',
                gap: '8px', padding: '14px 20px',
                borderBottom: i < rekapData.length - 1 ? '1px solid var(--border)' : 'none',
                alignItems: 'center',
              }}>
                <div>
                  <p style={{ color: 'var(--text-primary)', fontSize: '14px', fontWeight: '500' }}>
                    {item.siswa?.nama || '-'}
                  </p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>
                    {item.siswa?.nis || '-'}
                  </p>
                </div>
                <p style={{ color: '#2dd4bf', fontSize: '14px', fontWeight: '600', textAlign: 'center' }}>
                  {item.rekap.hadir}
                </p>
                <p style={{ color: '#facc15', fontSize: '14px', fontWeight: '600', textAlign: 'center' }}>
                  {item.rekap.sakit}
                </p>
                <p style={{ color: '#60a5fa', fontSize: '14px', fontWeight: '600', textAlign: 'center' }}>
                  {item.rekap.izin}
                </p>
                <p style={{ color: '#f87171', fontSize: '14px', fontWeight: '600', textAlign: 'center' }}>
                  {item.rekap.alpha}
                </p>
                {!isMobile && (
                  <div style={{ textAlign: 'center' }}>
                    <span style={{
                      color: persen >= 75 ? 'var(--accent)' : '#f87171',
                      backgroundColor: persen >= 75
                        ? 'rgba(45, 212, 191, 0.1)'
                        : 'rgba(248, 113, 113, 0.1)',
                      padding: '3px 10px', borderRadius: '99px',
                      fontSize: '13px', fontWeight: '700',
                    }}>
                      {persen}%
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}