
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  Clock,
  Image as ImageIcon,
} from 'lucide-react';

import {
  verifyManualPayment,
  rejectManualPayment,
} from '@/lib/actions/manual-payment';

const theme = {
  ink: '#17211d',
  muted: '#68756e',
  green: '#16845b',
  greenDark: '#106b49',
  mint: '#eaf6ef',
  line: '#e7ece8',
  bg: '#f7faf8',
  red: '#c0392b',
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
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

const inputStyle = {
  width: '100%',
  minHeight: 42,
  padding: '10px 12px',
  border: `1px solid ${theme.line}`,
  borderRadius: 9,
  fontSize: 13,
  color: theme.ink,
  background: '#fff',
  boxSizing: 'border-box',
};

export default function ManualPaymentReview({
  transaction,
  business,
  proofUrl,
}) {
  return (
    <article
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) minmax(260px, 1fr)',
        gap: 18,
        padding: 16,
        border: `1px solid ${theme.line}`,
        borderRadius: 14,
        background: '#fff',
      }}
    >
      {/* INFORMASI TRANSAKSI */}
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 14,
            color: '#b7791f',
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          <Clock size={16} />
          MENUNGGU VERIFIKASI
        </div>

        <h3
          style={{
            margin: 0,
            color: theme.ink,
            fontSize: 17,
            fontWeight: 800,
          }}
        >
          {business?.name || 'Bisnis tidak ditemukan'}
        </h3>

        <p
          style={{
            margin: '4px 0 16px',
            color: theme.muted,
            fontSize: 12,
          }}
        >
          {business?.slug || '-'}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 12,
          }}
        >
          <Info label="Order ID" value={transaction.order_id} />
          <Info
            label="Nominal"
            value={formatCurrency(transaction.amount)}
          />
          <Info
            label="Metode pembayaran"
            value={transaction.payment_method || '-'}
          />
          <Info
            label="Tanggal pengajuan"
            value={formatDate(transaction.created_at)}
          />
        </div>

        <div
          style={{
            marginTop: 18,
            padding: 12,
            borderRadius: 10,
            background: theme.mint,
            color: theme.greenDark,
            fontSize: 12,
            lineHeight: 1.6,
          }}
        >
          <strong>Catatan:</strong> Persetujuan ini hanya memverifikasi
          transaksi. Masa aktif langganan dan status publikasi website
          tetap dikelola secara terpisah.
        </div>
      </div>

      {/* BUKTI PEMBAYARAN DAN TINDAKAN */}
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            marginBottom: 9,
            color: theme.ink,
            fontSize: 13,
            fontWeight: 800,
          }}
        >
          Bukti Pembayaran
        </div>

        {proofUrl ? (
          <a
            href={proofUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block',
              position: 'relative',
              overflow: 'hidden',
              border: `1px solid ${theme.line}`,
              borderRadius: 10,
              background: theme.bg,
            }}
          >
            <img
              src={proofUrl}
              alt={`Bukti pembayaran ${transaction.order_id}`}
              style={{
                display: 'block',
                width: '100%',
                maxHeight: 280,
                objectFit: 'contain',
              }}
            />

            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: 9,
                color: theme.green,
                background: '#fff',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              <ExternalLink size={14} />
              Buka gambar ukuran penuh
            </span>
          </a>
        ) : (
          <div
            style={{
              minHeight: 150,
              display: 'grid',
              placeItems: 'center',
              gap: 8,
              border: `1px dashed ${theme.line}`,
              borderRadius: 10,
              color: theme.muted,
              fontSize: 12,
            }}
          >
            <ImageIcon size={25} />
            Bukti pembayaran tidak dapat dimuat.
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gap: 10,
            marginTop: 14,
          }}
        >
          <form
            action={verifyManualPayment}
            style={{ display: 'grid', gap: 8 }}
          >
            <input
              type="hidden"
              name="transaction_id"
              value={transaction.id}
            />

            <label
              style={{
                display: 'grid',
                gap: 6,
                color: theme.ink,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Catatan admin (opsional)
              <textarea
                name="admin_note"
                rows={2}
                maxLength={1000}
                placeholder="Contoh: Pembayaran sudah diterima."
                style={{
                  ...inputStyle,
                  resize: 'vertical',
                }}
              />
            </label>

            <button
              type="submit"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                minHeight: 42,
                padding: '10px 14px',
                border: 0,
                borderRadius: 9,
                background: theme.green,
                color: '#fff',
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              <CheckCircle2 size={16} />
              Setujui Pembayaran
            </button>
          </form>

          <form
            action={rejectManualPayment}
            style={{
              display: 'grid',
              gap: 8,
              paddingTop: 12,
              borderTop: `1px solid ${theme.line}`,
            }}
          >
            <input
              type="hidden"
              name="transaction_id"
              value={transaction.id}
            />

            <label
              style={{
                display: 'grid',
                gap: 6,
                color: theme.ink,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Alasan penolakan
              <textarea
                name="admin_note"
                rows={2}
                maxLength={1000}
                required
                placeholder="Tuliskan alasan penolakan..."
                style={{
                  ...inputStyle,
                  resize: 'vertical',
                }}
              />
            </label>

            <button
              type="submit"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                minHeight: 40,
                padding: '9px 13px',
                border: `1px solid ${theme.red}`,
                borderRadius: 9,
                background: '#fff',
                color: theme.red,
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              <XCircle size={15} />
              Tolak Pembayaran
            </button>
          </form>
        </div>
      </div>
    </article>
  );
}

function Info({ label, value }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div
        style={{
          marginBottom: 4,
          color: '#68756e',
          fontSize: 11,
        }}
      >
        {label}
      </div>

      <div
        style={{
          color: '#17211d',
          fontSize: 12,
          fontWeight: 700,
          overflowWrap: 'anywhere',
          lineHeight: 1.5,
        }}
      >
        {value || '-'}
      </div>
    </div>
  );
}
