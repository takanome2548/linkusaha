
'use client';

import { adminExtendSubscription30Days } from '@/lib/actions/business';

export function ExtendSubscriptionForm({ businessId, businessName }) {
  function handleSubmit(event) {
    const confirmed = window.confirm(
      `Tambahkan masa aktif 30 hari untuk ${businessName}?`
    );

    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <form
      action={adminExtendSubscription30Days}
      onSubmit={handleSubmit}
    >
      <input
        type="hidden"
        name="business_id"
        value={businessId}
      />

      <button
        className="btn"
        type="submit"
        style={{
          minHeight: 36,
          padding: '0 12px',
          fontSize: 12,
          background: '#2563eb',
          color: '#fff',
          border: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        + Tambah 30 Hari
      </button>
    </form>
  );
}
