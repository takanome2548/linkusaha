
'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { submitManualPayment } from '@/lib/actions/manual-payment';

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      style={{
        width: '100%',
        padding: '13px 18px',
        border: 'none',
        borderRadius: '10px',
        background: pending ? '#94a3b8' : '#16845b',
        color: '#fff',
        fontWeight: 700,
        cursor: pending ? 'not-allowed' : 'pointer',
        marginTop: '18px',
      }}
    >
      {pending ? 'Mengirim bukti pembayaran...' : 'Kirim Bukti Pembayaran'}
    </button>
  );
}

export default function ManualPaymentForm({
  qrisAvailable,
  accounts = [],
}) {
  const availableMethods = [
    ...(qrisAvailable ? ['qris'] : []),
    ...(accounts.some((item) => item.payment_type === 'bank')
      ? ['bank']
      : []),
    ...(accounts.some((item) => item.payment_type === 'ewallet')
      ? ['ewallet']
      : []),
  ];

  const initialMethod = availableMethods[0] || '';

  const [paymentMethod, setPaymentMethod] = useState(initialMethod);

  const filteredAccounts = accounts.filter(
    (account) => account.payment_type === paymentMethod
  );

  if (availableMethods.length === 0) {
    return (
      <div
        style={{
          padding: '16px',
          borderRadius: '10px',
          background: '#fff7ed',
          color: '#9a3412',
          fontSize: '14px',
        }}
      >
        Saat ini belum ada metode pembayaran yang tersedia.
        Silakan hubungi admin LinkUsaha.
      </div>
    );
  }

  return (
    <form
      action={submitManualPayment}
      style={{ marginTop: '24px' }}
    >
      <div style={{ marginBottom: '18px' }}>
        <label
          htmlFor="payment_method"
          style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: 600,
            marginBottom: '8px',
          }}
        >
          Metode pembayaran
        </label>

        <select
          id="payment_method"
          name="payment_method"
          value={paymentMethod}
          onChange={(event) => setPaymentMethod(event.target.value)}
          required
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid #cbd5e1',
            borderRadius: '9px',
            background: '#fff',
          }}
        >
          {availableMethods.map((method) => (
            <option key={method} value={method}>
              {method === 'qris'
                ? 'QRIS'
                : method === 'bank'
                  ? 'Transfer Bank'
                  : 'E-Wallet'}
            </option>
          ))}
        </select>
      </div>

      {paymentMethod !== 'qris' && (
        <div style={{ marginBottom: '18px' }}>
          <label
            htmlFor="payment_account_id"
            style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: 600,
              marginBottom: '8px',
            }}
          >
            Pilih rekening tujuan
          </label>

          <select
            id="payment_account_id"
            name="payment_account_id"
            required
            defaultValue=""
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #cbd5e1',
              borderRadius: '9px',
              background: '#fff',
            }}
          >
            <option value="" disabled>
              Pilih rekening pembayaran
            </option>

            {filteredAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.provider} — {account.account_number}
              </option>
            ))}
          </select>

          {filteredAccounts.length === 0 && (
            <p style={{ color: '#dc2626', fontSize: '13px', marginTop: '8px' }}>
              Belum ada rekening aktif untuk metode ini.
            </p>
          )}

          <div style={{ marginTop: '12px' }}>
            {filteredAccounts.map((account) => (
              <div
                key={account.id}
                style={{
                  padding: '12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '9px',
                  marginTop: '8px',
                  fontSize: '13px',
                  lineHeight: 1.7,
                }}
              >
                <strong>{account.provider}</strong>
                <br />
                Nomor: {account.account_number}
                <br />
                Pemilik: {account.account_name}
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginBottom: '12px' }}>
        <label
          htmlFor="payment_proof"
          style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: 600,
            marginBottom: '8px',
          }}
        >
          Bukti pembayaran
        </label>

        <input
          id="payment_proof"
          name="payment_proof"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          style={{
            display: 'block',
            width: '100%',
            padding: '12px',
            border: '1px solid #cbd5e1',
            borderRadius: '9px',
            background: '#fff',
          }}
        />

        <p
          style={{
            color: '#64748b',
            fontSize: '12px',
            marginTop: '7px',
          }}
        >
          Format JPG, PNG, atau WEBP. Maksimal 5 MB.
        </p>
      </div>

      <SubmitButton />
    </form>
  );
}
