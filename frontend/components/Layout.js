import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import useResponsive from '../lib/useResponsive';

export default function Layout({ children }) {
  const { user, loading } = useAuth();
  const { isMobile } = useResponsive();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading]);

  if (loading) return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'var(--bg-main)',
      color: 'var(--text-primary)',
    }}>
      Memuat...
    </div>
  );

  if (!user) return null;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{
        marginLeft: isMobile ? '0' : '240px',
        flex: 1,
        padding: isMobile ? '72px 16px 24px' : '32px',
        backgroundColor: 'var(--bg-main)',
        minHeight: '100vh',
      }}>
        {children}
      </main>
    </div>
  );
}