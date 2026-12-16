
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowLeft,
  CreditCard,
  Wallet,
  CheckCircle2,
  Clock,
  Search,
  QrCode,
  Building2,
  Plus,
  Trash2,
  Power,
  RefreshCw,
  Smartphone,
  Landmark,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

import QrisSettingsForm from '@/components/admin/qris-settings-form';
import ManualPaymentReview from './ManualPaymentReview';

import {
  createPaymentAccount,
  updatePaymentAccount,
  togglePaymentAccount,
  deletePaymentAccount,
  updatePaymentProvider,
} from '@/lib/actions/payment-settings';

export const metadata = {
  title: 'Langganan & Pembayaran',
};

export const dynamic = 'force-dynamic';

const theme = {
  ink: '#17211d',
  muted: '#68756e',
  green: '#16845b',
  greenDark: '#106b49',
  mint: '#eaf6ef',
  line: '#e7ece8',
  surface: '#ffffff',
  bg: '#f7faf8',
  red: '#c0392b',
  orange: '#b7791f',
};

const cardStyle = {
  background: theme.surface,
  border: `1px solid ${theme.line}`,
  borderRadius: 16,
  padding: 20,
};

const inputStyle = {
  width: '100%',
  minWidth: 0,
  padding: '11px 13px',
  border: `1px solid ${theme.line}`,
  borderRadius: 9,
  outline: 'none',
  background: '#fff',
  color: theme.ink,
  fontSize: 14,
};

const primaryButton = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 7,
  padding: '10px 15px',
  border: 0,
  borderRadius: 9,
  background: theme.green,
  color: '#fff',
  fontSize: 13,
  fontWeight: 700,
  cursor: 'pointer',
};

const secondaryButton = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 7,
  padding: '9px 12px',
  border: `1px solid ${theme.line}`,
  borderRadius: 9,
  background: '#fff',
  color: theme.ink,
  fontSize: 12,
  fontWeight: 600,
  cursor: 'pointer',
};

const sectionTitle = {
  margin: 0,
  color: theme.ink,
  fontSize: 17,
  fontWeight: 800,
};

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function paymentStatus(status) {
  const values = {
    pending: ['Menunggu', '#fff7e6', '#b7791f'],
    settlement: ['Berhasil', '#eaf6ef', '#16845b'],
    capture: ['Berhasil', '#eaf6ef', '#16845b'],
    paid: ['Dibayar', '#eaf6ef', '#16845b'],
    verified: ['Terverifikasi', '#eaf6ef', '#16845b'],
    rejected: ['Ditolak', '#fff0ef', '#c0392b'],
    expire: ['Kedaluwarsa', '#f2f4f3', '#68756e'],
    expired: ['Kedaluwarsa', '#f2f4f3', '#68756e'],
    cancel: ['Dibatalkan', '#fff0ef', '#c0392b'],
    cancelled: ['Dibatalkan', '#fff0ef', '#c0392b'],
    deny: ['Ditolak', '#fff0ef', '#c0392b'],
    failure: ['Gagal', '#fff0ef', '#c0392b'],
    failed: ['Gagal', '#fff0ef', '#c0392b'],
  };

  return values[String(status || '').toLowerCase()] || [
    status || 'Tidak diketahui',
    '#f2f4f3',
    theme.muted,
  ];
}

function StatusBadge({ status }) {
  const [label, background, color] = paymentStatus(status);

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '5px 9px',
        borderRadius: 20,
        background,
        color,
        fontSize: 11,
        fontWeight: 800,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, description }) {
  return (
    <div style={cardStyle}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <span style={{ color: theme.muted, fontSize: 13, fontWeight: 600 }}>
          {label}
        </span>

        <span
          style={{
            width: 38,
            height: 38,
            borderRadius: 11,
            display: 'grid',
            placeItems: 'center',
            background: theme.mint,
            color: theme.green,
          }}
        >
          <Icon size={19} />
        </span>
      </div>

      <div
        style={{
          marginTop: 13,
          fontSize: 25,
          fontWeight: 800,
          color: theme.ink,
        }}
      >
        {value}
      </div>

      {description && (
        <div style={{ marginTop: 5, color: theme.muted, fontSize: 12 }}>
          {description}
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  name,
  placeholder,
  defaultValue = '',
  required = true,
}) {
  return (
    <label style={{ display: 'grid', gap: 7 }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: theme.ink }}>
        {label}
      </span>

      <input
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        style={inputStyle}
      />
    </label>
  );
}

function AccountForm({ account, paymentType }) {
  const isEdit = Boolean(account);

  const action = isEdit
    ? updatePaymentAccount.bind(null, account.id)
    : createPaymentAccount;

  return (
    <form
      action={action}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 12,
        alignItems: 'end',
        padding: 14,
        border: `1px solid ${theme.line}`,
        borderRadius: 12,
        background: theme.bg,
      }}
    >
      <input type="hidden" name="payment_type" value={paymentType} />

      <Field
        label={paymentType === 'bank' ? 'Nama bank' : 'Provider e-wallet'}
        name="provider"
        placeholder={paymentType === 'bank' ? 'Contoh: BCA' : 'Contoh: DANA'}
        defaultValue={account?.provider}
      />

      <Field
        label={paymentType === 'bank' ? 'Nomor rekening' : 'Nomor e-wallet'}
        name="account_number"
        placeholder="Masukkan nomor"
        defaultValue={account?.account_number}
      />

      <Field
        label="Nama pemilik"
        name="account_name"
        placeholder="Nama pemilik rekening"
        defaultValue={account?.account_name}
      />

      <label style={{ display: 'grid', gap: 7 }}>
        <span style={{ fontSize: 12, fontWeight: 700 }}>Urutan tampil</span>
        <input
          type="number"
          name="sort_order"
          defaultValue={account?.sort_order ?? 0}
          style={inputStyle}
        />
      </label>

      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          minHeight: 42,
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        <input
          type="checkbox"
          name="is_active"
          defaultChecked={account ? account.is_active : true}
        />
        Aktif
      </label>

      <button type="submit" style={primaryButton}>
        {isEdit ? 'Simpan perubahan' : 'Tambah rekening'}
      </button>
    </form>
  );
}

function AccountList({ accounts, paymentType }) {
  const filtered = accounts.filter(
    (account) => account.payment_type === paymentType
  );

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {filtered.length === 0 ? (
        <div
          style={{
            padding: 18,
            border: `1px dashed ${theme.line}`,
            borderRadius: 10,
            color: theme.muted,
            fontSize: 13,
            textAlign: 'center',
          }}
        >
          Belum ada rekening yang ditambahkan.
        </div>
      ) : (
        filtered.map((account) => (
          <div
            key={account.id}
            style={{
              display: 'grid',
              gap: 12,
              padding: 14,
              border: `1px solid ${theme.line}`,
              borderRadius: 12,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <strong style={{ color: theme.ink, fontSize: 14 }}>
                    {account.provider}
                  </strong>

                  <StatusBadge
                    status={account.is_active ? 'verified' : 'pending'}
                  />
                </div>

                <div
                  style={{
                    marginTop: 6,
                    color: theme.ink,
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  {account.account_number}
                </div>

                <div
                  style={{
                    marginTop: 3,
                    color: theme.muted,
                    fontSize: 12,
                  }}
                >
                  a.n. {account.account_name}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                <form
                  action={togglePaymentAccount.bind(
                    null,
                    account.id,
                    !account.is_active
                  )}
                >
                  <button type="submit" style={secondaryButton}>
                    <Power size={14} />
                    {account.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </form>

                <form action={deletePaymentAccount.bind(null, account.id)}>
                  <button
                    type="submit"
                    style={{
                      ...secondaryButton,
                      color: theme.red,
                    }}
                  >
                    <Trash2 size={14} />
                    Hapus
                  </button>
                </form>
              </div>
            </div>

            <details>
              <summary
                style={{
                  color: theme.green,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Edit rekening
              </summary>

              <div style={{ marginTop: 12 }}>
                <AccountForm
                  account={account}
                  paymentType={paymentType}
                />
              </div>
            </details>
          </div>
        ))
      )}

      <details>
        <summary
          style={{
            ...secondaryButton,
            display: 'inline-flex',
            listStyle: 'none',
          }}
        >
          <Plus size={15} />
          Tambah {paymentType === 'bank' ? 'rekening bank' : 'akun e-wallet'}
        </summary>

        <div style={{ marginTop: 12 }}>
          <AccountForm paymentType={paymentType} />
        </div>
      </details>
    </div>
  );
}

function TableEmpty({ colSpan, message }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        style={{
          padding: 28,
          textAlign: 'center',
          color: theme.muted,
          fontSize: 13,
        }}
      >
        {message}
      </td>
    </tr>
  );
}

export default async function AdminPembayaranPage({ searchParams }) {
  const params = await searchParams;

  const keyword = String(params?.q || '').trim().toLowerCase();
  const transactionFilter = String(params?.status || '');
  const subscriptionFilter = String(params?.subscription || '');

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

  if (profile?.role !== 'admin') redirect('/dashboard');

  const admin = createAdminClient();

  const [
    settingsResult,
    accountsResult,
    transactionsResult,
    subscriptionsResult,
    businessesResult,
  ] = await Promise.all([
    admin
      .from('platform_payment_settings')
      .select('*')
      .limit(1)
      .maybeSingle(),

    admin
      .from('platform_payment_accounts')
      .select('*')
      .order('payment_type')
      .order('sort_order')
      .order('created_at'),

    admin
      .from('payment_transactions')
      .select(
        'id,business_id,user_id,order_id,amount,currency,status,payment_method,midtrans_transaction_id,payment_type,fraud_status,paid_at,created_at,proof_path,verified_at,verified_by,admin_note'
      )
      .order('created_at', { ascending: false })
      .limit(1000),

    admin
      .from('subscriptions')
      .select(
        'id,business_id,user_id,plan,status,price,started_at,expires_at,created_at'
      )
      .order('created_at', { ascending: false }),

    admin
      .from('businesses')
      .select('id,name,slug,owner_id'),
  ]);

  const settings = settingsResult.data || {};
  const accounts = accountsResult.data || [];
  const transactions = transactionsResult.data || [];
  const subscriptions = subscriptionsResult.data || [];
  const businesses = businessesResult.data || [];

  const businessMap = Object.fromEntries(
    businesses.map((business) => [business.id, business])
  );

  // Transaksi manual yang menunggu pemeriksaan admin.
  const manualPendingTransactions = transactions.filter(
    (item) =>
      item.status === 'pending' &&
      Boolean(item.proof_path) &&
      Boolean(item.payment_method)
  );

  // Buat signed URL untuk bukti pembayaran dari bucket privat.
  const manualPendingReviews = await Promise.all(
    manualPendingTransactions.map(async (transaction) => {
      const { data, error } = await admin.storage
        .from('payment-proofs')
        .createSignedUrl(transaction.proof_path, 60 * 60);

      if (error) {
        console.error(
          'Manual payment proof URL error:',
          transaction.id,
          error
        );
      }

      return {
        transaction,
        business: businessMap[transaction.business_id] || null,
        proofUrl: data?.signedUrl || null,
      };
    })
  );

  let qrisImageUrl = null;

  if (settings.qris_image_path) {
    const { data, error } = await admin.storage
      .from('payment-proofs')
      .createSignedUrl(settings.qris_image_path, 60 * 60);

    if (error) {
      console.error('QRIS signed URL error:', error);
    }

    qrisImageUrl = data?.signedUrl || null;
  }

  const settingsInitialData = {
    accountName: settings.account_name || '',
    instructions: settings.payment_instructions || '',
    isActive: settings.is_active ?? false,
    imageUrl: qrisImageUrl,

    // Kolom lama tetap disediakan untuk kompatibilitas form.
    bankName: settings.bank_name || '',
    bankAccountNumber: settings.bank_account_number || '',
    bankAccountName: settings.bank_account_name || '',
    bankIsActive: settings.bank_is_active ?? false,

    ewalletProvider: settings.ewallet_provider || '',
    ewalletNumber: settings.ewallet_number || '',
    ewalletAccountName: settings.ewallet_account_name || '',
    ewalletIsActive: settings.ewallet_is_active ?? false,
  };

  const pendingTransactions = transactions.filter(
    (item) => item.status === 'pending'
  ).length;

  const activeSubscriptions = subscriptions.filter((item) => {
    return (
      item.status === 'active' &&
      item.expires_at &&
      new Date(item.expires_at) > new Date()
    );
  }).length;

  const totalRevenue = transactions
    .filter((item) =>
      ['settlement', 'capture', 'paid', 'verified'].includes(
        String(item.status || '').toLowerCase()
      )
    )
    .reduce((total, item) => total + Number(item.amount || 0), 0);

  const filteredTransactions = transactions.filter((item) => {
    const business = businessMap[item.business_id];

    const matchesKeyword =
      !keyword ||
      [
        item.order_id,
        item.midtrans_transaction_id,
        item.payment_type,
        item.payment_method,
        business?.name,
        business?.slug,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword));

    const matchesStatus =
      !transactionFilter || item.status === transactionFilter;

    return matchesKeyword && matchesStatus;
  });

  const filteredSubscriptions = subscriptions.filter((item) => {
    const business = businessMap[item.business_id];

    const matchesKeyword =
      !keyword ||
      [business?.name, business?.slug, item.plan]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword));

    const matchesStatus =
      !subscriptionFilter || item.status === subscriptionFilter;

    return matchesKeyword && matchesStatus;
  });

  const bankAccounts = accounts.filter(
    (item) => item.payment_type === 'bank'
  );

  const ewalletAccounts = accounts.filter(
    (item) => item.payment_type === 'ewallet'
  );

  const activeBankAccounts = bankAccounts.filter(
    (item) => item.is_active
  ).length;

  const activeEwalletAccounts = ewalletAccounts.filter(
    (item) => item.is_active
  ).length;

  const paymentProvider = settings.payment_provider || 'manual';

  return (
    <main
      style={{
        minHeight: '100vh',
        padding: '24px 20px 50px',
        background: theme.bg,
        color: theme.ink,
      }}
    >
      <div style={{ maxWidth: 1250, margin: '0 auto' }}>
        <Link
          href="/dashboard/admin"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            marginBottom: 20,
            color: theme.muted,
            textDecoration: 'none',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} />
          Kembali ke Dashboard
        </Link>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 24,
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 27,
                fontWeight: 850,
                letterSpacing: '-0.7px',
              }}
            >
              Langganan & Pembayaran
            </h1>

            <p
              style={{
                margin: '7px 0 0',
                color: theme.muted,
                fontSize: 13,
              }}
            >
              Kelola metode pembayaran, transaksi, dan masa aktif bisnis.
            </p>
          </div>

          <Link
            href="/dashboard/admin/pembayaran"
            style={{
              ...secondaryButton,
              textDecoration: 'none',
            }}
          >
            <RefreshCw size={14} />
            Muat ulang
          </Link>
        </div>

        {params?.message && (
          <div
            style={{
              marginBottom: 18,
              padding: '12px 15px',
              borderRadius: 10,
              background: theme.mint,
              color: theme.greenDark,
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            {params.message}
          </div>
        )}

        {/* STATISTIK */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 14,
            marginBottom: 25,
          }}
        >
          <StatCard
            icon={CreditCard}
            label="Total transaksi berhasil"
            value={formatCurrency(totalRevenue)}
            description="Akumulasi transaksi yang berhasil"
          />

          <StatCard
            icon={Clock}
            label="Menunggu pembayaran"
            value={pendingTransactions}
            description="Transaksi berstatus pending"
          />

          <StatCard
            icon={CheckCircle2}
            label="Langganan aktif"
            value={activeSubscriptions}
            description="Bisnis dengan masa aktif berjalan"
          />

          <StatCard
            icon={Wallet}
            label="Total transaksi"
            value={transactions.length}
            description="Data transaksi yang tercatat"
          />
        </div>

        {/* PROVIDER PEMBAYARAN */}
        <section style={{ ...cardStyle, marginBottom: 18 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginBottom: 10,
            }}
          >
            <CreditCard color={theme.green} size={20} />
            <h2 style={sectionTitle}>Provider Pembayaran</h2>
          </div>

          <p
            style={{
              margin: '0 0 17px',
              color: theme.muted,
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            Pilih sistem pembayaran yang digunakan oleh LinkUsaha. Integrasi
            Midtrans tetap tersimpan dan dapat diaktifkan kembali kapan saja.
          </p>

          <form
            action={updatePaymentProvider}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
              padding: 15,
              borderRadius: 12,
              background: theme.bg,
              border: `1px solid ${theme.line}`,
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: 14 }}>
                Provider saat ini
              </div>

              <div
                style={{
                  marginTop: 5,
                  color: theme.muted,
                  fontSize: 12,
                }}
              >
                {paymentProvider === 'midtrans'
                  ? 'Pembayaran menggunakan integrasi Midtrans.'
                  : 'Pembayaran manual menggunakan QRIS, transfer bank, dan e-wallet.'}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <select
                name="payment_provider"
                defaultValue={paymentProvider}
                style={{ ...inputStyle, width: 'auto', minWidth: 180 }}
              >
                <option value="manual">Manual (QRIS / Transfer)</option>
                <option value="midtrans">Midtrans</option>
              </select>

              <button type="submit" style={primaryButton}>
                Simpan provider
              </button>
            </div>
          </form>
        </section>

        {/* METODE PEMBAYARAN */}
        <section style={{ marginBottom: 25 }}>
          <div style={{ marginBottom: 14 }}>
            <h2 style={sectionTitle}>Metode Pembayaran Manual</h2>
            <p
              style={{
                margin: '6px 0 0',
                color: theme.muted,
                fontSize: 13,
              }}
            >
              Pengaturan ini digunakan ketika provider pembayaran adalah Manual.
            </p>
          </div>

          <div style={{ display: 'grid', gap: 16 }}>
            {/* QRIS */}
            <div style={cardStyle}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  marginBottom: 16,
                }}
              >
                <QrCode color={theme.green} size={20} />
                <h3 style={{ ...sectionTitle, fontSize: 16 }}>QRIS</h3>
              </div>

              <QrisSettingsForm initialData={settingsInitialData} />
            </div>

            {/* BANK */}
            <div style={cardStyle}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 15,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                  }}
                >
                  <Landmark color={theme.green} size={20} />
                  <h3 style={{ ...sectionTitle, fontSize: 16 }}>
                    Transfer Bank
                  </h3>
                </div>

                <span
                  style={{
                    padding: '5px 9px',
                    borderRadius: 20,
                    background: theme.mint,
                    color: theme.greenDark,
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {activeBankAccounts} rekening aktif
                </span>
              </div>

              <AccountList accounts={accounts} paymentType="bank" />
            </div>

            {/* E-WALLET */}
            <div style={cardStyle}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 15,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 9,
                  }}
                >
                  <Smartphone color={theme.green} size={20} />
                  <h3 style={{ ...sectionTitle, fontSize: 16 }}>
                    E-Wallet
                  </h3>
                </div>

                <span
                  style={{
                    padding: '5px 9px',
                    borderRadius: 20,
                    background: theme.mint,
                    color: theme.greenDark,
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {activeEwalletAccounts} akun aktif
                </span>
              </div>

              <AccountList accounts={accounts} paymentType="ewallet" />
            </div>
          </div>
        </section>

        {/* VERIFIKASI PEMBAYARAN MANUAL */}
        <section style={{ ...cardStyle, marginBottom: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 16,
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                }}
              >
                <CheckCircle2 color={theme.green} size={20} />
                <h2 style={sectionTitle}>
                  Verifikasi Pembayaran Manual
                </h2>
              </div>

              <p
                style={{
                  margin: '6px 0 0',
                  color: theme.muted,
                  fontSize: 12,
                }}
              >
                Periksa bukti pembayaran sebelum menyetujui atau menolak transaksi.
              </p>
            </div>

            <span
              style={{
                padding: '6px 11px',
                borderRadius: 20,
                background:
                  manualPendingReviews.length > 0
                    ? '#fff7e6'
                    : theme.mint,
                color:
                  manualPendingReviews.length > 0
                    ? theme.orange
                    : theme.greenDark,
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              {manualPendingReviews.length} menunggu pemeriksaan
            </span>
          </div>

          {manualPendingReviews.length === 0 ? (
            <div
              style={{
                padding: 24,
                border: `1px dashed ${theme.line}`,
                borderRadius: 12,
                textAlign: 'center',
                color: theme.muted,
                fontSize: 13,
              }}
            >
              <CheckCircle2
                size={25}
                color={theme.green}
                style={{ marginBottom: 8 }}
              />

              <div style={{ fontWeight: 700, color: theme.ink }}>
                Tidak ada pembayaran yang menunggu verifikasi.
              </div>

              <div style={{ marginTop: 5 }}>
                Transaksi pembayaran manual yang masuk akan ditampilkan di sini.
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              {manualPendingReviews.map(
                ({ transaction, business, proofUrl }) => (
                  <ManualPaymentReview
                    key={transaction.id}
                    transaction={transaction}
                    business={business}
                    proofUrl={proofUrl}
                  />
                )
              )}
            </div>
          )}
        </section>

        {/* RIWAYAT TRANSAKSI */}
        <section style={{ ...cardStyle, marginBottom: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              marginBottom: 15,
            }}
          >
            <CreditCard color={theme.green} size={20} />
            <h2 style={sectionTitle}>Riwayat Transaksi</h2>
          </div>

          <form
            method="GET"
            style={{
              display: 'flex',
              gap: 9,
              flexWrap: 'wrap',
              marginBottom: 16,
            }}
          >
            <div style={{ flex: '1 1 220px', position: 'relative' }}>
              <Search
                size={16}
                color={theme.muted}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: 12,
                }}
              />
              <input
                name="q"
                defaultValue={params?.q || ''}
                placeholder="Cari bisnis atau order ID..."
                style={{ ...inputStyle, paddingLeft: 36 }}
              />
            </div>

            <select
              name="status"
              defaultValue={transactionFilter}
              style={{ ...inputStyle, width: 'auto', minWidth: 150 }}
            >
              <option value="">Semua status transaksi</option>
              <option value="pending">Pending</option>
              <option value="verified">Terverifikasi</option>
              <option value="settlement">Settlement</option>
              <option value="capture">Capture</option>
              <option value="rejected">Ditolak</option>
              <option value="expire">Kedaluwarsa</option>
              <option value="cancel">Dibatalkan</option>
            </select>

            <button type="submit" style={primaryButton}>
              <Search size={15} />
              Cari
            </button>
          </form>

          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: 850,
                fontSize: 12,
              }}
            >
              <thead>
                <tr style={{ background: theme.bg }}>
                  {[
                    'Tanggal',
                    'Bisnis',
                    'Order ID',
                    'Metode',
                    'Jumlah',
                    'Status',
                    'Bukti',
                  ].map((label) => (
                    <th
                      key={label}
                      style={{
                        padding: '12px 10px',
                        textAlign: 'left',
                        color: theme.muted,
                        fontWeight: 800,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.length === 0 ? (
                  <TableEmpty
                    colSpan={7}
                    message="Belum ada transaksi yang cocok."
                  />
                ) : (
                  filteredTransactions.map((item) => {
                    const business = businessMap[item.business_id];

                    return (
                      <tr
                        key={item.id}
                        style={{
                          borderTop: `1px solid ${theme.line}`,
                        }}
                      >
                        <td style={{ padding: 11, whiteSpace: 'nowrap' }}>
                          {formatDate(item.created_at)}
                        </td>

                        <td style={{ padding: 11 }}>
                          <div style={{ fontWeight: 700 }}>
                            {business?.name || 'Bisnis tidak ditemukan'}
                          </div>
                          <div style={{ color: theme.muted, marginTop: 3 }}>
                            {business?.slug || '-'}
                          </div>
                        </td>

                        <td style={{ padding: 11 }}>
                          <span style={{ fontWeight: 700 }}>
                            {item.order_id || '-'}
                          </span>

                          {item.midtrans_transaction_id && (
                            <div
                              style={{
                                marginTop: 3,
                                color: theme.muted,
                                fontSize: 10,
                              }}
                            >
                              {item.midtrans_transaction_id}
                            </div>
                          )}
                        </td>

                        <td style={{ padding: 11 }}>
                          {item.payment_method ||
                            item.payment_type ||
                            '-'}
                        </td>

                        <td
                          style={{
                            padding: 11,
                            fontWeight: 800,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {formatCurrency(item.amount)}
                        </td>

                        <td style={{ padding: 11 }}>
                          <StatusBadge status={item.status} />
                        </td>

                        <td style={{ padding: 11 }}>
                          {item.proof_path ? (
                            <span
                              style={{
                                color: theme.green,
                                fontWeight: 700,
                              }}
                            >
                              Tersedia
                            </span>
                          ) : (
                            <span style={{ color: theme.muted }}>-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <p
            style={{
              margin: '12px 0 0',
              color: theme.muted,
              fontSize: 11,
            }}
          >
            Menampilkan {filteredTransactions.length} transaksi.
          </p>
        </section>

        {/* DATA LANGGANAN */}
        <section style={cardStyle}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              marginBottom: 15,
            }}
          >
            <Building2 color={theme.green} size={20} />
            <h2 style={sectionTitle}>Data Langganan Bisnis</h2>
          </div>

          <form
            method="GET"
            style={{
              display: 'flex',
              gap: 9,
              flexWrap: 'wrap',
              marginBottom: 16,
            }}
          >
            <input
              type="hidden"
              name="q"
              value={params?.q || ''}
            />

            <select
              name="subscription"
              defaultValue={subscriptionFilter}
              style={{ ...inputStyle, width: 'auto', minWidth: 180 }}
            >
              <option value="">Semua status langganan</option>
              <option value="active">Aktif</option>
              <option value="inactive">Tidak aktif</option>
              <option value="expired">Kedaluwarsa</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Dibatalkan</option>
            </select>

            <button type="submit" style={primaryButton}>
              <Search size={15} />
              Filter
            </button>
          </form>

          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: 780,
                fontSize: 12,
              }}
            >
              <thead>
                <tr style={{ background: theme.bg }}>
                  {[
                    'Bisnis',
                    'Paket',
                    'Harga',
                    'Status',
                    'Mulai',
                    'Berakhir',
                  ].map((label) => (
                    <th
                      key={label}
                      style={{
                        padding: '12px 10px',
                        textAlign: 'left',
                        color: theme.muted,
                        fontWeight: 800,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredSubscriptions.length === 0 ? (
                  <TableEmpty
                    colSpan={6}
                    message="Belum ada data langganan yang cocok."
                  />
                ) : (
                  filteredSubscriptions.map((item) => {
                    const business = businessMap[item.business_id];

                    const expired =
                      item.expires_at &&
                      new Date(item.expires_at) < new Date();

                    const displayStatus = expired
                      ? 'expired'
                      : item.status;

                    return (
                      <tr
                        key={item.id}
                        style={{
                          borderTop: `1px solid ${theme.line}`,
                        }}
                      >
                        <td style={{ padding: 11 }}>
                          <div style={{ fontWeight: 700 }}>
                            {business?.name || 'Bisnis tidak ditemukan'}
                          </div>
                          <div style={{ color: theme.muted, marginTop: 3 }}>
                            {business?.slug || '-'}
                          </div>
                        </td>

                        <td style={{ padding: 11 }}>
                          {item.plan || '-'}
                        </td>

                        <td style={{ padding: 11, fontWeight: 700 }}>
                          {formatCurrency(item.price)}
                        </td>

                        <td style={{ padding: 11 }}>
                          <StatusBadge status={displayStatus} />
                        </td>

                        <td style={{ padding: 11, whiteSpace: 'nowrap' }}>
                          {formatDate(item.started_at)}
                        </td>

                        <td style={{ padding: 11, whiteSpace: 'nowrap' }}>
                          {formatDate(item.expires_at)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <p
            style={{
              margin: '12px 0 0',
              color: theme.muted,
              fontSize: 11,
            }}
          >
            Menampilkan {filteredSubscriptions.length} data langganan.
          </p>
        </section>
      </div>
    </main>
  );
}
