import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../lib/api';
import useResponsive from '../../lib/useResponsive';
import {
  MdAdd,
  MdEdit,
  MdDelete,
  MdClass,
  MdClose,
  MdSave,
} from 'react-icons/md';

export default function AdminKelas() {
  const { isMobile } = useResponsive();
  const [kelasList, setKelasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState({ nama: '', tingkat: '', huruf: '', tahunAjaran: '2024/2025' });
  const [loadingSave, setLoadingSave] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchKelas = async () => {
    setLoading(true);
    try {
      const res = await api.get('/kelas');
      setKelasList(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchKelas(); }, []);

  const openTambah = () => {
    setEditData(null);
    setForm({ nama: '', tingkat: '', huruf: '', tahunAjaran: '2024/2025' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (kelas) => {
    setEditData(kelas);
    setForm({
      nama: kelas.nama,
      tingkat: kelas.tingkat,
      huruf: kelas.huruf,
      tahunAjaran: kelas.tahunAjaran,
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingSave(true);
    setError('');
    try {
      if (editData) {
        await api.put(`/kelas/${editData._id}`, form);
        setSuccess('Kelas berhasil diupdate!');
      } else {
        await api.post('/kelas', form);
        setSuccess('Kelas berhasil ditambahkan!');
      }
      setShowModal(false);
      fetchKelas();
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan');
    } finally {
      setLoadingSave(false);
    }
  };

  const handleHapus = async (id) => {
    if (!confirm('Yakin ingin menghapus kelas ini?')) return;
    try {
      await api.delete(`/kelas/${id}`);
      setSuccess('Kelas berhasil dihapus!');
      fetchKelas();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus kelas');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 12px',
    backgroundColor: 'var(--bg-main)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
  };

  const labelStyle = {
    display: 'block',
    color: 'var(--text-secondary)',
    fontSize: '13px',
    fontWeight: '500',
    marginBottom: '8px',
  };

  return (
    <Layout>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <div>
          <h1 style={{
            color: 'var(--text-primary)',
            fontSize: isMobile ? '20px' : '24px',
            fontWeight: '700',
            marginBottom: '4px',
          }}>
            Kelola Kelas
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            {kelasList.length} kelas terdaftar
          </p>
        </div>
        <button
          onClick={openTambah}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            backgroundColor: 'var(--accent)',
            border: 'none',
            borderRadius: '8px',
            color: '#0f1117',
            fontSize: '14px',
            fontWeight: '700',
            cursor: 'pointer',
          }}
        >
          <MdAdd size={18} /> Tambah Kelas
        </button>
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

      {/* List Kelas */}
      {loading ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Memuat...</p>
      ) : kelasList.length === 0 ? (
        <div style={{
          backgroundColor: 'var(--bg-card)',
          borderRadius: '12px',
          padding: '48px',
          border: '1px solid var(--border)',
          textAlign: 'center',
        }}>
          <MdClass size={40} color="var(--text-secondary)" />
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '12px' }}>
            Belum ada kelas terdaftar
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
          gap: '12px',
        }}>
          {kelasList.map(kelas => (
            <div key={kelas._id} style={{
              backgroundColor: 'var(--bg-card)',
              borderRadius: '12px',
              padding: '18px 20px',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '44px', height: '44px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(45, 212, 191, 0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <MdClass size={22} color="var(--accent)" />
                </div>
                <div>
                  <p style={{ color: 'var(--text-primary)', fontWeight: '700', fontSize: '15px' }}>
                    {kelas.nama}
                  </p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '2px' }}>
                    Tingkat {kelas.tingkat} • {kelas.tahunAjaran}
                  </p>
                </div>
              </div>

              {/* Tombol Aksi */}
              <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                <button
                  onClick={() => openEdit(kelas)}
                  style={{
                    padding: '8px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'transparent',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--accent)';
                    e.currentTarget.style.color = 'var(--accent)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }}
                >
                  <MdEdit size={18} />
                </button>
                <button
                  onClick={() => handleHapus(kelas._id)}
                  style={{
                    padding: '8px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    backgroundColor: 'transparent',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#ef4444';
                    e.currentTarget.style.color = '#ef4444';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }}
                >
                  <MdDelete size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah/Edit */}
      {showModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px',
        }}>
          <div style={{
            backgroundColor: 'var(--bg-card)',
            borderRadius: '16px',
            padding: '28px',
            width: '100%',
            maxWidth: '440px',
            border: '1px solid var(--border)',
          }}>
            {/* Header Modal */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px',
            }}>
              <h2 style={{ color: 'var(--text-primary)', fontSize: '17px', fontWeight: '700' }}>
                {editData ? 'Edit Kelas' : 'Tambah Kelas'}
              </h2>
              <button onClick={() => setShowModal(false)} style={{
                background: 'none', border: 'none',
                color: 'var(--text-secondary)', cursor: 'pointer',
                display: 'flex', alignItems: 'center',
              }}>
                <MdClose size={22} />
              </button>
            </div>

            {error && (
              <div style={{
                backgroundColor: '#450a0a',
                border: '1px solid #ef4444',
                borderRadius: '8px',
                padding: '10px 12px',
                marginBottom: '16px',
                color: '#fca5a5',
                fontSize: '13px',
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Nama Kelas */}
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Nama Kelas</label>
                <input
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Contoh: XII SIJA A"
                  required
                  style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              {/* Tingkat & Huruf */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '14px',
              }}>
                <div>
                  <label style={labelStyle}>Tingkat</label>
                  <select
                    value={form.tingkat}
                    onChange={(e) => setForm({ ...form, tingkat: e.target.value })}
                    required
                    style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                  >
                    <option value="">Pilih...</option>
                    <option value="1">1 (X)</option>
                    <option value="2">2 (XI)</option>
                    <option value="3">3 (XII)</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Rambel</label>
                  <select
                    value={form.huruf}
                    onChange={(e) => setForm({ ...form, huruf: e.target.value })}
                    required
                    style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                  >
                    <option value="">Pilih...</option>
                    {['A', 'B', 'C', 'D', 'E'].map(h => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tahun Ajaran */}
              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>Tahun Ajaran</label>
                <input
                  value={form.tahunAjaran}
                  onChange={(e) => setForm({ ...form, tahunAjaran: e.target.value })}
                  placeholder="Contoh: 2024/2025"
                  required
                  style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              {/* Tombol */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    flex: 1, padding: '11px',
                    backgroundColor: 'transparent',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    color: 'var(--text-secondary)',
                    fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                  }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loadingSave}
                  style={{
                    flex: 1, padding: '11px',
                    backgroundColor: loadingSave ? '#1e4a4a' : 'var(--accent)',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#0f1117',
                    fontSize: '14px', fontWeight: '700',
                    cursor: loadingSave ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  }}
                >
                  <MdSave size={16} />
                  {loadingSave ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}