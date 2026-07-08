import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const sidebarWidth = collapsed ? 64 : 240;

  return (
    <div className="min-h-screen" style={{ background: '#F5F7FA' }}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <Topbar sidebarCollapsed={collapsed} />
      <main
        className="transition-all duration-300 pt-14"
        style={{ marginLeft: `${sidebarWidth}px` }}
      >
        <div className="p-6 animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
