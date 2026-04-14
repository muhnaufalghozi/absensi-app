import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        if (user.role === 'admin') router.push('/admin/dashboard');
        if (user.role === 'guru') router.push('/guru/dashboard');
        if (user.role === 'siswa') router.push('/siswa/dashboard');
      } else {
        router.push('/login');
      }
    }
  }, [user, loading]);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg-main)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--text-secondary)',
      fontSize: '14px',
    }}>
      Memuat...
    </div>
  );
}