
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Menu,
  X,
} from 'lucide-react';

import styles from './landing-header.module.css';

const navigation = [
  { href: '#fitur', label: 'Fitur' },
  { href: '#cara-kerja', label: 'Cara kerja' },
  { href: '#harga', label: 'Harga' },
  { href: '/blog', label: 'Blog' },
  { href: '#faq', label: 'FAQ' },
];

export function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className={`site-header lu-header ${styles.header}`}>
      <Link
        href="/"
        className="brand lu-header-brand"
        aria-label="LinkUsaha - Beranda"
        onClick={closeMenu}
      >
        link<span>usaha</span>
        <small>WEBSITE USAHA SENDIRI</small>
      </Link>

      {/* NAVIGASI DESKTOP */}
      <nav
        className={`lu-nav lu-header-nav ${styles.desktopNav}`}
        aria-label="Navigasi utama"
      >
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="lu-nav-link"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* AKSI DESKTOP */}
      <div className={`lu-header-actions ${styles.desktopActions}`}>
        <Link href="/login" className="lu-login-link">
          Masuk
        </Link>

        <Link href="/register" className="lu-header-cta">
          Buat website
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* TOMBOL HAMBURGER MOBILE */}
      <button
        type="button"
        className={styles.menuToggle}
        onClick={() => setMenuOpen((current) => !current)}
        aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
        aria-expanded={menuOpen}
        aria-controls="landing-mobile-menu"
      >
        {menuOpen ? <X size={23} /> : <Menu size={23} />}
      </button>

      {/* DROPDOWN MENU MOBILE */}
      {menuOpen && (
        <>
          <button
            type="button"
            className={styles.menuBackdrop}
            onClick={closeMenu}
            aria-label="Tutup menu"
          />

          <div
            id="landing-mobile-menu"
            className={styles.mobileMenu}
          >
            <div className={styles.mobileMenuHeading}>
              <span>Menu navigasi</span>
              <span className={styles.menuBadge}>LinkUsaha</span>
            </div>

            <nav
              className={styles.mobileNav}
              aria-label="Navigasi mobile"
            >
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className={styles.mobileNavLink}
                >
                  {item.label}
                  <ArrowRight size={16} />
                </Link>
              ))}
            </nav>

            <div className={styles.mobileMenuActions}>
              <Link
                href="/login"
                className={styles.mobileLogin}
                onClick={closeMenu}
              >
                Masuk ke akun
              </Link>

              <Link
                href="/register"
                className={styles.mobileRegister}
                onClick={closeMenu}
              >
                Buat website sekarang
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
