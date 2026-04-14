import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../lib/api';
import useResponsive from '../../lib/useResponsive';
import {
  MdPeople,
  MdEdit,
  MdDelete,
  MdClose,
  MdSave,
  MdSearch,
  MdPerson,
  MdEmail,
  MdPhone,
  MdBadge,
  MdSchool,
  MdLock,
  MdVisibility,
  MdVisibilityOff,
} from 'react-icons/md';

export default function AdminGuru() {
  const { isMobile } = useResponsive();
  const [guruList, setGuruList] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [loadingSave, setLoadingSave] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    nama: '', email: '', nip: '', mataPelajaran: '', nomorHP: '', password: '',
  });

  const fetchGuru = async () => {
    setLoading(true);
    try {
      const res = await api.get('/user/guru');
      setGuruList(res.data);
      setFiltered(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGuru(); }, []);

  useEffect(() => {
    const result = guruList.filter(g =>
      g.nama.toLowerCase().includes(search.toLowerCase()) ||
      g.email.toLowerCase().includes(search.toLowerCase()) ||
      (g.mataPelajaran || '').toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(result);
  }, [search, guruList]);

  const openEdit = (guru) => {
    setEditData(guru);
    setForm({
      nama: guru.nama,
      email: guru.email,
      nip: guru.nip || '',
      mataPelajaran: guru.mataPelajaran || '',
      nomorHP: guru.nomorHP || '',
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
        nip: form.nip,
        mataPelajaran: form.mataPelajaran,
        nomorHP: form.nomorHP,
      };
      if (form.password) payload.password = form.password;

      await api.put(`/user/${editData._id}`, payload);
      setSuccess('Data guru berhasil diupdate!');
      setShowModal(false);
      fetchGuru();
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan');
    } finally {
      setLoadingSave(false);
    }
  };

  const handleHapus = async (id) => {
    if (!confirm('Yakin ingin menghapus guru ini?')) return;
    try {
      await api.delete(`/user/${id}`);
      setSuccess('Guru berhasil dihapus!');
      fetchGuru();
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menghapus guru');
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
            Kelola Guru
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            {guruList.length} guru terdaftar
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

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '20px' }}>
        <MdSearch style={{
          position: 'absolute', left: '12px', top: '50%',
          transform: 'translateY(-50%)',
          color: 'var(--text-secondary)', fontSize: '20px',
        }} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, email, atau mata pelajaran..."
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

      {/* List Guru */}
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
          <MdPeople size={40} color="var(--text-secondary)" />
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '12px' }}>
            {search ? 'Guru tidak ditemukan' : 'Belum ada guru terdaftar'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map(guru => (
            <div key={guru._id} style={{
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
                {/* Avatar */}
                <div style={{
                  width: '44px', height: '44px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(167, 139, 250, 0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '18px', fontWeight: '700', color: '#a78bfa',
                  flexShrink: 0,
                }}>
                  {guru.nama?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ color: 'var(--text-primary)', fontWeight: '700', fontSize: '15px' }}>
                    {guru.nama}
                  </p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '2px' }}>
                    {guru.mataPelajaran || '-'} • {guru.email}
                  </p>
                  {guru.nip && (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                      NIP: {guru.nip}
                    </p>
                  )}
                </div>
              </div>

              {/* Tombol Aksi */}
              <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                <button
                  onClick={() => openEdit(guru)}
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
                  onClick={() => handleHapus(guru._id)}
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
                Edit Data Guru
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

              {/* NIP */}
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>NIP</label>
                <div style={{ position: 'relative' }}>
                  <MdBadge style={iconStyle} />
                  <input value={form.nip} onChange={(e) => setForm({ ...form, nip: e.target.value })}
                    style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>

              {/* Mata Pelajaran */}
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Mata Pelajaran</label>
                <div style={{ position: 'relative' }}>
                  <MdSchool style={iconStyle} />
                  <input value={form.mataPelajaran} onChange={(e) => setForm({ ...form, mataPelajaran: e.target.value })}
                    style={inputStyle}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'} />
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