import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';
import api from '../lib/api';
import Cookies from 'js-cookie';
import useResponsive from '../lib/useResponsive';
import {
  MdEmail,
  MdLock,
  MdPerson,
  MdPhone,
  MdVisibility,
  MdVisibilityOff,
  MdSchool,
  MdBadge,
} from 'react-icons/md';

export default function Register() {
  const router = useRouter();
  const { isMobile } = useResponsive();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('siswa');
  const [kelasList, setKelasList] = useState([]);
  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: '',
    nomorHP: '',
    nip: '',
    mataPelajaran: '',
    nis: '',
    kelas: '',
  });

  // Fetch kelas saat halaman pertama dibuka
  useEffect(() => {
    const fetchKelas = async () => {
      try {
        const res = await api.get('/kelas/publik');
        setKelasList(res.data);
      } catch {
        setError('Gagal memuat daftar kelas');
      }
    };
    fetchKelas();
  }, []);

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        nama: form.nama,
        email: form.email,
        password: form.password,
        nomorHP: form.nomorHP,
        role,
      };

      

      if (role === 'siswa') {
        payload.nis = form.nis;
        payload.kelas = form.kelas;
      }

      const res = await api.post('/auth/register', payload);
      const { token, user } = res.data;

      Cookies.set('token', token, { expires: 7 });
      Cookies.set('user', JSON.stringify(user), { expires: 7 });

    
      if (user.role === 'siswa') router.push('/siswa/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan, coba lagi');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 12px 12px 40px',
    backgroundColor: 'var(--bg-main)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontSize: isMobile ? '16px' : '14px',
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
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg-main)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: isMobile ? '16px' : '20px',
    }}>
      <div style={{
        width: '100%',
        maxWidth: isMobile ? '100%' : '460px',
      }}>

        {/* Logo  Jurusan */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: isMobile ? '24px' : '32px',
          gap: '12px',
        }}>
          <Image
            src="/images/sija.png"
            alt="Logo Jurusan"
            width={isMobile ? 100 : 100}
            height={isMobile ? 100 : 100}
          />
          <div style={{ textAlign: 'center' }}>
            <h1 style={{
              color: 'var(--text-primary)',
              fontSize: isMobile ? '18px' : '20px',
              fontWeight: '700',
              marginBottom: '4px',
            }}>
              Sistem Absensi Kelas
            </h1>
          </div>
        </div>

        {/* Card Form */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          borderRadius: isMobile ? '12px' : '16px',
          padding: isMobile ? '24px 20px' : '32px',
          border: '1px solid var(--border)',
        }}>
          <h2 style={{
            color: 'var(--text-primary)',
            fontSize: isMobile ? '16px' : '18px',
            fontWeight: '700',
            marginBottom: '20px',
          }}>
            Buat Akun Baru
          </h2>

          {/* Pilih Role */}
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Daftar sebagai</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {['siswa'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleChange(r)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: '8px',
                    border: `1px solid ${role === r ? 'var(--accent)' : 'var(--border)'}`,
                    backgroundColor: role === r ? 'rgba(45, 212, 191, 0.1)' : 'transparent',
                    color: role === r ? 'var(--accent)' : 'var(--text-secondary)',
                    fontWeight: role === r ? '600' : '400',
                    fontSize: '14px',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    transition: 'all 0.2s',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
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

          <form onSubmit={handleSubmit}>

            {/* Nama */}
            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Nama Lengkap</label>
              <div style={{ position: 'relative' }}>
                <MdPerson style={iconStyle} />
                <input
                  name="nama"
                  value={form.nama}
                  onChange={handleChange}
                  placeholder="Nama lengkap"
                  required
                  style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

            {/* Email */}
            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Email</label>
              <div style={{ position: 'relative' }}>
                <MdEmail style={iconStyle} />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="contoh@email.com"
                  required
                  style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <MdLock style={iconStyle} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimal 6 karakter"
                  required
                  minLength={6}
                  style={{ ...inputStyle, paddingRight: '40px' }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {showPassword ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                </button>
              </div>
            </div>

            {/* Nomor HP */}
            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Nomor HP</label>
              <div style={{ position: 'relative' }}>
                <MdPhone style={iconStyle} />
                <input
                  name="nomorHP"
                  value={form.nomorHP}
                  onChange={handleChange}
                  placeholder="08xxxxxxxxxx"
                  style={inputStyle}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

      
            {/* Khusus SISWA */}
            {role === 'siswa' && (
              <>
                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>NIS</label>
                  <div style={{ position: 'relative' }}>
                    <MdBadge style={iconStyle} />
                    <input
                      name="nis"
                      value={form.nis}
                      onChange={handleChange}
                      placeholder="Nomor Induk Siswa"
                      style={inputStyle}
                      onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                    />
                  </div>
                </div>
                <div style={{ marginBottom: '14px' }}>
                  <label style={labelStyle}>Kelas</label>
                  <select
                    name="kelas"
                    value={form.kelas}
                    onChange={handleChange}
                    required
                    style={{
                      ...inputStyle,
                      paddingLeft: '12px',
                    }}
                    onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                  >
                    <option value="">Pilih kelas...</option>
                    {kelasList.map((k) => (
                      <option key={k._id} value={k._id}>
                    {k.nama}
                    </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Tombol Daftar */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px',
                marginTop: '8px',
                backgroundColor: loading ? '#1e4a4a' : 'var(--accent)',
                color: '#0f1117',
                border: 'none',
                borderRadius: '8px',
                fontSize: isMobile ? '16px' : '15px',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!loading) e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
              }}
              onMouseLeave={(e) => {
                if (!loading) e.currentTarget.style.backgroundColor = 'var(--accent)';
              }}
            >
              {loading ? 'Memproses...' : 'Daftar'}
            </button>

          </form>
        </div>

        {/* Jika sudah mempunyai akun */}
        <p style={{
          textAlign: 'center',
          marginTop: '20px',
          color: 'var(--text-secondary)',
          fontSize: '13px',
        }}>
          Sudah punya akun?{' '}
          <a href="/login" style={{
            color: 'var(--accent)',
            fontWeight: '600',
            textDecoration: 'none',
          }}>
            Masuk di sini
          </a>
        </p>

      </div>
    </div>
  );
}