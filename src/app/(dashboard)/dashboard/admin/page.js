
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  DailyVisitsChart,
  RevenueChart,
} from '@/components/admin/admin-statistics-charts';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export const metadata = {
  title: 'Statistik Admin',
};

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatNumber(value) {
  return new Intl.NumberFormat('id-ID').format(value || 0);
}

function formatDate(date) {
  if (!date) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

function getJakartaDayStart(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value])
  );

  return new Date(
    Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day)
    ) - 7 * 60 * 60 * 1000
  );
}

function formatShortDate(date) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

function getPaymentStatus(status) {
  const statuses = {
    settlement: {
      label: 'Berhasil',
      color: '#15803d',
      background: '#dcfce7',
    },
    capture: {
      label: 'Berhasil',
      color: '#15803d',
      background: '#dcfce7',
    },
    pending: {
      label: 'Menunggu',
      color: '#a16207',
      background: '#fef9c3',
    },
    cancel: {
      label: 'Dibatalkan',
      color: '#64748b',
      background: '#f1f5f9',
    },
    expire: {
      label: 'Kedaluwarsa',
      color: '#b91c1c',
      background: '#fee2e2',
    },
    deny: {
      label: 'Ditolak',
      color: '#b91c1c',
      background: '#fee2e2',
    },
    failure: {
      label: 'Gagal',
      color: '#b91c1c',
      background: '#fee2e2',
    },
    refund: {
      label: 'Refund',
      color: '#64748b',
      background: '#f1f5f9',
    },
    partial_refund: {
      label: 'Refund Sebagian',
      color: '#64748b',
      background: '#f1f5f9',
    },
    authorize: {
      label: 'Diotorisasi',
      color: '#2563eb',
      background: '#dbeafe',
    },
  };

  return statuses[status] || {
    label: status || 'Tidak diketahui',
    color: '#64748b',
    background: '#f1f5f9',
  };
}

// Mengambil semua data dengan pagination.
async function fetchAllRows(buildQuery, pageSize = 1000) {
  const rows = [];

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await buildQuery()
      .range(offset, offset + pageSize - 1);

    if (error) {
      return { data: null, error };
    }

    const page = data || [];
    rows.push(...page);

    if (page.length < pageSize) break;
  }

  return { data: rows, error: null };
}

function getMonthStart(year, month) {
  return Date.UTC(year, month, 1);
}

function getMonthlyRevenue(payments, year, month) {
  const start = getMonthStart(year, month);
  const end = getMonthStart(year, month + 1);

  return payments
    .filter((payment) => {
      if (!payment.paid_at) return false;

      const paidAt = new Date(payment.paid_at).getTime();

      return paidAt >= start && paidAt < end;
    })
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );
}

export default async function AdminPage() {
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

  if (!['admin', 'super_admin'].includes(profile?.role)) {
    redirect('/dashboard');
  }

  const admin = createAdminClient();

  // ========================================
  // ANALYTICS DATE RANGE
  // ========================================

  const analyticsNow = new Date();
  const todayStart = getJakartaDayStart(analyticsNow);

  const sevenDaysStart = new Date(
    todayStart.getTime() - 6 * 24 * 60 * 60 * 1000
  );

  // ========================================
  // LOAD DATABASE
  // ========================================

  const [
    profilesResult,
    businessesResult,
    subscriptionsResult,
    paymentsResult,
    blogResult,
    analyticsTotalResult,
    analyticsLast7DaysResult,
  ] = await Promise.all([
    fetchAllRows(() =>
      admin
        .from('profiles')
        .select('id,role,created_at')
        .order('created_at', { ascending: false })
    ),

    fetchAllRows(() =>
      admin
        .from('businesses')
        .select('id,name,slug,publication_status,created_at')
        .order('created_at', { ascending: false })
    ),

    fetchAllRows(() =>
      admin
        .from('subscriptions')
        .select('business_id,status,expires_at,price,created_at')
    ),

    fetchAllRows(() =>
      admin
        .from('payment_transactions')
        .select(
          'id,order_id,business_id,amount,status,paid_at,created_at,payment_type'
        )
        .order('created_at', { ascending: false })
    ),

    fetchAllRows(() =>
      admin
        .from('blog_posts')
        .select('id,title,status,created_at,published_at')
        .order('created_at', { ascending: false })
    ),

    admin
      .from('website_analytics')
      .select('*', { count: 'exact', head: true }),

    fetchAllRows(() =>
      admin
        .from('website_analytics')
        .select('visitor_id,page_path,business_id,viewed_at')
        .gte('viewed_at', sevenDaysStart.toISOString())
        .order('viewed_at', { ascending: false })
    ),
  ]);

  const profiles = profilesResult.data || [];
  const businesses = businessesResult.data || [];
  const subscriptions = subscriptionsResult.data || [];
  const payments = paymentsResult.data || [];
  const blogPosts = blogResult.data || [];

  const analyticsRows = analyticsLast7DaysResult.data || [];
  const totalPageViews = analyticsTotalResult.count || 0;

  const analyticsErrors = [
    analyticsTotalResult.error,
    analyticsLast7DaysResult.error,
  ].filter(Boolean);

  const dataErrors = [
    profilesResult.error,
    businessesResult.error,
    subscriptionsResult.error,
    paymentsResult.error,
    blogResult.error,
    ...analyticsErrors,
  ].filter(Boolean);

  // ========================================
  // BUSINESS MAP
  // ========================================

  const businessMap = new Map(
    businesses.map((business) => [
      business.id,
      business,
    ])
  );

  // ========================================
  // USERS & BUSINESSES
  // ========================================

  const totalPengguna = profiles.length;
  const totalBisnis = businesses.length;

  // ========================================
  // SUBSCRIPTIONS & WEBSITE STATUS
  // ========================================

  const now = Date.now();

  const activeBusinessIds = new Set(
    subscriptions
      .filter((subscription) => {
        return (
          subscription.status === 'active' &&
          subscription.expires_at &&
          new Date(subscription.expires_at).getTime() > now
        );
      })
      .map((subscription) => subscription.business_id)
  );

  const langgananAktif = activeBusinessIds.size;

  const websiteAktif = businesses.filter((business) => {
    return (
      business.publication_status === 'published' &&
      activeBusinessIds.has(business.id)
    );
  }).length;

  const websiteNonaktif = totalBisnis - websiteAktif;

  const bisnisBelumBerlangganan = businesses.filter(
    (business) => !activeBusinessIds.has(business.id)
  ).length;

  const bisnisBelumPublikasi = businesses.filter(
    (business) => business.publication_status !== 'published'
  ).length;

  // ========================================
  // PAYMENT STATISTICS
  // ========================================

  const successfulPayments = payments.filter((payment) =>
    ['settlement', 'capture'].includes(payment.status)
  );

  const totalPendapatan = successfulPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const pembayaranPending = payments.filter(
    (payment) => payment.status === 'pending'
  ).length;

  const totalTransaksi = payments.length;

  const currentDate = new Date();

  const currentMonthStart = Date.UTC(
    currentDate.getUTCFullYear(),
    currentDate.getUTCMonth(),
    1
  );

  const nextMonthStart = Date.UTC(
    currentDate.getUTCFullYear(),
    currentDate.getUTCMonth() + 1,
    1
  );

  const pendapatanBulanIni = successfulPayments
    .filter((payment) => {
      if (!payment.paid_at) return false;

      const paidAt = new Date(payment.paid_at).getTime();

      return (
        paidAt >= currentMonthStart &&
        paidAt < nextMonthStart
      );
    })
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  // ========================================
  // BLOG STATISTICS
  // ========================================

  const totalArtikel = blogPosts.length;

  const artikelTerbit = blogPosts.filter(
    (post) => post.status === 'published'
  ).length;

  const artikelDraft = blogPosts.filter(
    (post) => post.status === 'draft'
  ).length;

  const artikelArsip = blogPosts.filter(
    (post) => post.status === 'archived'
  ).length;

  // ========================================
  // WEBSITE ANALYTICS
  // ========================================

  const pageViewsToday = analyticsRows.filter(
    (row) =>
      new Date(row.viewed_at).getTime() >= todayStart.getTime()
  ).length;

  const pageViewsLast7Days = analyticsRows.length;

  const uniqueVisitorsLast7Days = new Set(
    analyticsRows.map((row) => row.visitor_id)
  ).size;

  // Grafik kunjungan 7 hari terakhir.
  const dailyAnalytics = [];

  for (let i = 6; i >= 0; i--) {
    const dayStart = new Date(
      todayStart.getTime() - i * 24 * 60 * 60 * 1000
    );

    const nextDayStart = new Date(
      dayStart.getTime() + 24 * 60 * 60 * 1000
    );

    const views = analyticsRows.filter((row) => {
      const viewedAt = new Date(row.viewed_at).getTime();

      return (
        viewedAt >= dayStart.getTime() &&
        viewedAt < nextDayStart.getTime()
      );
    }).length;

    dailyAnalytics.push({
      label: formatShortDate(dayStart),
      views,
    });
  }

  const maxDailyViews = Math.max(
    ...dailyAnalytics.map((item) => item.views),
    1
  );

  // Halaman terpopuler.
  const pageViewMap = new Map();

  analyticsRows.forEach((row) => {
    const path = row.page_path || '/';

    pageViewMap.set(
      path,
      (pageViewMap.get(path) || 0) + 1
    );
  });

  const topPages = [...pageViewMap.entries()]
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  // Website UMKM terpopuler.
  const businessViewMap = new Map();

  analyticsRows.forEach((row) => {
    if (!row.business_id) return;

    businessViewMap.set(
      row.business_id,
      (businessViewMap.get(row.business_id) || 0) + 1
    );
  });

  const topBusinesses = [...businessViewMap.entries()]
    .map(([businessId, views]) => ({
      businessId,
      views,
      business: businessMap.get(businessId),
    }))
    .filter((item) => item.business)
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  // ========================================
  // REVENUE CHART: LAST 6 MONTHS
  // ========================================

  const monthlyRevenue = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(
      Date.UTC(
        currentDate.getUTCFullYear(),
        currentDate.getUTCMonth() - i,
        1
      )
    );

    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();

    monthlyRevenue.push({
      label: new Intl.DateTimeFormat('id-ID', {
        month: 'short',
        timeZone: 'UTC',
      }).format(date),
      revenue: getMonthlyRevenue(successfulPayments, year, month),
    });
  }

  const maxRevenue = Math.max(
    ...monthlyRevenue.map((item) => item.revenue),
    1
  );

  // ========================================
  // RECENT ACTIVITY
  // ========================================

  const latestBusinesses = businesses.slice(0, 5);
  const latestPayments = payments.slice(0, 6);

  const latestBlogPosts = [...blogPosts]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    )
    .slice(0, 5);

  // ========================================
  // MAIN STATISTICS
  // ========================================

  const stats = [
    {
      label: 'Total Pengguna',
      value: formatNumber(totalPengguna),
      icon: '👥',
      color: '#2563eb',
      background: '#eff6ff',
      href: '/dashboard/admin/pengguna',
    },
    {
      label: 'Total Bisnis',
      value: formatNumber(totalBisnis),
      icon: '🏢',
      color: '#7c3aed',
      background: '#f5f3ff',
      href: '/dashboard/admin/bisnis',
    },
    {
      label: 'Website Aktif',
      value: formatNumber(websiteAktif),
      icon: '🌐',
      color: '#16a34a',
      background: '#f0fdf4',
      href: '/dashboard/admin/bisnis',
    },
    {
      label: 'Langganan Aktif',
      value: formatNumber(langgananAktif),
      icon: '💳',
      color: '#0891b2',
      background: '#ecfeff',
      href: '/dashboard/admin/pembayaran',
    },
    {
      label: 'Pembayaran Pending',
      value: formatNumber(pembayaranPending),
      icon: '⏳',
      color: '#d97706',
      background: '#fffbeb',
      href: '/dashboard/admin/pembayaran',
    },
     {
      label: 'Pendapatan Bulan Ini',
      value: formatRupiah(pendapatanBulanIni),
      icon: '💰',
      color: '#16a34a',
      background: '#f0fdf4',
      href: '/dashboard/admin/pembayaran',
    },
    {
      label: 'Total Artikel Blog',
      value: formatNumber(totalArtikel),
      icon: '📝',
      color: '#7c3aed',
      background: '#f5f3ff',
      href: '/dashboard/admin/blog',
    },
    {
      label: 'Artikel Terbit',
      value: formatNumber(artikelTerbit),
      icon: '📢',
      color: '#16a34a',
      background: '#f0fdf4',
      href: '/dashboard/admin/blog',
    },
    {
      label: 'Artikel Draft',
      value: formatNumber(artikelDraft),
      icon: '📄',
      color: '#d97706',
      background: '#fffbeb',
      href: '/dashboard/admin/blog',
    },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>

      {/* HEADER */}

      <div style={{ marginBottom: 26 }}>
        <div className="eyebrow">AREA INTERNAL</div>

        <h1
          style={{
            fontSize: 30,
            fontWeight: 750,
            letterSpacing: '-0.8px',
            margin: '7px 0',
          }}
        >
          Statistik Admin
        </h1>

        <p className="muted" style={{ margin: 0 }}>
          Pantau perkembangan dan aktivitas platform LinkUsaha.
        </p>
      </div>

      {/* DATABASE ERRORS */}

      {dataErrors.length > 0 && (
        <div className="notice error" style={{ marginBottom: 18 }}>
          Sebagian data statistik gagal dimuat. Periksa koneksi
          database dan hak akses tabel.

          <div style={{ fontSize: 12, marginTop: 5 }}>
            {dataErrors.map((error, index) => (
              <div key={index}>{error.message}</div>
            ))}
          </div>
        </div>
      )}

      {/* MAIN STATISTICS */}

      <section
        className="panel"
        style={{
          padding: 20,
          borderRadius: 16,
          marginBottom: 22,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18,
            gap: 10,
          }}
        >
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
              Ringkasan Platform
            </h2>

            <p className="muted" style={{ fontSize: 12, margin: '5px 0 0' }}>
              Ikhtisar aktivitas dan perkembangan LinkUsaha.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: 12,
          }}
        >
          {stats.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              style={{
                minWidth: 0,
                padding: '13px 14px',
                border: '1px solid var(--line)',
                borderRadius: 11,
                background: 'var(--panel)',
                textDecoration: 'none',
                color: 'inherit',
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                transition: 'all 0.2s ease',
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  minWidth: 36,
                  borderRadius: 10,
                  background: stat.background,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                }}
              >
                {stat.icon}
              </div>

              <div style={{ minWidth: 0 }}>
                <div
                  className="muted"
                  style={{
                    fontSize: 11,
                    lineHeight: 1.4,
                    marginBottom: 4,
                  }}
                >
                  {stat.label}
                </div>

                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 750,
                    letterSpacing: '-0.4px',
                    lineHeight: 1.3,
                    color: stat.color,
                    overflowWrap: 'anywhere',
                  }}
                >
                  {stat.value}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* WEBSITE ANALYTICS */}

      <section
        className="panel"
        style={{
          padding: 22,
          borderRadius: 16,
          marginBottom: 22,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 20,
          }}
        >
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
              Statistik Pengunjung Website
            </h2>

            <p className="muted" style={{ fontSize: 12, margin: '5px 0 0' }}>
              Aktivitas kunjungan website LinkUsaha dan website UMKM.
            </p>
          </div>

          <span
            style={{
              fontSize: 11,
              fontWeight: 650,
              padding: '6px 10px',
              borderRadius: 20,
              background: '#eff6ff',
              color: '#2563eb',
            }}
          >
            7 hari terakhir
          </span>
        </div>

        {/* ANALYTICS CARDS */}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 12,
            marginBottom: 24,
          }}
        >
          {[
            {
              label: 'Total Page Views',
              value: totalPageViews,
              color: '#2563eb',
              background: '#eff6ff',
              icon: '👁️',
            },
            {
              label: 'Kunjungan Hari Ini',
              value: pageViewsToday,
              color: '#16a34a',
              background: '#f0fdf4',
              icon: '📈',
            },
            {
              label: 'Kunjungan 7 Hari',
              value: pageViewsLast7Days,
              color: '#7c3aed',
              background: '#f5f3ff',
              icon: '🌐',
            },
            {
              label: 'Pengunjung Unik',
              value: uniqueVisitorsLast7Days,
              color: '#0891b2',
              background: '#ecfeff',
              icon: '👥',
            },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                padding: 15,
                border: '1px solid var(--line)',
                borderRadius: 12,
                minWidth: 0,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 9,
                    background: item.background,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                  }}
                >
                  {item.icon}
                </span>

                <span className="muted" style={{ fontSize: 11 }}>
                  {item.label}
                </span>
              </div>

              <strong
                style={{
                  fontSize: 24,
                  color: item.color,
                  letterSpacing: '-0.5px',
                }}
              >
                {formatNumber(item.value)}
              </strong>
            </div>
          ))}
        </div>

       
{/* DAILY VISITOR CHART */}

<div
  style={{
    borderTop: '1px solid var(--line)',
    paddingTop: 20,
    marginBottom: 24,
  }}
>
  <DailyVisitsChart
    dailyAnalytics={dailyAnalytics}
    maxDailyViews={maxDailyViews}
  />
</div>


        {/* TOP PAGES AND BUSINESSES */}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 22,
            borderTop: '1px solid var(--line)',
            paddingTop: 20,
          }}
        >
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 12px' }}>
              Halaman Terpopuler
            </h3>

            {topPages.length === 0 ? (
              <p className="muted" style={{ fontSize: 12 }}>
                Belum ada data kunjungan.
              </p>
            ) : (
              topPages.map((item, index) => (
                <div
                  key={item.path}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 0',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <span
                      className="muted"
                      style={{ fontSize: 10, marginRight: 7 }}
                    >
                      {index + 1}.
                    </span>

                    <strong
                      style={{
                        fontSize: 12,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {item.path}
                    </strong>
                  </div>

                  <strong
                    style={{
                      fontSize: 12,
                      color: '#2563eb',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {formatNumber(item.views)}
                  </strong>
                </div>
              ))
            )}
          </div>

          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 12px' }}>
              Website UMKM Terpopuler
            </h3>

            {topBusinesses.length === 0 ? (
              <p className="muted" style={{ fontSize: 12 }}>
                Belum ada kunjungan website UMKM.
              </p>
            ) : (
              topBusinesses.map((item, index) => (
                <div
                  key={item.businessId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 0',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <strong
                      style={{
                        display: 'block',
                        fontSize: 12,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {index + 1}. {item.business.name}
                    </strong>

                    <span className="muted" style={{ fontSize: 11 }}>
                      /{item.business.slug}
                    </span>
                  </div>

                  <strong
                    style={{
                      fontSize: 12,
                      color: '#16a34a',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {formatNumber(item.views)}
                  </strong>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

    
      {/* REVENUE CHART */}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
          marginBottom: 22,
        }}
      >
        <RevenueChart
          monthlyRevenue={monthlyRevenue}
          maxRevenue={maxRevenue}
          totalPendapatan={totalPendapatan}
        />

        {/* WEBSITE STATUS */}

        <div
          className="panel"
          style={{
            padding: 22,
            borderRadius: 16,
          }}
        >
          <h2
            style={{
              fontSize: 17,
              fontWeight: 700,
              margin: '0 0 6px',
            }}
          >
            Status Website
          </h2>

          <p
            className="muted"
            style={{
              fontSize: 12,
              margin: '0 0 22px',
            }}
          >
            Status publikasi dan langganan bisnis.
          </p>

          {[
            {
              label: 'Website aktif',
              value: websiteAktif,
              color: '#16a34a',
            },
            {
              label: 'Website nonaktif',
              value: websiteNonaktif,
              color: '#d97706',
            },
          ].map((item) => (
            <div key={item.label} style={{ marginBottom: 20 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: 9,
                  fontSize: 13,
                }}
              >
                <span>{item.label}</span>

                <strong style={{ color: item.color }}>
                  {formatNumber(item.value)}
                </strong>
              </div>

              <div
                style={{
                  height: 9,
                  background: 'var(--surface-secondary, #f1f5f9)',
                  borderRadius: 20,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${
                      totalBisnis > 0
                        ? (item.value / totalBisnis) * 100
                        : 0
                    }%`,
                    height: '100%',
                    background: item.color,
                    borderRadius: 20,
                  }}
                />
              </div>
            </div>
          ))}

          <div
            style={{
              paddingTop: 16,
              borderTop: '1px solid var(--line)',
              display: 'grid',
              gap: 14,
            }}
          >
            <div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 5 }}>
                Bisnis belum berlangganan
              </div>

              <strong style={{ fontSize: 22 }}>
                {formatNumber(bisnisBelumBerlangganan)}
              </strong>
            </div>

            <div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 5 }}>
                Bisnis belum dipublikasikan
              </div>

              <strong style={{ fontSize: 22 }}>
                {formatNumber(bisnisBelumPublikasi)}
              </strong>
            </div>
          </div>
        </div>
      </div>


      {/* BLOG SUMMARY */}

      <section
        className="panel"
        style={{
          padding: 22,
          borderRadius: 16,
          marginBottom: 22,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 18,
          }}
        >
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
              Ringkasan Blog
            </h2>

            <p className="muted" style={{ fontSize: 12, margin: '5px 0 0' }}>
              Statistik konten artikel platform LinkUsaha.
            </p>
          </div>

          <Link
            href="/dashboard/admin/blog"
            style={{
              fontSize: 12,
              color: 'var(--primary, #2563eb)',
              textDecoration: 'none',
              fontWeight: 650,
            }}
          >
            Kelola Blog →
          </Link>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 12,
          }}
        >
          {[
            {
              label: 'Total Artikel',
              value: totalArtikel,
              color: '#2563eb',
              background: '#eff6ff',
            },
            {
              label: 'Terbit',
              value: artikelTerbit,
              color: '#15803d',
              background: '#dcfce7',
            },
            {
              label: 'Draft',
              value: artikelDraft,
              color: '#a16207',
              background: '#fef9c3',
            },
            {
              label: 'Arsip',
              value: artikelArsip,
              color: '#64748b',
              background: '#f1f5f9',
            },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                padding: 16,
                borderRadius: 12,
                background: item.background,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: item.color,
                  marginBottom: 7,
                  fontWeight: 650,
                }}
              >
                {item.label}
              </div>

              <strong
                style={{
                  fontSize: 25,
                  color: item.color,
                }}
              >
                {formatNumber(item.value)}
              </strong>
            </div>
          ))}
        </div>
      </section>

      {/* RECENT ACTIVITIES */}

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
          marginBottom: 22,
        }}
      >
        {/* LATEST BUSINESSES */}

        <div
          className="panel"
          style={{
            padding: 22,
            borderRadius: 16,
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <h2 style={{ fontSize: 16, margin: 0 }}>
              Bisnis Terbaru
            </h2>

            <Link
              href="/dashboard/admin/bisnis"
              style={{
                fontSize: 12,
                color: 'var(--primary, #2563eb)',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              Lihat semua
            </Link>
          </div>

          {latestBusinesses.length === 0 ? (
            <p className="muted" style={{ fontSize: 13 }}>
              Belum ada bisnis terdaftar.
            </p>
          ) : (
            latestBusinesses.map((business) => {
              const isActive =
                business.publication_status === 'published' &&
                activeBusinessIds.has(business.id);

              return (
                <div
                  key={business.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '12px 0',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <strong
                      style={{
                        display: 'block',
                        fontSize: 13,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {business.name}
                    </strong>

                    <span className="muted" style={{ fontSize: 11 }}>
                      {business.slug}
                    </span>
                  </div>

                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '5px 8px',
                      borderRadius: 20,
                      whiteSpace: 'nowrap',
                      background: isActive ? '#dcfce7' : '#f1f5f9',
                      color: isActive ? '#15803d' : '#64748b',
                    }}
                  >
                    {isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* LATEST PAYMENTS */}

        <div
          className="panel"
          style={{
            padding: 22,
            borderRadius: 16,
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <h2 style={{ fontSize: 16, margin: 0 }}>
              Pembayaran Terbaru
            </h2>

            <Link
              href="/dashboard/admin/pembayaran"
              style={{
                fontSize: 12,
                color: 'var(--primary, #2563eb)',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              Lihat semua
            </Link>
          </div>

          {latestPayments.length === 0 ? (
            <p className="muted" style={{ fontSize: 13 }}>
              Belum ada transaksi pembayaran.
            </p>
          ) : (
            latestPayments.map((payment) => {
              const status = getPaymentStatus(payment.status);
              const business = businessMap.get(payment.business_id);

              return (
                <div
                  key={payment.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '12px 0',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <strong
                      style={{
                        display: 'block',
                        fontSize: 13,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {business?.name || 'Bisnis'}
                    </strong>

                    <span className="muted" style={{ fontSize: 11 }}>
                      {formatDate(payment.created_at)}
                    </span>

                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        marginTop: 3,
                      }}
                    >
                      {formatRupiah(payment.amount)}
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '5px 8px',
                      borderRadius: 20,
                      whiteSpace: 'nowrap',
                      color: status.color,
                      background: status.background,
                    }}
                  >
                    {status.label}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* LATEST BLOG POSTS */}

        <div
          className="panel"
          style={{
            padding: 22,
            borderRadius: 16,
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <h2 style={{ fontSize: 16, margin: 0 }}>
              Artikel Terbaru
            </h2>

            <Link
              href="/dashboard/admin/blog"
              style={{
                fontSize: 12,
                color: 'var(--primary, #2563eb)',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              Kelola blog
            </Link>
          </div>

          {latestBlogPosts.length === 0 ? (
            <p className="muted" style={{ fontSize: 13 }}>
              Belum ada artikel blog.
            </p>
          ) : (
            latestBlogPosts.map((post) => {
              const status = getPaymentStatus(
                post.status === 'published'
                  ? 'settlement'
                  : post.status === 'draft'
                    ? 'pending'
                    : 'cancel'
              );

              return (
                <div
                  key={post.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '12px 0',
                    borderTop: '1px solid var(--line)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <strong
  style={{
    display: 'block',
    fontSize: 13,
    overflowWrap: 'anywhere',
  }}
>
  {post.title || 'Tanpa judul'}
</strong>

                    <span className="muted" style={{ fontSize: 11 }}>
                      {formatDate(post.created_at)}
                    </span>
                  </div>

                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '5px 8px',
                      borderRadius: 20,
                      whiteSpace: 'nowrap',
                      color: status.color,
                      background: status.background,
                    }}
                  >
                    {post.status === 'published'
                      ? 'Terbit'
                      : post.status === 'draft'
                        ? 'Draft'
                        : 'Arsip'}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* PAYMENT SUMMARY */}

      <section
        className="panel"
        style={{
          padding: 20,
          borderRadius: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 15,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div className="muted" style={{ fontSize: 12, marginBottom: 5 }}>
            Total transaksi pembayaran tercatat
          </div>

          <strong style={{ fontSize: 24 }}>
            {formatNumber(totalTransaksi)}
          </strong>
        </div>

        <div>
          <div className="muted" style={{ fontSize: 12, marginBottom: 5 }}>
            Total pendapatan berhasil
          </div>

          <strong style={{ fontSize: 20, color: '#16a34a' }}>
            {formatRupiah(totalPendapatan)}
          </strong>
        </div>

        <Link
          href="/dashboard/admin/pembayaran"
          style={{
            fontSize: 12,
            color: 'var(--primary, #2563eb)',
            textDecoration: 'none',
            fontWeight: 650,
          }}
        >
          Buka manajemen pembayaran →
        </Link>
      </section>
    </div>
  );
}
