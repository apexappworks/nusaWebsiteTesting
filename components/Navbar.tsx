'use client';

import { Link, usePathname, useRouter } from '@/lib/i18n/routing';
import { useTranslations } from 'next-intl';
import { Menu, X, User, LogOut, Calendar, Building2, LayoutDashboard, ArrowLeftRight } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import LocaleSwitcher from './LocaleSwitcher';
import CurrencySwitcher from './CurrencySwitcher';
import { useAuth } from '@/lib/firebase/AuthProvider';

export default function Navbar() {
  const t = useTranslations('navbar');
  const router = useRouter();
  const { user, userRole, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const userMenuRef = useRef<HTMLDivElement>(null);
  
  const isProvider = userRole === 'provider' || userRole === 'admin';
  const isOnProviderPage = pathname.includes('/provider/');

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [userMenuOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      setUserMenuOpen(false);
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="bg-card/80 backdrop-blur-sm border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center space-x-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-lg">
            <Image
              src="/assets/nusaweb new logo.png"
              alt="Nusa Ride Logo"
              width={280}
              height={112}
              className="h-14 w-auto"
              priority
            />
            <div className="flex flex-col">
              <span className="text-xl font-bold text-text">Nusa Ride</span>
              <span className="text-xs text-muted -mt-1">nusaride.com</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/explore"
              aria-current={isActive('/explore') ? 'page' : undefined}
              className={`hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1 ${
                isActive('/explore') ? 'font-semibold text-ocean' : 'text-text'
              }`}
            >
              {t('explore')}
            </Link>
            <Link
              href="/about"
              aria-current={isActive('/about') ? 'page' : undefined}
              className={`hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1 ${
                isActive('/about') ? 'font-semibold text-ocean' : 'text-text'
              }`}
            >
              {t('about')}
            </Link>
            <Link
              href="/contact"
              aria-current={isActive('/contact') ? 'page' : undefined}
              className={`hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1 ${
                isActive('/contact') ? 'font-semibold text-ocean' : 'text-text'
              }`}
            >
              {t('contact')}
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <LocaleSwitcher />
            <CurrencySwitcher />
            
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                >
                  <div className="w-8 h-8 bg-gradient-nusa rounded-full flex items-center justify-center text-white font-semibold">
                    {user.email?.[0].toUpperCase() || 'U'}
                  </div>
                  <span className="text-text font-medium max-w-[150px] truncate">
                    {user.email}
                  </span>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-lg shadow-lg py-1 z-50">
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-sm font-semibold text-text truncate">{user.email}</p>
                      <p className="text-xs text-muted mt-1">{t('signedIn') || 'Signed in'}</p>
                    </div>
                    
                    <Link
                      href="/account"
                      className="flex items-center gap-3 px-4 py-2 text-text hover:bg-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-inset"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <User size={18} />
                      <span>{t('profile') || 'Profile'}</span>
                    </Link>
                    
                    <Link
                      href="/bookings"
                      className="flex items-center gap-3 px-4 py-2 text-text hover:bg-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-inset"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Calendar size={18} />
                      <span>{t('myBookings') || 'My Bookings'}</span>
                    </Link>
                    
                    {isProvider ? (
                      <>
                        <div className="border-t border-border my-1"></div>
                        <Link
                          href="/provider/dashboard"
                          className="flex items-center gap-3 px-4 py-2 text-ocean bg-ocean/10 hover:bg-ocean/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-inset font-medium"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <LayoutDashboard size={18} />
                          <span>{t('providerDashboard')}</span>
                          <ArrowLeftRight size={14} className="ml-auto" />
                        </Link>
                      </>
                    ) : (
                      <Link
                        href="/become-provider"
                        className="flex items-center gap-3 px-4 py-2 text-text hover:bg-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-inset"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Building2 size={18} />
                        <span>{t('becomeProvider')}</span>
                      </Link>
                    )}
                    
                    <div className="border-t border-border my-1"></div>
                    
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-2 text-red-600 dark:text-red-400 hover:bg-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-inset"
                    >
                      <LogOut size={18} />
                      <span>{t('logout') || 'Logout'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 text-ocean hover:text-turquoise transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded-lg"
                >
                  {t('login')}
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 bg-gradient-nusa text-white rounded-lg hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  {t('register')}
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden text-text hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded p-1"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-card border-t border-border">
          <div className="px-4 py-4 space-y-4">
            <Link
              href="/explore"
              aria-current={isActive('/explore') ? 'page' : undefined}
              className={`block hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-2 py-1 ${
                isActive('/explore') ? 'font-semibold text-ocean' : 'text-text'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {t('explore')}
            </Link>
            <Link
              href="/about"
              aria-current={isActive('/about') ? 'page' : undefined}
              className={`block hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-2 py-1 ${
                isActive('/about') ? 'font-semibold text-ocean' : 'text-text'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {t('about')}
            </Link>
            <Link
              href="/contact"
              aria-current={isActive('/contact') ? 'page' : undefined}
              className={`block hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-2 py-1 ${
                isActive('/contact') ? 'font-semibold text-ocean' : 'text-text'
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {t('contact')}
            </Link>
            <div className="flex items-center space-x-4 pt-4 border-t border-border">
              <LocaleSwitcher />
              <CurrencySwitcher />
            </div>
            
            {user ? (
              <>
                <div className="pt-4 border-t border-border">
                  <div className="flex items-center gap-3 px-2 py-3 bg-surface rounded-lg">
                    <div className="w-10 h-10 bg-gradient-nusa rounded-full flex items-center justify-center text-white font-semibold">
                      {user.email?.[0].toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text truncate">{user.email}</p>
                      <p className="text-xs text-muted">{t('signedIn') || 'Signed in'}</p>
                    </div>
                  </div>
                </div>
                
                <Link
                  href="/account"
                  className="flex items-center gap-3 px-4 py-2 text-text hover:bg-hover rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User size={18} />
                  <span>{t('profile') || 'Profile'}</span>
                </Link>
                
                <Link
                  href="/bookings"
                  className="flex items-center gap-3 px-4 py-2 text-text hover:bg-hover rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Calendar size={18} />
                  <span>{t('myBookings') || 'My Bookings'}</span>
                </Link>
                
                {isProvider && (
                  <Link
                    href="/provider/dashboard"
                    className="flex items-center gap-3 px-4 py-2 text-ocean bg-ocean/10 hover:bg-ocean/20 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <LayoutDashboard size={18} />
                    <span>{t('providerDashboard')}</span>
                    <ArrowLeftRight size={14} className="ml-auto" />
                  </Link>
                )}
                
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center gap-3 w-full px-4 py-2 text-red-600 dark:text-red-400 hover:bg-hover rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
                >
                  <LogOut size={18} />
                  <span>{t('logout') || 'Logout'}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="block text-center px-4 py-2 text-ocean hover:text-turquoise transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('login')}
                </Link>
                <Link
                  href="/register"
                  className="block text-center px-4 py-2 bg-gradient-nusa text-white rounded-lg hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('register')}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
