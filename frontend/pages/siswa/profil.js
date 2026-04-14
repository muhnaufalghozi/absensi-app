import { useState } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import useResponsive from '../../lib/useResponsive';
import {
  MdPerson,
  MdEmail,
  MdPhone,
  MdBadge,
  MdClass,
  MdLock,
  MdEdit,
  MdSave,
  MdClose,
  MdVisibility,
  MdVisibilityOff,
} from 'react-icons/md';

export default function SiswaProfil() {
  const { user } = useAuth();
  const { isMobile } = useResponsive();
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    nama: user?.nama || '',
    nomorHP: user?.nomorHP || '',
    password: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        nama: form.nama,
        nomorHP: form.nomorHP,
      };
      if (form.password) payload.password = form.password;

      await api.put(`/user/${user?.id}`, payload);
      setSuccess('Profil berhasil diperbarui!');
      setEditMode(false);
      setForm({ ...form, password: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memperbarui profil');
    } finally {
      setLoading(false);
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

  const infoRow = (icon, label, value) => {
    const Icon = icon;
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '14px 0',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          backgroundColor: 'rgba(45, 212, 191, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon size={18} color="var(--accent)" />
        </div>
        <div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{label}</p>
          <p style={{ color: 'var(--text-primary)', fontSize: '14px', fontWeight: '500' }}>
            {value || '-'}
          </p>
        </div>
      </div>
    );
  };

  return (
    <Layout>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          color: 'var(--text-primary)',
          fontSize: isMobile ? '20px' : '24px',
          fontWeight: '700',
        }}>
          Profil Saya
        </h1>
      </div>

      {/* Avatar dan Nama */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: '12px',
        padding: '24px',
        border: '1px solid var(--border)',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'var(--accent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          fontWeight: '700',
          color: '#0f1117',
          flexShrink: 0,
        }}>
          {user?.nama?.charAt(0).toUpperCase()}
        </div>
        <div>
          <p style={{
            color: 'var(--text-primary)',
            fontSize: '18px',
            fontWeight: '700',
          }}>
            {user?.nama}
          </p>
          <p style={{
            color: 'var(--accent)',
            fontSize: '13px',
            textTransform: 'capitalize',
            marginTop: '2px',
          }}>
            {user?.role}
          </p>
        </div>
      </div>

      {/* Info Profil */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: '12px',
        padding: '20px 24px',
        border: '1px solid var(--border)',
        marginBottom: '16px',
      }}>
        <p style={{
          color: 'var(--text-primary)',
          fontWeight: '600',
          fontSize: '15px',
          marginBottom: '4px',
        }}>
          Data Diri
        </p>

        {infoRow(MdPerson, 'Nama Lengkap', user?.nama)}
        {infoRow(MdEmail, 'Email', user?.email)}
        {infoRow(MdPhone, 'Nomor HP', user?.nomorHP)}
        {infoRow(MdBadge, 'NIS', user?.nis)}
        <div style={{ borderBottom: 'none' }}>
          {infoRow(MdClass, 'Kelas', user?.kelas?.nama)}
        </div>
      </div>

      {/* Success / Error */}
      {success && (
        <div style={{
          backgroundColor: 'rgba(45, 212, 191, 0.1)',
          border: '1px solid var(--accent)',
          borderRadius: '8px',
          padding: '12px',
          marginBottom: '16px',
          color: 'var(--accent)',
          fontSize: '13px',
        }}>
          {success}
        </div>
      )}
      {error && (
        <div style={{
          backgroundColor: '#450a0a',
          border: '1px solid #ef4444',
          borderRadius: '8px',
          padding: '12px',
          marginBottom: '16px',
          color: '#fca5a5',
          fontSize: '13px',
        }}>
          {error}
        </div>
      )}

      {/* Form Edit */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        borderRadius: '12px',
        padding: '20px 24px',
        border: '1px solid var(--border)',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}>
          <p style={{
            color: 'var(--text-primary)',
            fontWeight: '600',
            fontSize: '15px',
          }}>
            Edit Profil
          </p>
          {!editMode ? (
            <button
              onClick={() => setEditMode(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                backgroundColor: 'rgba(45, 212, 191, 0.1)',
                border: '1px solid var(--accent)',
                borderRadius: '8px',
                color: 'var(--accent)',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              <MdEdit size={16} /> Edit
            </button>
          ) : (
            <button
              onClick={() => {
                setEditMode(false);
                setError('');
                setForm({ nama: user?.nama, nomorHP: user?.nomorHP, password: '' });
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                backgroundColor: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                color: 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              <MdClose size={16} /> Batal
            </button>
          )}
        </div>

        {!editMode ? (
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '13px',
            textAlign: 'center',
            padding: '12px 0',
          }}>
            Klik tombol Edit untuk mengubah profil
          </p>
        ) : (
          <form onSubmit={handleSubmit}>

            {/* Nama */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{
                display: 'block',
                color: 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: '500',
                marginBottom: '8px',
              }}>
                Nama Lengkap
              </label>
              <div style={{ position: 'relative' }}>
                <MdPerson style={{
                  position: 'absolute', left: '12px', top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: '18px',
                }} />
                <input
                  name="nama"
                  value={form.nama}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

            {/* Nomor HP */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{
                display: 'block',
                color: 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: '500',
                marginBottom: '8px',
              }}>
                Nomor HP
              </label>
              <div style={{ position: 'relative' }}>
                <MdPhone style={{
                  position: 'absolute', left: '12px', top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: '18px',
                }} />
                <input
                  name="nomorHP"
                  value={form.nomorHP}
                  onChange={handleChange}
                  style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

            {/* Password Baru */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                color: 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: '500',
                marginBottom: '8px',
              }}>
                Password Baru <span style={{ color: 'var(--text-secondary)', fontWeight: '400' }}>(kosongkan jika tidak ingin ganti)</span>
              </label>
              <div style={{ position: 'relative' }}>
                <MdLock style={{
                  position: 'absolute', left: '12px', top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: '18px',
                }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Kosongkan jika tidak ingin ganti"
                  style={{ ...inputStyle, paddingRight: '40px' }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: '12px', top: '50%',
                    transform: 'translateY(-50%)', background: 'none',
                    border: 'none', cursor: 'pointer', color: 'var(--text-secondary)',
                    display: 'flex', alignItems: 'center',
                  }}
                >
                  {showPassword ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                </button>
              </div>
            </div>

            {/* Tombol Simpan */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: loading ? '#1e4a4a' : 'var(--accent)',
                color: '#0f1117',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.2s',
              }}
            >
              <MdSave size={18} />
              {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>

          </form>
        )}
      </div>
    </Layout>
  );
}