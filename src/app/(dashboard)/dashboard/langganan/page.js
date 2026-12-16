
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

import {
  CreditCard,
  CalendarDays,
  CheckCircle2,
  Clock3,
  AlertCircle,
  QrCode,
  Wallet,
} from 'lucide-react';

import PaymentButton from './PaymentButton';
import ManualPaymentForm from './ManualPaymentForm';
import CopyAccountButton from './CopyAccountButton';

export const dynamic = 'force-dynamic';

function formatDate(date) {
  if (!date) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function getTransactionStatus(status) {
  const value = String(status || '').toLowerCase();

  if (['paid', 'success', 'verified', 'settlement'].includes(value)) {
    return {
      label: 'Berhasil',
      color: '#15803d',
      background: '#dcfce7',
    };
  }

  if (value === 'pending') {
    return {
      label: 'Menunggu verifikasi',
      color: '#b45309',
      background: '#fef3c7',
    };
  }

  if (value === 'rejected') {
    return {
      label: 'Ditolak',
      color: '#b91c1c',
      background: '#fee2e2',
    };
  }

  if (['failed', 'expire', 'cancel', 'deny', 'failure'].includes(value)) {
    return {
      label: 'Gagal',
      color: '#b91c1c',
      background: '#fee2e2',
    };
  }

  return {
    label: status || 'Tidak diketahui',
    color: '#475569',
    background: '#f1f5f9',
  };
}

export default async function SubscriptionPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: business, error: businessError } = await supabase
    .from('businesses')
    .select('id, name')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (businessError) {
    console.error('Subscription business error:', businessError);
  }

  if (!business) {
    return (
      <div className="dashboard-page">
        <h1>Langganan</h1>
        <p>
          Buat bisnis terlebih dahulu untuk menggunakan layanan
          langganan LinkUsaha.
        </p>
      </div>
    );
  }

  const admin = createAdminClient();

  const [
    { data: subscription, error: subscriptionError },
    { data: transactions, error: transactionError },
    { data: paymentSettings, error: settingsError },
    { data: paymentAccounts, error: accountsError },
  ] = await Promise.all([
    admin
      .from('subscriptions')
      .select('status, started_at, expires_at, price, plan')
      .eq('business_id', business.id)
      .maybeSingle(),

    admin
      .from('payment_transactions')
      .select(
        'id, order_id, amount, status, created_at, paid_at, payment_method, verified_at, admin_note'
      )
      .eq('business_id', business.id)
      .order('created_at', { ascending: false })
      .limit(10),

    admin
      .from('platform_payment_settings')
      .select(
        'id, payment_provider, payment_method, qris_image_path, account_name, payment_instructions, is_active'
      )
      .limit(1)
      .maybeSingle(),

    admin
      .from('platform_payment_accounts')
      .select(
        'id, payment_type, provider, account_number, account_name, is_active, sort_order'
      )
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
  ]);

  if (subscriptionError) {
    console.error('Subscription lookup error:', subscriptionError);
  }

  if (transactionError) {
    console.error('Transaction lookup error:', transactionError);
  }

  if (settingsError) {
    console.error('Payment settings error:', settingsError);
  }

  if (accountsError) {
    console.error('Payment accounts error:', accountsError);
  }

  const paymentProvider = paymentSettings?.payment_provider || 'manual';
  const accounts = paymentAccounts || [];
  const transactionList = transactions || [];

  // Ambil periode pembayaran berdasarkan ID transaksi.
  const transactionIds = transactionList.map(
    (transaction) => transaction.id
  );

  let periodsByTransaction = {};

  if (transactionIds.length > 0) {
    const { data: periods, error: periodsError } = await admin
      .from('subscription_payment_periods')
      .select('transaction_id, paid_at, starts_at, expires_at, status')
      .in('transaction_id', transactionIds);

    if (periodsError) {
      console.error('Payment periods lookup error:', periodsError);
    } else {
      periodsByTransaction = Object.fromEntries(
        (periods || []).map((period) => [
          period.transaction_id,
          period,
        ])
      );
    }
  }

  const qrisAvailable =
    paymentSettings?.payment_method === 'qris' &&
    paymentSettings?.is_active === true &&
    Boolean(paymentSettings?.qris_image_path);

  let qrisImageUrl = null;

  if (qrisAvailable) {
    const { data: signedImage, error: signedUrlError } =
      await admin.storage
        .from('payment-proofs')
        .createSignedUrl(paymentSettings.qris_image_path, 60 * 60);

    if (signedUrlError) {
      console.error('QRIS signed URL error:', signedUrlError);
    } else {
      qrisImageUrl = signedImage?.signedUrl || null;
    }
  }

  const now = Date.now();

  const isActive =
    subscription?.status === 'active' &&
    subscription?.expires_at &&
    new Date(subscription.expires_at).getTime() > now;

  const isExpired =
    subscription?.status === 'expired' ||
    (subscription?.expires_at &&
      new Date(subscription.expires_at).getTime() <= now);

  const statusLabel = isActive
    ? 'Aktif'
    : isExpired
      ? 'Kedaluwarsa'
      : 'Belum berlangganan';

  const StatusIcon = isActive
    ? CheckCircle2
    : isExpired
      ? AlertCircle
      : Clock3;

  const hasAvailablePayment =
    qrisAvailable ||
    accounts.some((account) => account.payment_type === 'bank') ||
    accounts.some((account) => account.payment_type === 'ewallet');

  return (
    <div className="dashboard-page">
      <div style={{ marginBottom: '28px' }}>
        <h1>Langganan</h1>

        <p style={{ color: '#64748b', marginTop: '8px' }}>
          Kelola masa aktif website {business.name}.
        </p>
      </div>

      {/* STATUS LANGGANAN */}
      <section
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <CreditCard size={22} />

          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>
            Status langganan
          </h2>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginTop: '24px',
          }}
        >
          <StatusIcon
            size={24}
            color={
              isActive
                ? '#16a34a'
                : isExpired
                  ? '#dc2626'
                  : '#d97706'
            }
          />

          <strong style={{ fontSize: '20px' }}>
            {statusLabel}
          </strong>
        </div>

        <p style={{ color: '#64748b', marginTop: '12px' }}>
          {isActive
            ? 'Website kamu memiliki langganan aktif.'
            : 'Website publik belum dapat diakses. Kamu tetap bisa mengelola dan melihat pratinjau website.'}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginTop: '24px',
          }}
        >
          <div>
            <div style={{ color: '#64748b', fontSize: '13px' }}>
              Harga langganan
            </div>
            <strong>{formatRupiah(10000)} / 30 hari</strong>
          </div>

          <div>
            <div style={{ color: '#64748b', fontSize: '13px' }}>
              Mulai berlangganan
            </div>
            <strong>{formatDate(subscription?.started_at)}</strong>
          </div>

          <div>
            <div style={{ color: '#64748b', fontSize: '13px' }}>
              Masa berlaku sampai
            </div>
            <strong>{formatDate(subscription?.expires_at)}</strong>
          </div>
        </div>

        {isActive && (
          <div
            style={{
              marginTop: '20px',
              padding: '14px',
              borderRadius: '10px',
              background: '#f0fdf4',
              color: '#166534',
              fontSize: '14px',
            }}
          >
            Langganan kamu masih aktif. Kamu dapat melakukan
            pembayaran perpanjangan sebelum masa aktif berakhir.
          </div>
        )}
      </section>

      {/* PAKET LANGGANAN */}
      <section
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: 700 }}>
          Paket LinkUsaha
        </h2>

        <p style={{ color: '#64748b', marginTop: '8px' }}>
          Website usaha sendiri tanpa harus ribet.
        </p>

        <div
          style={{
            fontSize: '30px',
            fontWeight: 800,
            marginTop: '20px',
          }}
        >
          Rp10.000

          <span
            style={{
              fontSize: '14px',
              fontWeight: 400,
              color: '#64748b',
            }}
          >
            {' '} / 30 hari
          </span>
        </div>

        <ul
          style={{
            paddingLeft: '20px',
            marginTop: '20px',
            lineHeight: 2,
          }}
        >
          <li>Website usaha dengan alamat sendiri di LinkUsaha</li>
          <li>Pengelolaan produk dan informasi bisnis</li>
          <li>Tampilan website sesuai tema pilihan</li>
          <li>Pemesanan langsung melalui WhatsApp</li>
          <li>Keranjang pesanan opsional</li>
        </ul>

        {/* PEMBAYARAN MANUAL */}
        {paymentProvider === 'manual' && (
          <div
            style={{
              marginTop: '28px',
              paddingTop: '24px',
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <h3 style={{ fontSize: '17px', fontWeight: 700 }}>
              Pembayaran Langganan
            </h3>

            <p
              style={{
                color: '#64748b',
                fontSize: '14px',
                marginTop: '8px',
                marginBottom: '20px',
                lineHeight: 1.7,
              }}
            >
              Lakukan pembayaran Rp10.000 melalui metode yang
              tersedia, kemudian kirim bukti pembayaran untuk
              diverifikasi admin.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                gap: '20px',
                alignItems: 'stretch',
              }}
            >
              {/* INFORMASI PEMBAYARAN */}
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '20px',
                  background: '#fff',
                  minWidth: 0,
                  height: '100%',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                    marginBottom: '18px',
                  }}
                >
                  <QrCode size={21} color="#16845b" />

                  <h4 style={{ fontSize: '16px', fontWeight: 700 }}>
                    Informasi Pembayaran
                  </h4>
                </div>

                {qrisAvailable && (
                  <div>
                    <p
                      style={{
                        fontSize: '14px',
                        fontWeight: 600,
                        marginBottom: '12px',
                      }}
                    >
                      Scan QRIS
                    </p>

                    {qrisImageUrl ? (
                      <img
                        src={qrisImageUrl}
                        alt="QRIS pembayaran LinkUsaha"
                        style={{
                          display: 'block',
                          width: '100%',
                          maxWidth: '280px',
                          height: 'auto',
                          objectFit: 'contain',
                          margin: '0 auto',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          padding: '8px',
                          background: '#fff',
                        }}
                      />
                    ) : (
                      <p style={{ color: '#b91c1c', fontSize: '13px' }}>
                        Gambar QRIS belum dapat ditampilkan.
                      </p>
                    )}

                    {paymentSettings?.account_name && (
                      <p style={{ fontSize: '13px', marginTop: '12px' }}>
                        Nama penerima:{' '}
                        <strong>{paymentSettings.account_name}</strong>
                      </p>
                    )}

                    {paymentSettings?.payment_instructions && (
                      <div
                        style={{
                          marginTop: '12px',
                          padding: '12px',
                          background: '#f8fafc',
                          borderRadius: '8px',
                          fontSize: '13px',
                          lineHeight: 1.7,
                          whiteSpace: 'pre-line',
                        }}
                      >
                        {paymentSettings.payment_instructions}
                      </div>
                    )}
                  </div>
                )}

                {accounts.length > 0 && (
                  <div style={{ marginTop: qrisAvailable ? '22px' : 0 }}>
                    <p
                      style={{
                        fontSize: '14px',
                        fontWeight: 600,
                        marginBottom: '12px',
                      }}
                    >
                      Transfer Bank / E-Wallet
                    </p>

                    <div style={{ display: 'grid', gap: '10px' }}>
                      {accounts.map((account) => (
                        <div
                          key={account.id}
                          style={{
                            padding: '13px',
                            border: '1px solid #e2e8f0',
                            borderRadius: '9px',
                            fontSize: '13px',
                            lineHeight: 1.8,
                          }}
                        >
                          <strong>{account.provider}</strong>

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              flexWrap: 'wrap',
                              marginTop: '4px',
                            }}
                          >
                            <strong
                              style={{
                                fontSize: '15px',
                                color: '#17211d',
                                overflowWrap: 'anywhere',
                              }}
                            >
                              {account.account_number}
                            </strong>

                            <CopyAccountButton
                              value={account.account_number}
                            />
                          </div>

                          <div style={{ color: '#64748b' }}>
                            a.n. {account.account_name}
                          </div>

                          <span
                            style={{
                              display: 'inline-block',
                              marginTop: '5px',
                              padding: '3px 8px',
                              background: '#f1f5f9',
                              borderRadius: '20px',
                              fontSize: '11px',
                            }}
                          >
                            {account.payment_type === 'bank'
                              ? 'Transfer Bank'
                              : 'E-Wallet'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!hasAvailablePayment && (
                  <p style={{ color: '#b91c1c', fontSize: '13px' }}>
                    Belum ada metode pembayaran aktif.
                  </p>
                )}
              </div>

              {/* FORM PEMBAYARAN */}
              <div
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '20px',
                  background: '#fff',
                  minWidth: 0,
                  height: '100%',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                    marginBottom: '18px',
                  }}
                >
                  <Wallet size={21} color="#16845b" />

                  <h4 style={{ fontSize: '16px', fontWeight: 700 }}>
                    Form Pembayaran
                  </h4>
                </div>

                {hasAvailablePayment ? (
                  <ManualPaymentForm
                    qrisAvailable={qrisAvailable}
                    accounts={accounts}
                  />
                ) : (
                  <p style={{ color: '#64748b', fontSize: '14px' }}>
                    Form pembayaran belum tersedia karena belum ada
                    metode pembayaran yang diaktifkan admin.
                  </p>
                )}

                <div
                  style={{
                    marginTop: 'auto',
                    padding: '12px',
                    borderRadius: '9px',
                    background: '#f0fdf4',
                    color: '#166534',
                    fontSize: '12px',
                    lineHeight: 1.7,
                  }}
                >
                  Setelah bukti dikirim, admin akan memeriksa
                  pembayaran. Jika disetujui, masa aktif website
                  otomatis diperpanjang selama 30 hari.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PEMBAYARAN MIDTRANS */}
        {paymentProvider === 'midtrans' && (
          <div
            style={{
              marginTop: '28px',
              paddingTop: '24px',
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <h3 style={{ fontSize: '17px', fontWeight: 700 }}>
              Pembayaran Online
            </h3>

            <p
              style={{
                color: '#64748b',
                fontSize: '14px',
                marginTop: '8px',
                marginBottom: '18px',
                lineHeight: 1.7,
              }}
            >
              Lakukan pembayaran melalui metode pembayaran online
              yang tersedia.
            </p>

            <PaymentButton />
          </div>
        )}
      </section>

      {/* RIWAYAT PEMBAYARAN */}
      <section
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: '24px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '20px',
          }}
        >
          <CalendarDays size={21} />

          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>
            Riwayat pembayaran
          </h2>
        </div>

        {transactionList.length === 0 ? (
          <p style={{ color: '#64748b' }}>
            Belum ada riwayat pembayaran.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: '700px',
              }}
            >
              <thead>
                <tr
                  style={{
                    textAlign: 'left',
                    borderBottom: '1px solid #e2e8f0',
                  }}
                >
                  <th style={{ padding: '12px 8px' }}>Tanggal</th>
                  <th style={{ padding: '12px 8px' }}>Nominal</th>
                  <th style={{ padding: '12px 8px' }}>Metode</th>
                  <th style={{ padding: '12px 8px' }}>Status</th>
                  <th style={{ padding: '12px 8px' }}>Periode langganan</th>
                </tr>
              </thead>

              <tbody>
                {transactionList.map((transaction) => {
                  const status = getTransactionStatus(transaction.status);
                  const period = periodsByTransaction[transaction.id];

                  return (
                    <tr
                      key={transaction.id}
                      style={{
                        borderBottom: '1px solid #f1f5f9',
                        verticalAlign: 'top',
                      }}
                    >
                      <td style={{ padding: '12px 8px' }}>
                        {formatDate(transaction.created_at)}

                        {transaction.verified_at && (
                          <div
                            style={{
                              color: '#64748b',
                              fontSize: '11px',
                              marginTop: '5px',
                            }}
                          >
                            Diverifikasi: {formatDate(transaction.verified_at)}
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '12px 8px' }}>
                        {formatRupiah(transaction.amount)}
                      </td>

                      <td style={{ padding: '12px 8px' }}>
                        {transaction.payment_method || 'Midtrans'}
                      </td>

                      <td style={{ padding: '12px 8px' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '5px 9px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: status.color,
                            background: status.background,
                          }}
                        >
                          {status.label}
                        </span>

                        {transaction.admin_note && (
                          <p
                            style={{
                              color: '#64748b',
                              fontSize: '11px',
                              marginTop: '5px',
                              maxWidth: '180px',
                              lineHeight: 1.5,
                            }}
                          >
                            Catatan: {transaction.admin_note}
                          </p>
                        )}
                      </td>

                      <td style={{ padding: '12px 8px' }}>
                        {period ? (
                          <>
                            <div
                              style={{
                                fontSize: '12px',
                                fontWeight: 600,
                                color: '#166534',
                              }}
                            >
                              {formatDate(period.starts_at)}
                            </div>

                            <div
                              style={{
                                color: '#64748b',
                                fontSize: '11px',
                                marginTop: '4px',
                              }}
                            >
                              sampai {formatDate(period.expires_at)}
                            </div>
                          </>
                        ) : transaction.status === 'verified' ? (
                          <span
                            style={{
                              color: '#64748b',
                              fontSize: '12px',
                            }}
                          >
                            Periode tidak tersedia
                          </span>
                        ) : (
                          <span
                            style={{
                              color: '#94a3b8',
                              fontSize: '12px',
                            }}
                          >
                            -
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
