
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Settings,
  UserRound,
  ExternalLink,
  ShieldCheck,
  LogOut,
  CreditCard,
  Store,
  TrendingUp,
  UsersRound,
  Globe,
  Images,
  MessageSquareQuote,
  MessageCircle,
  Gamepad2,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { signOut } from '@/lib/actions/auth';
import FloatingChat from '@/components/chat/FloatingChat';

export default async function DashboardLayout({ children }) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const isPlatformAdmin = ['admin', 'super_admin'].includes(
    profile?.role
  );

  const isSuperAdmin = profile?.role === 'super_admin';

  let business = null;
  let isGamingTemplate = false;

  // ==========================================
  // AMBIL DATA USAHA DAN TEMPLATE WEBSITE
  // ==========================================

  if (!isPlatformAdmin) {
    const { data: businessData, error: businessError } =
      await supabase
        .from('businesses')
        .select('id, slug, name')
        .eq('owner_id', user.id)
        .maybeSingle();

    if (businessError) {
      console.error(
        'Gagal mengambil data usaha:',
        businessError
      );
    }

    business = businessData;

    // Template disimpan di business_website_configs,
    // bukan di tabel businesses.
    if (business?.id) {
      const {
        data: websiteConfig,
        error: websiteConfigError,
      } = await supabase
        .from('business_website_configs')
        .select('draft_config')
        .eq('business_id', business.id)
        .maybeSingle();

      if (websiteConfigError) {
        console.error(
          'Gagal mengambil konfigurasi website:',
          websiteConfigError
        );
      }

      const selectedTemplateId =
        websiteConfig?.draft_config?.design?.templateId || '';

      isGamingTemplate =
        selectedTemplateId === 'gaming-01';
    }
  }

  // ==========================================
  // MENU PEMILIK USAHA
  // ==========================================

  const businessNavigation = [
    {
      href: '/dashboard',
      label: 'Ringkasan',
      icon: LayoutDashboard,
    },
    {
      href: '/dashboard/desain-website',
      label: 'Desain Website',
      icon: Globe,
    },
    {
      href: '/dashboard/produk',
      label: 'Produk',
      icon: Package,
    },

    // Hanya tampil untuk template Gaming Store.
    ...(isGamingTemplate
      ? [
          {
            href: '/dashboard/kategori-produk',
            label: 'Kategori Produk',
            icon: Gamepad2,
          },
        ]
      : []),

    {
      href: '/dashboard/galeri',
      label: 'Galeri',
      icon: Images,
    },
    {
      href: '/dashboard/testimoni',
      label: 'Testimoni',
      icon: MessageSquareQuote,
    },
    {
      href: '/dashboard/pengaturan',
      label: 'Pengaturan',
      icon: Settings,
    },
    {
      href: '/dashboard/langganan',
      label: 'Langganan',
      icon: CreditCard,
    },
    {
      href: '/dashboard/profil',
      label: 'Akun saya',
      icon: UserRound,
    },
  ];

  // ==========================================
  // MENU ADMIN PLATFORM
  // ==========================================

  const adminNavigation = [
    {
      href: '/dashboard/admin',
      label: 'Dashboard',
      icon: TrendingUp,
    },
    {
      href: '/dashboard/admin/bisnis',
      label: 'Bisnis',
      icon: Store,
    },
    {
      href: '/dashboard/admin/banner',
      label: 'Banner',
      icon: Images,
    },
    {
      href: '/dashboard/admin/chat',
      label: 'Chat',
      icon: MessageCircle,
    },
    {
      href: '/dashboard/admin/blog',
      label: 'Blog',
      icon: MessageSquareQuote,
    },
    {
      href: '/dashboard/admin/blog/kategori',
      label: 'Kategori',
      icon: Package,
    },
    {
      href: '/dashboard/admin/pembayaran',
      label: 'Pembayaran',
      icon: CreditCard,
    },
    {
      href: '/dashboard/admin/pengguna',
      label: 'Pengguna',
      icon: UsersRound,
    },
  ];

  const navigation = isPlatformAdmin
    ? adminNavigation
    : businessNavigation;

  return (
    <div className="dashboard-shell">

      {/* SIDEBAR DESKTOP */}
      <aside className="sidebar">

        <Link href="/" className="brand dashboard-brand">
          link<span>usaha</span>
        </Link>

        {isPlatformAdmin ? (
          <>
            <div className="dashboard-nav-label">
              ADMIN PLATFORM
            </div>

            <nav
              className="dashboard-sidebar-nav"
              aria-label="Navigasi admin"
            >
              {adminNavigation.map(({ href, label, icon: Icon }) => (
                <Link
                  className="nav-link dashboard-admin-link"
                  href={href}
                  key={href}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </Link>
              ))}
            </nav>

            <div
              className="dashboard-nav-label"
              style={{ marginTop: 25 }}
            >
              AKUN ADMIN
            </div>

            <div
              style={{
                padding: '10px 12px',
                fontSize: 13,
                color: 'var(--muted, #64748b)',
                lineHeight: 1.6,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 5,
                }}
              >
                <ShieldCheck size={16} />
                <strong>
                  {isSuperAdmin
                    ? 'Super Administrator'
                    : 'Administrator'}
                </strong>
              </div>

              <div style={{ overflowWrap: 'anywhere' }}>
                {user.email}
              </div>
            </div>

            <form
              action={signOut}
              style={{ padding: '0 12px' }}
            >
              <button
                type="submit"
                className="dashboard-logout"
              >
                <LogOut size={16} />
                Keluar akun
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="dashboard-nav-label">
              MENU USAHA
            </div>

            <nav
              className="dashboard-sidebar-nav"
              aria-label="Navigasi usaha"
            >
              {businessNavigation.map(({ href, label, icon: Icon }) => (
                <Link
                  className="nav-link"
                  href={href}
                  key={href}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </Link>
              ))}
            </nav>

            {business?.slug && (
              <>
                <div
                  className="dashboard-nav-label"
                  style={{ marginTop: 25 }}
                >
                  WEBSITE USAHA
                </div>

                <nav className="dashboard-sidebar-nav">
                  <Link
                    className="nav-link dashboard-external-link"
                    href={`/${business.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink size={18} />
                    <span>Lihat website</span>
                  </Link>
                </nav>
              </>
            )}

            <div
              className="dashboard-user-email"
              style={{
                padding: '10px 12px',
                overflowWrap: 'anywhere',
              }}
            >
              {user.email}
            </div>

            <form
              action={signOut}
              style={{ padding: '0 12px' }}
            >
              <button
                type="submit"
                className="dashboard-logout"
              >
                <LogOut size={16} />
                Keluar akun
              </button>
            </form>
          </>
        )}
      </aside>

      {/* MOBILE HEADER */}
      <header className="dashboard-mobile-header">
        <Link href="/" className="brand dashboard-brand">
          link<span>usaha</span>
        </Link>

        <div className="dashboard-mobile-header-actions">

          {!isPlatformAdmin && business?.slug && (
            <Link
              href={`/${business.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="dashboard-mobile-website"
              aria-label="Lihat website usaha"
            >
              <ExternalLink size={19} />
            </Link>
          )}

          {isPlatformAdmin && (
            <Link
              href="/dashboard/admin"
              className="dashboard-mobile-admin"
              aria-label="Admin platform"
            >
              <ShieldCheck size={19} />
            </Link>
          )}

          <form action={signOut}>
            <button
              type="submit"
              className="dashboard-mobile-logout"
              aria-label="Keluar akun"
            >
              <LogOut size={19} />
            </button>
          </form>
        </div>
      </header>

      {/* KONTEN HALAMAN */}
      <main className="dash-main">
        {children}
      </main>

      {/* FLOATING CHAT KHUSUS USER */}
      {!isPlatformAdmin && <FloatingChat />}

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav
        className="dashboard-mobile-nav"
        aria-label="Navigasi dashboard"
      >
        {navigation.map(({ href, label, icon: Icon }) => (
          <Link
            href={href}
            className="dashboard-mobile-nav-item"
            key={href}
            aria-label={label}
            title={label}
          >
            <Icon size={21} strokeWidth={1.9} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

    </div>
  );
}
