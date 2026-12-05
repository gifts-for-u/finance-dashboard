import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownRight, 
  PieChart, 
  FileText,
  User,
  Moon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sun,
  Menu,
  X,
  Download,
  Upload
} from 'lucide-react';

import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { OfflineBanner } from './States';
import ImportBackupModal from './ImportBackupModal';
import { parseAndValidateBackup } from '../utils/backup';

const Layout = ({ children, title }) => {
  const location = useLocation();
  const { currentDate, changeMonth, theme, toggleTheme, isOffline, exportAllDataToJson, importBackupData } = useFinance();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopMenuOpen, setIsDesktopMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [pendingBackupPayload, setPendingBackupPayload] = useState(null);
  const desktopMenuRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isDesktopMenuOpen) return;
    const handleClickOutside = (e) => {
      if (desktopMenuRef.current && !desktopMenuRef.current.contains(e.target)) {
        setIsDesktopMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setIsDesktopMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isDesktopMenuOpen]);

  const handleExportJson = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const { jsonString, filename } = await exportAllDataToJson();
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Backup JSON berhasil diekspor!');
      setIsDesktopMenuOpen(false);
      setIsMobileMenuOpen(false);
    } catch (err) {
      toast.error(err.message || 'Gagal mengekspor data JSON.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleTriggerImport = () => {
    setIsDesktopMenuOpen(false);
    setIsMobileMenuOpen(false);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const rawText = await file.text();
      const payload = parseAndValidateBackup(rawText);
      setPendingBackupPayload(payload);
    } catch (err) {
      toast.error(err.message || 'File backup JSON tidak valid.');
    }
  };

  const handleConfirmImport = async (mode) => {
    if (!pendingBackupPayload || isImporting) return;
    setIsImporting(true);
    try {
      await importBackupData(pendingBackupPayload, mode);
      toast.success(mode === 'MERGE' ? 'Data berhasil digabungkan!' : 'Semua data berhasil dipulihkan!');
      setPendingBackupPayload(null);
    } catch (err) {
      toast.error(err.message || 'Gagal mengimpor data JSON.');
    } finally {
      setIsImporting(false);
    }
  };

  const desktopNavItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Pemasukan', path: '/income', icon: ArrowUpRight },
    { name: 'Pengeluaran', path: '/expenses', icon: ArrowDownRight },
    { name: 'Anggaran', path: '/budget', icon: PieChart },
    { name: 'Laporan', path: '/reports', icon: FileText },
  ];

  const mobileNavItems = [
    { name: 'Anggaran', path: '/budget', icon: PieChart },
    { name: 'Pengeluaran', path: '/expenses', icon: ArrowDownRight },
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Pemasukan', path: '/income', icon: ArrowUpRight },
    { name: 'Laporan', path: '/reports', icon: FileText },
  ];

  const [hoveredTab, setHoveredTab] = useState(null);

  const formattedDate = new Intl.DateTimeFormat('id-ID', { 
    month: 'long', 
    year: 'numeric' 
  }).format(currentDate);

  return (
    <div className="min-h-screen bg-background text-foreground p-4 pb-28 md:p-6 md:pb-6 lg:p-10 lg:pb-10 relative">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-xl focus:font-bold focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>
      <div className="flex justify-between items-center md:hidden mb-6 sticky top-0 bg-background/95 backdrop-blur-3xl p-4 -mx-4 z-40 border-b border-slate-100 dark:border-slate-800">
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">{title}</h1>
        <button 
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Buka menu navigasi"
          className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent dark:border-slate-700 text-slate-600 dark:text-white transition-all cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95"
        >
          <Menu size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Date Selector (Mobile Only) */}
      <div className="md:hidden flex items-center justify-between bg-card text-card-foreground p-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 mb-6">
        <button 
          type="button"
          onClick={() => changeMonth(-1)} 
          aria-label="Bulan sebelumnya"
          className="p-3 bg-slate-100 dark:bg-slate-800 border border-transparent dark:border-slate-700 text-slate-500 dark:text-slate-200 rounded-xl transition-colors cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95"
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <span className="text-sm font-bold text-primary whitespace-nowrap capitalize">{formattedDate}</span>
        <button 
          type="button"
          onClick={() => changeMonth(1)} 
          aria-label="Bulan berikutnya"
          className="p-3 bg-slate-100 dark:bg-slate-800 border border-transparent dark:border-slate-700 text-slate-500 dark:text-slate-200 rounded-xl transition-colors cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95"
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Header Desktop */}
      <div className="hidden md:flex flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{title}</h1>
        
        <div className="flex items-center gap-4">
          {/* User Profile */}
          <div className="flex items-center gap-3 bg-card text-card-foreground px-4 py-2 rounded-full shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={18} className="text-slate-500 dark:text-slate-400" aria-hidden="true" />
              )}
            </div>
            <span className="font-medium text-slate-700 dark:text-slate-200">{user?.displayName || 'User'}</span>
          </div>

          {/* Date Selector */}
          <div className="flex items-center gap-2 bg-card text-card-foreground px-4 py-2 rounded-full shadow-sm border border-slate-100 dark:border-slate-800">
            <button 
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Bulan sebelumnya"
              className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap capitalize">{formattedDate}</span>
            <button 
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Bulan berikutnya"
              className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Hamburger Menu (Desktop) */}
          <div className="relative" ref={desktopMenuRef}>
            <button
              type="button"
              onClick={() => setIsDesktopMenuOpen((prev) => !prev)}
              aria-label="Buka menu opsi"
              aria-expanded={isDesktopMenuOpen}
              aria-haspopup="menu"
              className="p-3 bg-card dark:bg-slate-800 text-slate-600 dark:text-slate-200 rounded-full border border-slate-100 dark:border-slate-800 shadow-sm transition-all hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-95 cursor-pointer"
            >
              {isDesktopMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>

            {isDesktopMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-2xl bg-card text-card-foreground border border-slate-100 dark:border-slate-800 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={toggleTheme}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <Sun size={17} className="text-amber-500" aria-hidden="true" />
                  ) : (
                    <Moon size={17} className="text-primary" aria-hidden="true" />
                  )}
                  <span>{theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  disabled={isExporting}
                  onClick={handleExportJson}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Download size={17} className="text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  <span>{isExporting ? 'Mengekspor...' : 'Export JSON'}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleTriggerImport}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Upload size={17} className="text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  <span>Import JSON</span>
                </button>

                <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsDesktopMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
                >
                  <LogOut size={17} aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <nav className="mb-10 w-full hidden md:block" onMouseLeave={() => setHoveredTab(null)}>
        <div className="bg-primary p-2 px-2.5 gap-3 rounded-[32px] flex items-center shadow-lg shadow-primary/20 w-full relative">
          {desktopNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            const isHovered = hoveredTab === item.path;
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onMouseEnter={() => setHoveredTab(item.path)}
                className="flex-1 flex items-center justify-center gap-3 py-3.5 rounded-[26px] whitespace-nowrap relative z-10 transition-colors duration-300"
              >
                {/* Active Indicator Slide */}
                {isActive && (
                  <motion.div
                    layoutId="activeNavTab"
                    className="absolute inset-0 bg-primary-foreground shadow-md rounded-[26px] -z-10"
                    transition={{ type: "spring", stiffness: 200, damping: 25, mass: 1.2 }}
                  />
                )}
                
                {/* Hover Indicator Slide */}
                {isHovered && !isActive && (
                  <motion.div
                    layoutId="hoverNavTab"
                    className="absolute inset-0 bg-primary-foreground/10 rounded-[26px] -z-10"
                    transition={{ type: "spring", stiffness: 200, damping: 25, mass: 1.2 }}
                  />
                )}

                <item.icon size={18} className={`relative z-20 ${isActive ? 'text-primary' : 'text-primary-foreground/80'}`} />
                <span className={`font-semibold text-sm tracking-wide relative z-20 ${isActive ? 'text-primary' : 'text-primary-foreground/80'}`}>
                  {item.name}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Mobile Sidebar / Dropdown Nav - REMOVED */}

      {/* Mobile Drawer Overlay */}
      <div className={`fixed inset-0 z-50 md:hidden transition-all duration-300 ${isMobileMenuOpen ? 'visible' : 'invisible'}`}>
        <div className={`absolute inset-0 bg-slate-900/20 dark:bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => setIsMobileMenuOpen(false)} />
        
        <div className={`absolute top-0 right-0 w-full max-w-[320px] h-full bg-slate-50 dark:bg-card border-l border-slate-100 dark:border-slate-800 shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="p-5 flex justify-between items-center border-b border-slate-100 dark:border-slate-800 bg-background">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{title}</h2>
            <button type="button" onClick={() => setIsMobileMenuOpen(false)} aria-label="Tutup menu navigasi" className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full transition-colors cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95">
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="p-5 flex flex-col gap-4">
            {/* User Profile Card */}
            <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 shadow-sm">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={24} className="text-slate-400" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-slate-500 font-medium tracking-wide">Selamat datang,</span>
                <span className="font-bold text-slate-800 dark:text-slate-100 text-base">{user?.displayName ? user.displayName.split(' ')[0] + '.' : 'User.'}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 mt-2">
              <button 
                type="button"
                onClick={toggleTheme}
                className="w-full flex justify-between items-center px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer shadow-sm active:scale-95 transition-all outline-none"
              >
                <span className="flex items-center gap-3">
                  {theme === 'dark' ? (
                    <Sun size={16} className="text-amber-500" aria-hidden="true" />
                  ) : (
                    <Moon size={16} className="text-primary" aria-hidden="true" />
                  )}
                  {theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
                </span>
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={handleExportJson}
                className="w-full flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer shadow-sm active:scale-95 transition-all outline-none disabled:opacity-60"
              >
                <Download size={16} className="text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span>{isExporting ? 'Mengekspor...' : 'Export JSON'}</span>
              </button>

              <button
                type="button"
                onClick={handleTriggerImport}
                className="w-full flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer shadow-sm active:scale-95 transition-all outline-none"
              >
                <Upload size={16} className="text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span>Import JSON</span>
              </button>
              
              <button 
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  logout();
                }}
                className="w-full flex justify-center items-center gap-2 px-4 py-3 mt-1 bg-red-100/50 dark:bg-red-900/20 border border-red-300 dark:border-red-800/50 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 cursor-pointer shadow-sm active:scale-95 transition-all hover:bg-red-100 outline-none"
              >
                <LogOut size={16} aria-hidden="true" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <OfflineBanner isOffline={isOffline} />
      <main id="main-content" tabIndex={-1} className="animate-in fade-in slide-in-from-bottom-4 duration-700 h-full focus:outline-none">
        {children}
      </main>

      {/* Hidden JSON File Input & Import Confirmation Modal */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />
      <ImportBackupModal
        isOpen={Boolean(pendingBackupPayload)}
        payload={pendingBackupPayload}
        isImporting={isImporting}
        onConfirmImport={handleConfirmImport}
        onClose={() => setPendingBackupPayload(null)}
      />

      {/* Bottom Navigation Navbar (Mobile Only) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-card/90 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 rounded-t-3xl shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] dark:shadow-[0_-5px_30px_-15px_rgba(0,0,0,0.5)] z-50 px-6 py-4 pb-safe flex justify-between items-center">
        {mobileNavItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className="relative flex flex-col items-center justify-center w-16 h-12 outline-none tap-highlight-transparent"
            >
              <div className="relative flex items-center justify-center w-full h-full">
                {isActive && (
                  <motion.div
                    layoutId="activeBubble"
                    className="absolute w-12 h-12 bg-primary rounded-full"
                    initial={{ y: 0, opacity: 0, scale: 0.5 }}
                    animate={{ y: -24, opacity: 1, scale: 1 }}
                    transition={{ type: "spring", bounce: 0.4, duration: 0.6 }}
                  />
                )}
                
                <motion.div
                  className={`absolute z-10 ${isActive ? 'text-primary-foreground' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors'}`}
                  animate={{ y: isActive ? -24 : 0 }}
                  transition={{ type: "spring", bounce: 0.4, duration: 0.6 }}
                >
                  <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                </motion.div>

                <motion.span
                  className={`absolute bottom-0 text-[10px] font-bold ${isActive ? 'text-primary' : 'text-slate-400 dark:text-slate-500'}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ 
                    opacity: isActive ? 1 : 0, 
                    y: isActive ? 6 : 10,
                    scale: isActive ? 1 : 0.8
                  }}
                  transition={{ duration: 0.3 }}
                >
                  {item.name}
                </motion.span>
              </div>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;
