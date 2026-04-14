import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../lib/api';
import useResponsive from '../../lib/useResponsive';
import {
  MdPerson,
  MdEdit,
  MdDelete,
  MdClose,
  MdSave,
  MdSearch,
  MdEmail,
  MdPhone,
  MdBadge,
  MdClass,
  MdLock,
  MdVisibility,
  MdVisibilityOff,
} from 'react-icons/md';

export default function AdminSiswa() {
  const { isMobile } = useResponsive();
  const [siswaList, setSiswaList] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [loadingSave, setLoadingSave] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    nama: '', email: '', nis: '', kelas: '', nomorHP: '', password: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [siswaRes, kelasRes] = await Promise.all([
        api.get('/user/siswa'),
        api.get('/kelas'),
      ]);
      setSiswaList(siswaRes.data);
      setFiltered(siswaRes.data);
      setKelasList(kelasRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Filter search & kelas
  useEffect(() => {
    let result = siswaList;
    if (search) {
      result = result.filter(s =>
        s.nama.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        (s.nis || '').toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filterKelas) {
      result = result.filter(s => {
        const kelasId = s.kelas?._id || s.kelas;
        return kelasId?.toString() === filterKelas;
      });
    }
    setFiltered(result);
  }, [search, filterKelas, siswaList]);

  const openEdit = (siswa) => {
    setEditData(siswa);
    setForm({
      nama: siswa.nama,
      email: siswa.email,
      nis: siswa.nis || '',
      kelas: siswa.kelas?._id || siswa.kelas || '',
      nomorHP: siswa.nomorHP || '',
      password: '',
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoadingSave(true);
    setError('');
    try {
      const payload = {
        nama: form.nama,
        email: form.email,
        nis: form.nis,
        kelas: form.kelas,
        nomorHP: form.nomorHP,
      };
      if (form.password) payload.password = form.password;

      await api.put(`/user/${editData._id}`, payload);
      setSuccess('Data siswa berhasil diupdate!');
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan');
    } finally {
      setLoadingSave(false);
    }
  };

  const handleHapus = async (id) => {
    if (!confirm('Yakin ingin menghapus siswa ini?')) return;
    try {
      await api.delete(`/user/${id}`);
      setSuccess('Siswa berhasil dihapus!');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus siswa');
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 12px 11px 40px',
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

  const iconStyle = {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-secondary)',
    fontSize: '18px',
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
            Kelola Siswa
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            {siswaList.length} siswa terdaftar
          </p>
        </div>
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

      {/* Search & Filter */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr',
        gap: '12px',
        marginBottom: '20px',
      }}>
        <div style={{ position: 'relative' }}>
          <MdSearch style={{
            position: 'absolute', left: '12px', top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-secondary)', fontSize: '20px',
          }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, atau NIS..."
            style={{
              width: '100%',
              padding: '12px 12px 12px 42px',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              color: 'var(--text-primary)',
              fontSize: '14px',
              outline: 'none',
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
          />
        </div>
        <select
          value={filterKelas}
          onChange={(e) => setFilterKelas(e.target.value)}
          style={{
            padding: '12px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            color: 'var(--text-primary)',
            fontSize: '14px',
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          <option value="">Semua Kelas</option>
          {kelasList.map(k => (
            <option key={k._id} value={k._id}>{k.nama}</option>
          ))}
        </select>
      </div>

      {/* List Siswa */}
      {loading ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Memuat...</p>
      ) : filtered.length === 0 ? (
        <div style={{
          backgroundColor: 'var(--bg-card)',
          borderRadius: '12px',
          padding: '48px',
          border: '1px solid var(--border)',
          textAlign: 'center',
        }}>
          <MdPerson size={40} color="var(--text-secondary)" />
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '12px' }}>
            {search || filterKelas ? 'Siswa tidak ditemukan' : 'Belum ada siswa terdaftar'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map(siswa => (
            <div key={siswa._id} style={{
              backgroundColor: 'var(--bg-card)',
              borderRadius: '12px',
              padding: '16px 20px',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: isMobile ? 'wrap' : 'nowrap',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
                <div style={{
                  width: '44px', height: '44px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(96, 165, 250, 0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '18px', fontWeight: '700', color: '#60a5fa',
                  flexShrink: 0,
                }}>
                  {siswa.nama?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ color: 'var(--text-primary)', fontWeight: '700', fontSize: '15px' }}>
                    {siswa.nama}
                  </p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '2px' }}>
                    {siswa.kelas?.nama || '-'} • NIS: {siswa.nis || '-'}
                  </p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                    {siswa.email}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                <button
                  onClick={() => openEdit(siswa)}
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
                  onClick={() => handleHapus(siswa._id)}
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

      {/* Modal Edit */}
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
            maxWidth: '460px',
            border: '1px solid var(--border)',
            maxHeight: '90vh',
            overflowY: 'auto',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px',
            }}>
              <h2 style={{ color: 'var(--text-primary)', fontSize: '17px', fontWeight: '700' }}>
                Edit Data Siswa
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
              {/* Nama */}
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Nama Lengkap</label>
                <div style={{ position: 'relative' }}>
                  <MdPerson style={iconStyle} />
                  <input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    required style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>

              {/* Email */}
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Email</label>
                <div style={{ position: 'relative' }}>
                  <MdEmail style={iconStyle} />
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>

              {/* NIS */}
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>NIS</label>
                <div style={{ position: 'relative' }}>
                  <MdBadge style={iconStyle} />
                  <input value={form.nis} onChange={(e) => setForm({ ...form, nis: e.target.value })}
                    style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>

              {/* Kelas */}
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Kelas</label>
                <div style={{ position: 'relative' }}>
                  <MdClass style={iconStyle} />
                  <select value={form.kelas} onChange={(e) => setForm({ ...form, kelas: e.target.value })}
                    required style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'}>
                    <option value="">Pilih kelas...</option>
                    {kelasList.map(k => (
                      <option key={k._id} value={k._id}>{k.nama}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Nomor HP */}
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Nomor HP</label>
                <div style={{ position: 'relative' }}>
                  <MdPhone style={iconStyle} />
                  <input value={form.nomorHP} onChange={(e) => setForm({ ...form, nomorHP: e.target.value })}
                    style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>

              {/* Password */}
              <div style={{ marginBottom: '24px' }}>
                <label style={labelStyle}>
                  Password Baru{' '}
                  <span style={{ color: 'var(--text-secondary)', fontWeight: '400' }}>
                    (kosongkan jika tidak ingin ganti)
                  </span>
                </label>
                <div style={{ position: 'relative' }}>
                  <MdLock style={iconStyle} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Kosongkan jika tidak ingin ganti"
                    style={{ ...inputStyle, paddingRight: '40px' }}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                    position: 'absolute', right: '12px', top: '50%',
                    transform: 'translateY(-50%)', background: 'none',
                    border: 'none', cursor: 'pointer', color: 'var(--text-secondary)',
                    display: 'flex', alignItems: 'center',
                  }}>
                    {showPassword ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                  </button>
                </div>
              </div>

              {/* Tombol */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{
                  flex: 1, padding: '11px',
                  backgroundColor: 'transparent',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-secondary)',
                  fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                }}>
                  Batal
                </button>
                <button type="submit" disabled={loadingSave} style={{
                  flex: 1, padding: '11px',
                  backgroundColor: loadingSave ? '#1e4a4a' : 'var(--accent)',
                  border: 'none', borderRadius: '8px',
                  color: '#0f1117',
                  fontSize: '14px', fontWeight: '700',
                  cursor: loadingSave ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                }}>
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