import { useState, useEffect } from 'react';

export default function useResponsive() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const cek = () => setIsMobile(window.innerWidth <= 768);
    cek();
    window.addEventListener('resize', cek);
    return () => window.removeEventListener('resize', cek);
  }, []);

  return { isMobile };
}