import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Image from 'next/image';
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import useResponsive from '../lib/useResponsive';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { isMobile } = useResponsive();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan, coba lagi');
    } finally {
      setLoading(false);
    }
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
        maxWidth: isMobile ? '100%' : '420px',
      }}>

        {/* Logo Jurusan */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: isMobile ? '28px' : '40px',
          gap: '16px',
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
              fontSize: isMobile ? '18px' : '22px',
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
            marginBottom: '24px',
          }}>
            Masuk ke Akun
          </h2>

          {/* Error */}
          {error && (
            <div style={{
              backgroundColor: '#450a0a',
              border: '1px solid #ef4444',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '20px',
              color: '#fca5a5',
              fontSize: '13px',
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Input Email */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                color: 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: '500',
                marginBottom: '8px',
              }}>
                Email
              </label>
              <div style={{ position: 'relative' }}>
                <MdEmail style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-secondary)',
                  fontSize: '18px',
                }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nyobain@email.com"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 12px 12px 40px',
                    backgroundColor: 'var(--bg-main)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontSize: isMobile ? '16px' : '14px',
                    outline: 'none',
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

            {/* Input Password */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                color: 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: '500',
                marginBottom: '8px',
              }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <MdLock style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-secondary)',
                  fontSize: '18px',
                }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  required
                  style={{
                    width: '100%',
                    padding: '12px 40px 12px 40px',
                    backgroundColor: 'var(--bg-main)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontSize: isMobile ? '16px' : '14px',
                    outline: 'none',
                  }}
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

            {/* Tombol Login */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px',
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
              {loading ? 'Memproses...' : 'Masuk'}
            </button>

          </form>
        </div>

        {/* Register */}
        <p style={{
          textAlign: 'center',
          marginTop: '20px',
          color: 'var(--text-secondary)',
          fontSize: '13px',
        }}>
          Belum punya akun?{' '}
          <a href="/register" style={{
            color: 'var(--accent)',
            fontWeight: '600',
            textDecoration: 'none',
          }}>
            Daftar di sini
          </a>
        </p>

      </div>
    </div>
  );
}