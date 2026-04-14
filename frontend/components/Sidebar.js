import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import Image from 'next/image';
import useResponsive from '../lib/useResponsive';
import {
  MdDashboard,
  MdClass,
  MdPeople,
  MdPerson,
  MdBarChart,
  MdAssignment,
  MdCheckCircle,
  MdCalendarToday,
  MdLogout,
  MdMenu,
  MdClose,
} from 'react-icons/md';
import { useState } from 'react';

const menuAdmin = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: MdDashboard },
  { label: 'Kelas', href: '/admin/kelas', icon: MdClass },
  { label: 'Guru', href: '/admin/guru', icon: MdPeople },
  { label: 'Siswa', href: '/admin/siswa', icon: MdPerson },
  { label: 'Absensi', href: '/admin/absensi', icon: MdCheckCircle },
  { label: 'Rekap', href: '/admin/rekap', icon: MdBarChart },
  { label: 'Profil', href: '/admin/profil', icon: MdAssignment },
];

const menuGuru = [
  { label: 'Dashboard', href: '/guru/dashboard', icon: MdDashboard },
  { label: 'Absensi', href: '/guru/absensi', icon: MdCheckCircle },
  { label: 'Rekap', href: '/guru/rekap', icon: MdBarChart },
  { label: 'Profil', href: '/guru/profil', icon: MdPerson },
];

const menuSiswa = [
  { label: 'Dashboard', href: '/siswa/dashboard', icon: MdDashboard },
  { label: 'Riwayat', href: '/siswa/riwayat', icon: MdCalendarToday },
  { label: 'Profil', href: '/siswa/profil', icon: MdPerson },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { isMobile } = useResponsive();
  const [isOpen, setIsOpen] = useState(false);

  let menu = [];
  if (user?.role === 'admin') menu = menuAdmin;
  if (user?.role === 'guru') menu = menuGuru;
  if (user?.role === 'siswa') menu = menuSiswa;

  const sidebarContent = (
    <aside style={{
      width: '240px',
      minHeight: '100vh',
      backgroundColor: 'var(--bg-sidebar)',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid var(--border)',
      height: '100%',
    }}>
      {/* Logo Jurusan */}
      <div style={{
        padding: '24px 20px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>
        <Image
          src="/images/sija.png"
          alt="Logo Jurusan"
          width={40}
          height={40}
          style={{ borderRadius: '6px' }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{
            color: 'var(--text-primary)',
            fontWeight: '700',
            fontSize: '13px',
            lineHeight: '1.3',
          }}>
            Sistem Absensi Kelas
          </p>
        </div>
        {/* Tombol close di mobile */}
        {isMobile && (
          <button
            onClick={() => setIsOpen(false)}
            style={{
              background: 'none', border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center',
              flexShrink: 0,
            }}
          >
            <MdClose size={22} />
          </button>
        )}
      </div>

      {/* Menu Navigasi */}
      <nav style={{ flex: 1, padding: '16px 12px' }}>
        {menu.map((item) => {
          const isActive = router.pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && setIsOpen(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                borderRadius: '8px',
                marginBottom: '4px',
                textDecoration: 'none',
                backgroundColor: isActive ? 'var(--accent)' : 'transparent',
                color: isActive ? '#0f1117' : 'var(--text-secondary)',
                fontWeight: isActive ? '600' : '400',
                fontSize: '14px',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#2d3148';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Info User & Logout */}
      <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px',
        }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '50%',
            backgroundColor: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', fontWeight: '700', color: '#0f1117', flexShrink: 0,
          }}>
            {user?.nama?.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              color: 'var(--text-primary)', fontSize: '13px', fontWeight: '600',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {user?.nama}
            </p>
            <p style={{
              color: 'var(--text-secondary)', fontSize: '11px', textTransform: 'capitalize',
            }}>
              {user?.role}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          style={{
            width: '100%', padding: '8px', borderRadius: '8px',
            border: '1px solid var(--danger)', backgroundColor: 'transparent',
            color: 'var(--danger)', fontSize: '13px', fontWeight: '600',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--danger)';
            e.currentTarget.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--danger)';
          }}
        >
          <MdLogout size={16} />
          Keluar
        </button>
      </div>
    </aside>
  );

  if (isMobile) {
    return (
      <>
        {/* Tombol Hamburger */}
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            top: '16px',
            left: '16px',
            zIndex: 1001,
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--text-primary)',
          }}
        >
          <MdMenu size={22} />
        </button>

        {/* Overlay gelap */}
        {isOpen && (
          <div
            onClick={() => setIsOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.6)',
              zIndex: 1002,
            }}
          />
        )}

        {/* Sidebar slide dari kiri */}
        <div style={{
          position: 'fixed',
          top: 0,
          left: isOpen ? 0 : '-260px',
          zIndex: 1003,
          height: '100vh',
          transition: 'left 0.3s ease',
          overflowY: 'auto',
        }}>
          {sidebarContent}
        </div>
      </>
    );
  }

  // Desktop — sidebar biasa
  return (
    <div style={{
      position: 'fixed',
      left: 0, top: 0,
      height: '100vh',
      overflowY: 'auto',
    }}>
      {sidebarContent}
    </div>
  );
}