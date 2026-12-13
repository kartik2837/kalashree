import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiBox,
  FiGrid,
  FiImage,
  FiShoppingBag,
  FiTag,
  FiFileText,
  FiLayout,
  FiInfo,
  FiMail,
  FiLogOut,
  FiMenu,
  FiX,
  FiUsers,
} from 'react-icons/fi';
import toast from 'react-hot-toast';

interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: <FiHome className="w-5 h-5" /> },
  { name: 'Products', path: '/admin/products', icon: <FiBox className="w-5 h-5" /> },
  { name: 'Categories', path: '/admin/categories', icon: <FiGrid className="w-5 h-5" /> },
  { name: 'Banners', path: '/admin/banners', icon: <FiImage className="w-5 h-5" /> },
  { name: 'Orders', path: '/admin/orders', icon: <FiShoppingBag className="w-5 h-5" /> },
  { name: 'Coupons', path: '/admin/coupons', icon: <FiTag className="w-5 h-5" /> },
  { name: 'Customers', path: '/admin/users', icon: <FiUsers className="w-5 h-5" /> },
  { name: 'About Page', path: '/admin/about', icon: <FiInfo className="w-5 h-5" /> },
  { name: 'Contact Page', path: '/admin/contact', icon: <FiMail className="w-5 h-5" /> },
  { name: 'Footer Manager', path: '/admin/footer', icon: <FiLayout className="w-5 h-5" /> },
  { name: 'Policies', path: '/admin/policies', icon: <FiFileText className="w-5 h-5" /> },
];

const Sidebar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
    navigate('/admin');
  };

  const renderNavLinks = () => (
    <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
              isActive
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md shadow-orange-500/20'
                : 'text-stone-300 hover:bg-stone-800/80 hover:text-white'
            }`
          }
        >
          {item.icon}
          <span>{item.name}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile Top Toggle Button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open Admin Menu"
        className="md:hidden fixed top-4 left-4 z-40 p-2.5 rounded-xl bg-stone-900 text-white shadow-lg border border-stone-700"
      >
        <FiMenu className="w-5 h-5" />
      </button>

      {/* Mobile Overlay Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-64 bg-stone-900 text-white h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-5 border-b border-stone-800 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-white">
                  Kalashree <span className="text-orange-500">Homz</span>
                </h2>
                <p className="text-[11px] text-stone-400 font-medium">Admin Control Panel</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-300 hover:text-white"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {renderNavLinks()}

            <div className="p-4 border-t border-stone-800">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white text-sm font-bold transition"
              >
                <FiLogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-stone-900 text-white border-r border-stone-800 z-30">
        <div className="px-6 py-5 border-b border-stone-800">
          <h2 className="text-xl font-extrabold tracking-tight text-white">
            Kalashree <span className="text-orange-500">Homz</span>
          </h2>
          <p className="text-xs text-stone-400 font-medium mt-0.5">Admin Management</p>
        </div>

        {renderNavLinks()}

        <div className="p-4 border-t border-stone-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white text-sm font-bold transition"
          >
            <FiLogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;