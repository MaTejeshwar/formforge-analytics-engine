'use client';

import React, { useEffect } from 'react';
import { useAppStore } from '@/lib/store';

export default function AppInitializer({ children }: { children: React.ReactNode }) {
  const checkSession = useAppStore((state) => state.checkSession);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  return <>{children}</>;
}
