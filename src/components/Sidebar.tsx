import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Users, History, Download, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useItemStore } from '@/store/useItemStore';
import { useNeighborStore } from '@/store/useNeighborStore';
import { exportData } from '@/utils/exportUtils';

const navItems = [
  { path: '/', label: '首页', icon: LayoutDashboard },
  { path: '/items', label: '物品管理', icon: Package },
  { path: '/neighbors', label: '邻居管理', icon: Users },
  { path: '/history', label: '历史记录', icon: History },
];

export const Sidebar = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const items = useItemStore((state) => state.items);
  const neighbors = useNeighborStore((state) => state.neighbors);

  const handleExport = (format: 'csv' | 'json') => {
    exportData(format, items, neighbors);
  };

  const NavContent = () => (
    <>
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">邻里借还</h1>
            <p className="text-xs text-gray-500">物品登记工具</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-200'
                  : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
              }`}
            >
              <Icon className="w-5 h-5 mr-3" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <p className="text-xs text-gray-400 mb-3 px-4">数据备份</p>
        <div className="space-y-2">
          <button
            onClick={() => handleExport('csv')}
            className="w-full flex items-center px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <Download className="w-4 h-4 mr-3" />
            <span className="text-sm">导出 CSV</span>
          </button>
          <button
            onClick={() => handleExport('json')}
            className="w-full flex items-center px-4 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <Download className="w-4 h-4 mr-3" />
            <span className="text-sm">导出 JSON</span>
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-4 px-4 text-center">
          数据仅保存在本地浏览器
        </p>
      </div>
    </>
  );

  return (
    <>
      {/* 移动端顶部栏 */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-lg border-b border-gray-100 z-40 flex items-center justify-between px-4">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-gray-800">邻里借还</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* 移动端菜单 */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-30">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute top-16 left-0 right-0 bg-white shadow-xl max-h-[calc(100vh-4rem)] overflow-y-auto">
            <NavContent />
          </div>
        </div>
      )}

      {/* 桌面端侧边栏 */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white/80 backdrop-blur-lg border-r border-gray-100 h-screen sticky top-0">
        <NavContent />
      </aside>
    </>
  );
};
