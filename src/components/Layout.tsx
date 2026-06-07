import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useEffect } from 'react';
import { useItemStore } from '@/store/useItemStore';

export const Layout = () => {
  const checkOverdueItems = useItemStore((state) => state.checkOverdueItems);

  useEffect(() => {
    checkOverdueItems();
    const interval = setInterval(checkOverdueItems, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [checkOverdueItems]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="flex">
        <Sidebar />
        <main className="flex-1 min-h-screen">
          <div className="pt-16 lg:pt-0 p-4 lg:p-8">
            <div className="max-w-7xl mx-auto">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
